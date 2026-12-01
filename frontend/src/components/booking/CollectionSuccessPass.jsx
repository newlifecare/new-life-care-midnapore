import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  Phone,
  User,
  FlaskConical,
  RotateCcw,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import BarcodeBadge from '../BarcodeBadge';

function formatPriceLabel(price) {
  const n = Number(price) || 0;
  return n > 0 ? `₹${n}` : 'On Enquiry';
}

export default function CollectionSuccessPass({ booking, onBookAnother }) {
  const {
    bookingId,
    title,
    fullName,
    age,
    ageUnit,
    gender,
    phone,
    collectionType,
    address,
    city,
    date,
    timeSlot,
    referedDr,
    doctorForCommission,
    referringAgent,
    collectionCenter,
    selectedTests = [],
    totalPrice = 0,
    hasEnquiryItems = false,
  } = booking;

  const fullAddress = [address, city].filter(Boolean).join(', ');
  const totalDisplay =
    totalPrice > 0
      ? hasEnquiryItems
        ? `₹${totalPrice} + On Enquiry`
        : `₹${totalPrice}`
      : 'On Enquiry';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white rounded-3xl border-2 border-emerald-200/80 shadow-xl overflow-hidden max-w-3xl mx-auto"
    >
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#07478f] via-sky-800 to-emerald-700 text-white px-6 py-8 text-center relative overflow-hidden">
        <div className="w-16 h-16 rounded-full bg-white/15 border border-white/30 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-9 h-9 text-emerald-300" />
        </div>
        <span className="inline-block text-[11px] font-black uppercase tracking-widest bg-white/15 px-3 py-1 rounded-full mb-2">
          {collectionType === 'Inside' ? 'Walk-In Registration Confirmed' : 'Doorstep Collection Scheduled'}
        </span>
        <h2 className="text-2xl sm:text-3xl font-black font-nunito">
          Booking Confirmed!
        </h2>
        <p className="text-sky-100 text-xs sm:text-sm mt-1 max-w-md mx-auto">
          Present this Barcode ID to our collection technician or reception desk for instant LIS verification.
        </p>
      </div>

      {/* Barcode Pass */}
      <div className="p-6 sm:p-8 space-y-6">
        <div className="flex justify-center">
          <BarcodeBadge
            value={bookingId}
            label="Scannable Booking Barcode & Serial ID"
          />
        </div>

        {/* Patient & Collection Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 border border-slate-200/80 rounded-2xl p-5 text-xs sm:text-sm">
          <div className="space-y-2.5">
            <p className="text-[11px] font-black uppercase tracking-wider text-[#07478f]">
              Patient Information
            </p>
            <div className="flex items-start gap-2 text-slate-700">
              <User className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">
                  {title ? `${title} ` : ''}{fullName}
                </p>
                <p className="text-xs text-slate-500">
                  {age} {ageUnit || 'Years'} • {gender}
                </p>
                <p className="text-xs text-slate-500">
                  Refer Doctor: <strong className="text-slate-700">{referedDr || 'Self Referral / OPD Desk'}</strong>
                </p>
                <p className="text-xs text-slate-500">
                  Commission Doctor: <strong className="text-slate-700">{doctorForCommission || referedDr || 'Self Referral / OPD Desk'}</strong>
                </p>
                {referringAgent && (
                  <p className="text-xs text-slate-500">
                    Referring Agent: <strong className="text-slate-700">{referringAgent}</strong>
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Phone className="w-4 h-4 text-sky-600 shrink-0" />
              <span className="font-semibold">{phone}</span>
            </div>
            {collectionCenter && (
              <p className="text-xs text-slate-500">
                Center: <strong className="text-slate-700">{collectionCenter}</strong>
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-black uppercase tracking-wider text-[#07478f]">
              Schedule & Location
            </p>
            <div className="flex items-center gap-2 text-slate-700">
              <Calendar className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-semibold">{date}</span>
              <span className="text-slate-300">•</span>
              <Clock className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-semibold">{timeSlot}</span>
            </div>
            {fullAddress && (
              <div className="flex items-start gap-2 text-slate-600">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed">{fullAddress}</span>
              </div>
            )}
          </div>
        </div>

        {/* Booked Tests Receipt */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden">
          <div className="bg-sky-50/70 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-[#07478f] flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4" />
              Booked Investigations ({selectedTests.length})
            </span>
            <span className="text-xs font-bold text-slate-500">Live LIS Rate</span>
          </div>
          <ul className="divide-y divide-slate-100 px-5">
            {selectedTests.map((t, i) => (
              <li key={t.testCode || t.id || i} className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{t.name}</p>
                  <span className="text-[10px] font-mono text-slate-400">
                    Code: {t.testCode || t.id} • {t.type || t.Type || 'Test'}
                  </span>
                </div>
                <span className={`font-bold shrink-0 ${Number(t.price) > 0 ? 'text-[#07478f]' : 'text-rose-600 text-xs'}`}>
                  {formatPriceLabel(t.price)}
                </span>
              </li>
            ))}
          </ul>
          <div className="bg-slate-50 px-5 py-3.5 border-t border-slate-200 flex items-center justify-between">
            <span className="font-bold text-slate-700 text-sm">Estimated Total</span>
            <span className="font-black text-lg text-[#07478f]">{totalDisplay}</span>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-sky-50/80 border border-sky-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-sky-900">
          <ShieldCheck className="w-5 h-5 text-[#07478f] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Before Sample Collection</p>
            <p className="text-sky-800 leading-relaxed">
              Our phlebotomist will call 30 minutes prior to arrival. Maintain 8–10 hours fasting if booking Fasting Sugar or Lipid panels. Helpline:{' '}
              <a href="tel:9733525031" className="font-bold underline">97335 25031</a>.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onBookAnother}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Book Another Collection
          </button>
          <Link
            to="/diagnostics"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#07478f] hover:bg-blue-900 text-white font-bold text-xs sm:text-sm transition-colors"
          >
            <span>Browse Test Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
