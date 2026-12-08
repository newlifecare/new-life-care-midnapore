import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-hot-toast';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  Loader2,
  Users,
  Stethoscope,
  Home,
  Building2,
  X,
  Info,
  ShieldCheck,
  QrCode,
  PhoneCall,
  UserCheck,
} from 'lucide-react';
import { createBooking, getTestCatalog, getDoctors } from '../services/api';
import PageTransition from '../components/PageTransition';
import PageHero from '../components/PageHero';
import TestCartSelector from '../components/booking/TestCartSelector';
import CollectionSuccessPass from '../components/booking/CollectionSuccessPass';

const TITLES = ['Mr', 'Mrs', 'Miss', 'Ms', 'Master', 'Baby', 'B/O', 'Dr'];
const GENDERS = ['Male', 'Female', 'Transgender'];
const AGE_UNITS = ['Years', 'Months', 'Days'];
const COLLECTION_CENTERS = [
  'Main Diagnostic Lab (Central)',
];

const COLLECTION_SLOTS = [
  { id: '6:30 AM – 8:30 AM', label: '6:30 AM – 8:30 AM', tag: 'Best for Fasting' },
  { id: '8:30 AM – 11:00 AM', label: '8:30 AM – 11:00 AM', tag: 'Morning' },
  { id: '11:00 AM – 2:00 PM', label: '11:00 AM – 2:00 PM', tag: 'Midday' },
  { id: '2:00 PM – 5:00 PM', label: '2:00 PM – 5:00 PM', tag: 'Afternoon' },
  { id: '5:00 PM – 8:00 PM', label: '5:00 PM – 8:00 PM', tag: 'Evening' },
];

const inputBase =
  'w-full min-w-0 border rounded-xl py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition-all focus:ring-2 focus:ring-sky-200 focus:border-[#07478f] bg-white';

function FieldWrap({ label, required, icon: Icon, error, hint, children }) {
  return (
    <div className="min-w-0">
      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
        {label} {required && <span className="text-rose-600">*</span>}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none z-10" />
        )}
        {children}
      </div>
      {hint && !error && <p className="text-[11px] text-slate-400 mt-1">{hint}</p>}
      {error && <p className="text-rose-600 text-xs font-medium mt-1">{error}</p>}
    </div>
  );
}

const INITIAL_FORM = {
  title: '',
  fullName: '',
  age: '',
  ageUnit: 'Years',
  gender: '',
  phone: '',
  mobile2: '',
  email: '',
  referedDr: '',
  referedDrId: '',
  doctorForCommission: '',
  commissionDoctorId: '',
  customReferedDr: '',
  referringAgent: '',
  collectionCenter: '',
  collectionType: 'Home Collection',
  address: '',
  city: '',
  timeSlot: '',
  instructions: '',
};

export default function BookCollectionPage() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [tests, setTests] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [testsLoading, setTestsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selectedTests, setSelectedTests] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      getTestCatalog().catch(() => []),
      getDoctors({ includeReferralDesk: true }).catch(() => []),
    ])
      .then(([testData, docData]) => {
        if (!mounted) return;
        setTests(Array.isArray(testData) ? testData : []);
        setDoctors(Array.isArray(docData) ? docData : []);
      })
      .finally(() => {
        if (mounted) setTestsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const requestedTestId = searchParams.get('testId');
    if (requestedTestId && tests.length > 0) {
      const matchedTest = tests.find(
        (t) => String(t.testCode || t.id || t._id) === requestedTestId
      );
      if (matchedTest) {
        setSelectedTests((prev) =>
          prev.some((t) => String(t.testCode || t.id || t._id) === requestedTestId)
            ? prev
            : [...prev, matchedTest]
        );
      }
    }

    const requestedDoctor = searchParams.get('doctor');
    if (requestedDoctor && !testsLoading) {
      const matchedDoc = doctors.find(
        (d) => d.name.toLowerCase() === requestedDoctor.trim().toLowerCase()
      );
      setForm((prev) => {
        if (prev.referedDr) return prev;
        if (matchedDoc) {
          const docId = matchedDoc.lisDocId || '';
          return {
            ...prev,
            referedDr: matchedDoc.name,
            referedDrId: docId,
            doctorForCommission: matchedDoc.name,
            commissionDoctorId: docId,
          };
        }
        return {
          ...prev,
          referedDr: '__OTHER__',
          customReferedDr: requestedDoctor.trim(),
          doctorForCommission: requestedDoctor.trim(),
        };
      });
    }
  }, [searchParams, tests, doctors, testsLoading]);

  const totalPrice = selectedTests.reduce((sum, t) => sum + (Number(t.price) || 0), 0);
  const hasEnquiryItems = selectedTests.some((t) => !(Number(t.price) > 0));

  const handleChange = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'referedDr') {
        if (value === '__OTHER__') {
          next.referedDrId = '';
          next.doctorForCommission = prev.customReferedDr;
          next.commissionDoctorId = '';
        } else {
          const matched = doctors.find((d) => d.name === value);
          const docId = matched?.lisDocId || '';
          next.referedDrId = docId;
          // Keep Referral Doctor and Doctor For Commission identically synced
          next.doctorForCommission = value;
          next.commissionDoctorId = docId;
          next.customReferedDr = '';
        }
      } else if (field === 'customReferedDr') {
        next.doctorForCommission = value;
        next.commissionDoctorId = '';
      }
      return next;
    });
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const toggleTest = (test) => {
    const targetKey = String(test.testCode || test.id || test._id || test.name);
    setSelectedTests((prev) => {
      const exists = prev.some((t) => String(t.testCode || t.id || t._id || t.name) === targetKey);
      return exists
        ? prev.filter((t) => String(t.testCode || t.id || t._id || t.name) !== targetKey)
        : [...prev, test];
    });
    if (errors.tests) setErrors((prev) => ({ ...prev, tests: '' }));
  };

  const resolvedReferDoctor =
    form.referedDr === '__OTHER__' ? form.customReferedDr.trim() : form.referedDr.trim();

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'Patient full name is required.';
    if (form.age === '' || Number(form.age) < 0 || Number(form.age) > 120 || Number.isNaN(Number(form.age))) {
      errs.age = 'Valid numeric age (0–120) is required.';
    }
    if (!form.gender) errs.gender = 'Please select gender.';
    if (!/^\d{10}$/.test(form.phone.trim())) errs.phone = 'Enter a valid 10-digit mobile number.';
    if (form.mobile2.trim() && !/^\d{10}$/.test(form.mobile2.trim())) {
      errs.mobile2 = 'Alternate mobile must be 10 digits.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (!resolvedReferDoctor) {
      errs.referedDr = 'Please select a Refer Doctor (or Self Referral / OPD Desk).';
    }
    if (form.collectionType === 'Home Collection' && !form.address.trim()) {
      errs.address = 'Doorstep collection address is required.';
    }
    if (!form.timeSlot) errs.timeSlot = 'Please select a preferred time slot.';
    if (selectedTests.length === 0) errs.tests = 'Please select at least one diagnostic test or package.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      toast.error('Please complete the highlighted fields.');
      return;
    }

    const finalDoctor = resolvedReferDoctor;
    const finalCommissionDoctor = form.doctorForCommission.trim() || finalDoctor;

    setSubmitting(true);
    try {
      const payload = {
        type: 'sample_collection',
        collectionType: form.collectionType,
        sampleType: form.collectionType === 'Inside' ? 'Inside' : 'Outside',
        title: form.title,
        fullName: form.fullName.trim(),
        age: Number(form.age),
        ageUnit: form.ageUnit,
        gender: form.gender,
        phone: form.phone.trim(),
        mobile2: form.mobile2.trim(),
        email: form.email.trim(),
        referedDr: finalDoctor,
        referedDrId: form.referedDrId,
        doctorForCommission: finalCommissionDoctor,
        commissionDoctorId: form.commissionDoctorId || form.referedDrId,
        referringAgent: form.referringAgent.trim(),
        collectionCenter: form.collectionCenter || 'Main Diagnostic Lab (Central)',
        address: form.collectionType === 'Inside' ? 'Walk-In at Keranitola Centre' : form.address.trim(),
        city: form.collectionType === 'Inside' ? '' : form.city.trim(),
        timeSlot: form.timeSlot,
        instructions: form.instructions.trim(),
        testsRequested: selectedTests.map((t) => ({
          id: t.testCode || t.id || t._id,
          testCode: t.testCode || t.id || '',
          type: t.type || t.Type || 'Test',
          name: t.name,
          price: Number(t.price) || 0,
          category: t.category,
        })),
        totalPrice,
      };

      const result = await createBooking(payload);
      const generatedId =
        result?.bookingId || result?.id || `BK-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;

      setConfirmedBooking({
        ...form,
        referedDr: finalDoctor,
        doctorForCommission: finalCommissionDoctor,
        collectionCenter: payload.collectionCenter,
        bookingId: generatedId,
        selectedTests,
        totalPrice,
        hasEnquiryItems,
      });
      toast.success(`Booking confirmed! Barcode ID: ${generatedId}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setConfirmedBooking(null);
    setSelectedTests([]);
    setForm(INITIAL_FORM);
    setErrors({});
  };

  const totalLabel =
    totalPrice > 0
      ? hasEnquiryItems
        ? `₹${totalPrice} + On Enquiry`
        : `₹${totalPrice}`
      : selectedTests.length > 0
      ? 'On Enquiry'
      : '—';

  return (
    <PageTransition>
      <Helmet>
        <title>Book Home Sample Collection | New Life Care Diagnostic Centre Midnapore</title>
        <meta
          name="description"
          content="Book 24/7 home blood sample collection in Midnapore with instant scannable booking barcode and live LIS test catalog."
        />
        <link rel="canonical" href="https://newlifecaredc.in/book-collection" />
      </Helmet>

      <PageHero
        badge="24/7 Doorstep Diagnostics"
        title="Book Home Sample Collection"
        subtitle="Enter patient details, pickup address, and select live diagnostic tests to receive an instant scannable Booking Barcode."
        breadcrumb={[{ label: 'Home Collection' }]}
      />

      <main className="overflow-x-hidden bg-gradient-to-b from-[#ebf5fe]/70 via-[#f6faff] to-[#ebf5fe]/90 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {confirmedBooking ? (
            <CollectionSuccessPass booking={confirmedBooking} onBookAnother={handleReset} />
          ) : (
            <>
              {/* Quick Highlights Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-8">
                <div className="bg-white/90 border border-sky-100 rounded-2xl p-4 flex items-center gap-3 shadow-2xs">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#07478f] flex items-center justify-center shrink-0">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-800">Instant Booking Barcode</p>
                    <p className="text-[11px] text-slate-500">Auto-fills patient & tests in LIS</p>
                  </div>
                </div>
                <div className="bg-white/90 border border-sky-100 rounded-2xl p-4 flex items-center gap-3 shadow-2xs">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-800">NABL Accredited Lab</p>
                    <p className="text-[11px] text-slate-500">Barcoded vacutainer sample safety</p>
                  </div>
                </div>
                <div className="bg-white/90 border border-sky-100 rounded-2xl p-4 flex items-center gap-3 shadow-2xs">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#d91d24] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-800">Flexible Pickup Slots</p>
                    <p className="text-[11px] text-slate-500">Morning fasting pickup from 6:30 AM</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                {/* ── LEFT COLUMN: 01 Patient -> 02 Address -> 03 Tests ── */}
                <div className="lg:col-span-8 space-y-7 min-w-0">
                  {/* STEP 01: Patient Details + LIS Doctor/Commission/Agent/Center */}
                  <section className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-5 sm:p-7">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#d91d24]">
                      Step 01 • Patient Demographics (LIS Verified)
                    </span>
                    <h2 className="text-lg sm:text-xl font-black font-nunito text-slate-900 flex items-center gap-2 mb-5">
                      <User className="w-5 h-5 text-[#07478f]" />
                      Patient & Referral Information
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                      {/* Title */}
                      <div className="sm:col-span-3 md:col-span-2 min-w-0">
                        <FieldWrap label="Title">
                          <select
                            value={form.title}
                            onChange={(e) => handleChange('title', e.target.value)}
                            className={`${inputBase} px-3 cursor-pointer border-slate-200`}
                          >
                            <option value="">Select</option>
                            {TITLES.map((t) => (
                              <option key={t} value={t}>{t}</option>
                            ))}
                          </select>
                        </FieldWrap>
                      </div>

                      {/* Full Name */}
                      <div className="sm:col-span-9 md:col-span-10 min-w-0">
                        <FieldWrap label="Patient Name" required icon={User} error={errors.fullName}>
                          <input
                            type="text"
                            placeholder="Enter patient's full name"
                            value={form.fullName}
                            onChange={(e) => handleChange('fullName', e.target.value)}
                            className={`${inputBase} pl-9 pr-3 ${errors.fullName ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                          />
                        </FieldWrap>
                      </div>

                      {/* Age + Unit */}
                      <div className="sm:col-span-4 min-w-0">
                        <FieldWrap label="Age" required error={errors.age}>
                          <div className="flex items-stretch gap-2">
                            <div className="flex-1 min-w-0">
                              <input
                                type="number"
                                min={0}
                                max={120}
                                placeholder="Age"
                                value={form.age}
                                onChange={(e) => handleChange('age', e.target.value)}
                                className={`${inputBase} px-3 ${errors.age ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                              />
                            </div>
                            <div className="w-24 shrink-0">
                              <select
                                value={form.ageUnit}
                                onChange={(e) => handleChange('ageUnit', e.target.value)}
                                className={`${inputBase} px-2 cursor-pointer border-slate-200`}
                              >
                                {AGE_UNITS.map((u) => (
                                  <option key={u} value={u}>{u}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </FieldWrap>
                      </div>

                      {/* Gender */}
                      <div className="sm:col-span-4 min-w-0">
                        <FieldWrap label="Gender" required icon={Users} error={errors.gender}>
                          <select
                            value={form.gender}
                            onChange={(e) => handleChange('gender', e.target.value)}
                            className={`${inputBase} pl-9 pr-3 cursor-pointer ${errors.gender ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                          >
                            <option value="">Select gender</option>
                            {GENDERS.map((g) => (
                              <option key={g} value={g}>{g}</option>
                            ))}
                          </select>
                        </FieldWrap>
                      </div>

                      {/* Mobile */}
                      <div className="sm:col-span-4 min-w-0">
                        <FieldWrap label="Mobile Number" required icon={Phone} error={errors.phone}>
                          <input
                            type="tel"
                            maxLength={10}
                            placeholder="10-digit mobile"
                            value={form.phone}
                            onChange={(e) => handleChange('phone', e.target.value.replace(/\D/g, ''))}
                            className={`${inputBase} pl-9 pr-3 ${errors.phone ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                          />
                        </FieldWrap>
                      </div>

                      {/* Refer Doctor (From Master Catalog) */}
                      <div className="sm:col-span-6 min-w-0">
                        <FieldWrap label="Refer Doctor" required icon={Stethoscope} error={errors.referedDr}>
                          <select
                            value={form.referedDr}
                            onChange={(e) => handleChange('referedDr', e.target.value)}
                            className={`${inputBase} pl-9 pr-3 cursor-pointer ${errors.referedDr ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                          >
                            <option value="">Select Refer Doctor</option>
                            {doctors.map((d) => (
                              <option key={d._id || d.name} value={d.name}>
                                {d.name}{d.qualification ? ` — ${d.qualification}` : ''}
                              </option>
                            ))}
                            <option value="__OTHER__">Other Doctor (Type Name)</option>
                          </select>
                        </FieldWrap>
                      </div>

                      {/* Doctor For Commission (Auto-synced identically with Refer Doctor) */}
                      <div className="sm:col-span-6 min-w-0">
                        <FieldWrap
                          label="Doctor For Commission"
                          icon={UserCheck}
                          hint="Auto-synced identically with Refer Doctor"
                        >
                          <input
                            type="text"
                            readOnly
                            placeholder="Matches Refer Doctor"
                            value={form.doctorForCommission}
                            className={`${inputBase} pl-9 pr-3 bg-slate-50 text-slate-700 border-slate-200 cursor-not-allowed`}
                          />
                        </FieldWrap>
                      </div>

                      {form.referedDr === '__OTHER__' && (
                        <div className="sm:col-span-12 min-w-0">
                          <FieldWrap label="Custom Refer Doctor Name" required icon={Stethoscope}>
                            <input
                              type="text"
                              placeholder="Enter referring doctor's full name"
                              value={form.customReferedDr}
                              onChange={(e) => handleChange('customReferedDr', e.target.value)}
                              className={`${inputBase} pl-9 pr-3 border-slate-200`}
                            />
                          </FieldWrap>
                        </div>
                      )}

                      {/* Referring Agent */}
                      <div className="sm:col-span-6 min-w-0">
                        <FieldWrap label="Referring Agent" icon={User} hint="Optional (if referred by an agent)">
                          <input
                            type="text"
                            placeholder="Agent name or ID (optional)"
                            value={form.referringAgent}
                            onChange={(e) => handleChange('referringAgent', e.target.value)}
                            className={`${inputBase} pl-9 pr-3 border-slate-200`}
                          />
                        </FieldWrap>
                      </div>

                      {/* Collection Center */}
                      <div className="sm:col-span-6 min-w-0">
                        <FieldWrap label="Collection Center" icon={Building2}>
                          <select
                            value={form.collectionCenter}
                            onChange={(e) => handleChange('collectionCenter', e.target.value)}
                            className={`${inputBase} pl-9 pr-3 cursor-pointer border-slate-200`}
                          >
                            <option value="">Select Collection Center</option>
                            {COLLECTION_CENTERS.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        </FieldWrap>
                      </div>

                      {/* Alternate Mobile */}
                      <div className="sm:col-span-6 min-w-0">
                        <FieldWrap label="Alternate Mobile" icon={Phone} error={errors.mobile2}>
                          <input
                            type="tel"
                            maxLength={10}
                            placeholder="Optional"
                            value={form.mobile2}
                            onChange={(e) => handleChange('mobile2', e.target.value.replace(/\D/g, ''))}
                            className={`${inputBase} pl-9 pr-3 ${errors.mobile2 ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                          />
                        </FieldWrap>
                      </div>

                      {/* Email */}
                      <div className="sm:col-span-6 min-w-0">
                        <FieldWrap label="Email (For Reports)" icon={Mail} error={errors.email}>
                          <input
                            type="email"
                            placeholder="Optional"
                            value={form.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            className={`${inputBase} pl-9 pr-3 ${errors.email ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                          />
                        </FieldWrap>
                      </div>
                    </div>
                  </section>

                  {/* STEP 02: Collection Mode, Address & Schedule */}
                  <section className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-5 sm:p-7 space-y-5">
                    <div>
                      <span className="text-[11px] font-black uppercase tracking-wider text-[#d91d24]">
                        Step 02 • Sample Type, Address & Schedule
                      </span>
                      <h2 className="text-lg sm:text-xl font-black font-nunito text-slate-900 flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-[#07478f]" />
                        Collection Address & Timing
                      </h2>
                    </div>

                    {/* Sample Type Toggle */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleChange('collectionType', 'Home Collection')}
                        className={`p-4 rounded-2xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer ${
                          form.collectionType === 'Home Collection'
                            ? 'border-[#07478f] bg-sky-50/70 shadow-2xs'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${form.collectionType === 'Home Collection' ? 'bg-[#07478f] text-white' : 'bg-slate-100 text-slate-500'}`}>
                          <Home className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">Outside Sample (Home Collection)</p>
                          <p className="text-[11px] text-slate-500">Technician visits your home</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleChange('collectionType', 'Inside')}
                        className={`p-4 rounded-2xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer ${
                          form.collectionType === 'Inside'
                            ? 'border-[#07478f] bg-sky-50/70 shadow-2xs'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${form.collectionType === 'Inside' ? 'bg-[#07478f] text-white' : 'bg-slate-100 text-slate-500'}`}>
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">Inside Sample (Centre Visit)</p>
                          <p className="text-[11px] text-slate-500">Pre-book & skip reception queue</p>
                        </div>
                      </button>
                    </div>

                    {form.collectionType === 'Home Collection' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2 min-w-0">
                          <FieldWrap label="Full Collection Address" required icon={MapPin} error={errors.address}>
                            <textarea
                              rows={2}
                              placeholder="House No., Street, Para, Nearby Landmark..."
                              value={form.address}
                              onChange={(e) => handleChange('address', e.target.value)}
                              className={`${inputBase} pl-9 pr-3 pt-2.5 resize-none ${errors.address ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                            />
                          </FieldWrap>
                        </div>
                        <div className="sm:col-span-1 min-w-0">
                          <FieldWrap label="Town / Area" icon={MapPin}>
                            <input
                              type="text"
                              placeholder="e.g. Keranitola, Midnapore"
                              value={form.city}
                              onChange={(e) => handleChange('city', e.target.value)}
                              className={`${inputBase} pl-9 pr-3 border-slate-200`}
                            />
                          </FieldWrap>
                        </div>
                      </div>
                    )}

                    {/* Time Slots */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
                        Preferred Time Slot <span className="text-rose-600">*</span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                        {COLLECTION_SLOTS.map((slot) => {
                          const active = form.timeSlot === slot.id;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => handleChange('timeSlot', slot.id)}
                              className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#07478f] text-white border-[#07478f] shadow-xs'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300'
                              }`}
                            >
                              <span className="block text-[11px] font-bold leading-tight">{slot.label}</span>
                              <span className={`block text-[10px] mt-0.5 ${active ? 'text-sky-200' : 'text-slate-400'}`}>
                                {slot.tag}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {errors.timeSlot && <p className="text-rose-600 text-xs font-medium mt-1">{errors.timeSlot}</p>}
                    </div>

                    {/* Notes */}
                    <FieldWrap label="Fasting / Special Instructions" icon={Info}>
                      <input
                        type="text"
                        placeholder="e.g. Fasting morning pickup before 8 AM, elderly patient..."
                        value={form.instructions}
                        onChange={(e) => handleChange('instructions', e.target.value)}
                        className={`${inputBase} pl-9 pr-3 border-slate-200`}
                      />
                    </FieldWrap>
                  </section>

                  {/* STEP 03: Live LIS Test Selection (At the Bottom After Name & Address) */}
                  <TestCartSelector
                    tests={tests}
                    loading={testsLoading}
                    selectedTests={selectedTests}
                    onToggleTest={toggleTest}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    typeFilter={typeFilter}
                    onTypeFilterChange={setTypeFilter}
                    errorMsg={errors.tests}
                  />
                </div>

                {/* ── RIGHT COLUMN: Sticky Summary Cart ── */}
                <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
                  <div className="bg-white rounded-3xl border-2 border-sky-100 shadow-lg p-5 sm:p-6">
                    <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 block">
                          Booking Summary
                        </span>
                        <h3 className="text-lg font-black font-nunito text-slate-900">
                          Selected Tests ({selectedTests.length})
                        </h3>
                      </div>
                      <span className="text-[11px] font-bold bg-sky-50 text-[#07478f] px-2.5 py-1 rounded-full border border-sky-200">
                        {form.collectionType === 'Inside' ? 'Inside' : 'Outside'}
                      </span>
                    </div>

                    {selectedTests.length === 0 ? (
                      <div className="py-8 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl mb-5">
                        <p className="text-xs font-semibold text-slate-500">No tests selected yet</p>
                        <p className="text-[11px] mt-1">Select tests in Step 03 below</p>
                      </div>
                    ) : (
                      <ul className="max-h-60 overflow-y-auto space-y-2 mb-5 pr-1">
                        {selectedTests.map((t) => {
                          const key = String(t.testCode || t.id || t._id || t.name);
                          const p = Number(t.price) || 0;
                          return (
                            <li
                              key={key}
                              className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-bold text-slate-800 truncate">{t.name}</p>
                                <span className="text-[10px] font-mono text-slate-400">
                                  {t.testCode || t.id} • {t.type || t.Type || 'Test'}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className={`font-bold ${p > 0 ? 'text-[#07478f]' : 'text-rose-600'}`}>
                                  {p > 0 ? `₹${p}` : 'On Enquiry'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => toggleTest(t)}
                                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                  aria-label={`Remove ${t.name}`}
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    {/* Mini Schedule Preview */}
                    <div className="bg-sky-50/70 border border-sky-100 rounded-2xl p-3.5 mb-5 space-y-1.5 text-xs text-slate-700">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 shrink-0">Patient:</span>
                        <span className="font-bold text-slate-900 truncate">
                          {form.fullName.trim()
                            ? `${form.title ? `${form.title} ` : ''}${form.fullName.trim()}`
                            : 'Not entered yet'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 shrink-0">Refer Doctor:</span>
                        <span className="font-semibold text-slate-800 truncate">
                          {resolvedReferDoctor || 'Not selected'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 shrink-0">Commission Dr:</span>
                        <span className="font-semibold text-slate-800 truncate">
                          {form.doctorForCommission.trim() || 'Not selected'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 shrink-0">Time Slot:</span>
                        <span className="font-semibold text-slate-800 truncate">
                          {form.timeSlot || 'Not selected'}
                        </span>
                      </div>
                    </div>

                    {/* Total */}
                    <div className="flex items-center justify-between py-3 border-t border-slate-200 mb-4">
                      <span className="text-sm font-bold text-slate-700">Estimated Total</span>
                      <span className="text-xl font-black text-[#07478f]">{totalLabel}</span>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#d91d24] to-red-600 hover:from-red-600 hover:to-red-700 disabled:opacity-60 text-white font-black py-3.5 px-5 rounded-2xl text-sm shadow-lg shadow-red-600/25 transition-all cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" /> Generating Barcode...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-5 h-5" /> Confirm & Generate Barcode
                        </>
                      )}
                    </button>

                    <p className="text-[11px] text-center text-slate-400 mt-3">
                      Pay on collection. Instant barcode generated for reception LIS scan.
                    </p>
                  </div>

                  {/* Direct Assistance Card */}
                  <div className="bg-slate-900 text-white rounded-3xl p-5 flex items-center justify-between gap-3 shadow-md">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-sky-300">
                        24/7 Collection Desk
                      </p>
                      <p className="text-sm font-bold mt-0.5">Need Urgent Pickup?</p>
                      <p className="text-xs text-slate-400">Call Keranitola Reception</p>
                    </div>
                    <a
                      href="tel:9733525031"
                      className="inline-flex items-center gap-1.5 bg-[#d91d24] hover:bg-red-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shrink-0 transition-colors"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      97335 25031
                    </a>
                  </div>
                </aside>
              </form>
            </>
          )}
        </div>
      </main>
    </PageTransition>
  );
}
