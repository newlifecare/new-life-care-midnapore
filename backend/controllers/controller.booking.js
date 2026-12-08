import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { Booking } from '../models/model.booking.js';
import { Doctor } from '../models/model.doctor.js';
import { TestItem } from '../models/model.test.js';
import { sendLifeCareBooking, isLifeCareConfigured } from '../utils/service.lifecareserver.js';
import { uploadPrescriptionBuffer } from '../utils/cloudinary.js';

const VALID_TITLES = ['Mr', 'Mrs', 'Miss', 'Ms', 'Master', 'Baby', 'B/O', 'Dr', 'Other'];

// ─── Normalization Helpers ────────────────────────────────────────────────────

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function cleanMobile10(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function normalizeGender(rawGender) {
  const val = String(rawGender || '').trim().toLowerCase();
  if (val === 'f' || val === 'female') return 'Female';
  if (val === 'o' || val === 'other' || val === 'transgender') return 'Transgender';
  return 'Male';
}

function normalizeAgeUnit(rawUnit) {
  const val = String(rawUnit || '').trim().toLowerCase();
  if (val === 'months' || val === 'month') return 'Months';
  if (val === 'days' || val === 'day') return 'Days';
  return 'Years';
}

function resolveTitle(explicitTitle, gender) {
  const trimmed = String(explicitTitle || '').trim();
  if (trimmed) {
    const matched = VALID_TITLES.find((t) => t.toLowerCase() === trimmed.toLowerCase());
    if (matched) return matched;
  }
  return gender === 'Female' ? 'Mrs' : 'Mr';
}

function formatYyyyMmDd(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(d.getTime())) {
    return new Date().toISOString().split('T')[0];
  }
  return d.toISOString().split('T')[0];
}

function normalizeLisTestType(rawType, testId = '') {
  const val = String(rawType || '').trim().toUpperCase();
  if (val === 'TEST') return 'TEST';
  if (val === 'PROFILE' || val === 'PROF') return 'PROF';
  if (val === 'PACKAGE' || val === 'PKG') return 'PKG';
  if (val === 'TEMPLATE') return 'TEMPLATE';

  const idUpper = String(testId || '').trim().toUpperCase();
  if (idUpper.startsWith('TPT')) return 'TEMPLATE';
  if (idUpper.startsWith('P')) return 'PROF';
  if (idUpper.startsWith('K')) return 'PKG';
  return 'TEST';
}

/**
 * Generates a unique barcode-friendly Booking ID like BK-2026-4821.
 */
async function generateUniqueBookingId() {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 8; attempt++) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    const candidate = `BK-${year}-${rand}`;
    try {
      const exists = await Booking.exists({ bookingId: candidate });
      if (!exists) return candidate;
    } catch {
      return candidate;
    }
  }
  return `BK-${year}-${Date.now().toString().slice(-6)}`;
}

/**
 * Resolves incoming test items against MongoDB TestItem master catalog
 * so LIS always receives exact Master Catalog IDs and normalized types.
 */
async function resolveStructuredTests(candidateTests) {
  if (!Array.isArray(candidateTests) || candidateTests.length === 0) {
    return [];
  }

  const rawItems = candidateTests.map((t) => {
    if (typeof t === 'string') {
      return { id: '', name: t.trim(), type: '', price: 0 };
    }
    return {
      id: String(t.testCode || t.testId || t.id || '').trim(),
      name: String(t.name || t.TEST_NAME || '').trim(),
      type: String(t.type || t.Type || t.testType || '').trim(),
      price: Number(t.price || t.TEST_PRICE || 0) || 0,
    };
  });

  // Lookup matching master items from MongoDB in one batch
  let catalogDocs = [];
  try {
    const codes = rawItems.map((i) => i.id).filter(Boolean);
    const names = rawItems.map((i) => i.name).filter(Boolean);
    if (codes.length > 0 || names.length > 0) {
      catalogDocs = await TestItem.find({
        $or: [
          ...(codes.length > 0 ? [{ testCode: { $in: codes } }] : []),
          ...(names.length > 0 ? [{ name: { $in: names } }] : []),
        ],
      })
        .select('testCode name testType price')
        .lean();
    }
  } catch (err) {
    console.warn('[Booking Tests Lookup] Could not query TestItem:', err.message);
  }

  const byCode = new Map();
  const byName = new Map();
  for (const doc of catalogDocs) {
    if (doc.testCode) byCode.set(doc.testCode.toLowerCase(), doc);
    if (doc.name) byName.set(doc.name.toLowerCase(), doc);
  }

  return rawItems
    .filter((i) => i.name || i.id)
    .map((item) => {
      const master =
        (item.id && byCode.get(item.id.toLowerCase())) ||
        (item.name && byName.get(item.name.toLowerCase())) ||
        null;

      const resolvedId = master?.testCode || item.id || '';
      const resolvedName = master?.name || item.name || resolvedId || 'Diagnostic Test';
      const resolvedType = normalizeLisTestType(master?.testType || item.type, resolvedId);
      const resolvedPrice = item.price || master?.price || 0;

      return {
        type: resolvedType,
        id: resolvedId,
        name: resolvedName,
        price: resolvedPrice,
      };
    });
}

/**
 * Formats a MongoDB Booking document into the exact LIS External Booking API schema.
 */
function formatBookingForLIS(booking) {
  const gender = normalizeGender(booking.gender);
  const title = resolveTitle(booking.title, gender);
  const collectionType =
    booking.collectionType ||
    (booking.type === 'sample_collection' ? 'Home Collection' : 'Inside');
  const isOutside = collectionType.toLowerCase() !== 'inside';
  const referedDr = booking.referedDr || booking.doctorName || 'Self Referral / OPD Desk';
  const doctorForCommission = booking.doctorForCommission || referedDr;
  const referedDrId = booking.referedDrId || '';
  const commissionDoctorId = booking.commissionDoctorId || referedDrId;

  const tests =
    Array.isArray(booking.tests) && booking.tests.length > 0
      ? booking.tests.map((t) => ({
          type: normalizeLisTestType(t.type, t.id),
          id: String(t.id || ''),
          name: String(t.name || ''),
        }))
      : (booking.testsRequested || []).map((name) => ({
          type: 'TEST',
          id: '',
          name: String(name),
        }));

  return {
    STATUS: 'SUCCESS',
    bookingId: booking.bookingId || booking._id.toString(),
    patient: {
      title,
      name: booking.patientName,
      mobile: cleanMobile10(booking.phone),
      age: Number(booking.age) || 0,
      age_unit: booking.ageUnit || 'Years',
      gender,
      regDate: formatYyyyMmDd(booking.preferredDate || booking.createdAt),
      collectionType,
      sampleType: isOutside ? 'Outside' : 'Inside',
      outsideSample: isOutside,
      referedDr,
      referedDrId,
      doctorForCommission,
      commissionDoctor: doctorForCommission,
      commissionDoctorId,
      collectionCenter: booking.collectionCenter || 'Main Diagnostic Lab (Central)',
      branch: booking.branch || '0',
      address: booking.address || '',
      email: booking.email || '',
    },
    tests,
  };
}

/**
 * Verifies BOOKING_API_KEY (or Admin JWT) when BOOKING_API_KEY is configured in .env.
 */
function isAuthorizedExternalFetch(req) {
  const configuredKey = (process.env.BOOKING_API_KEY || '').trim();
  if (!configuredKey) return true;

  const headerApiKey = req.headers['x-api-key'];
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (headerApiKey === configuredKey || bearerToken === configuredKey) {
    return true;
  }

  // Also allow authenticated admin dashboard requests
  if (bearerToken) {
    try {
      const secret = process.env.JWT_SECRET || 'newlifecare_jwt_secret_key_2024_secure_midnapore';
      jwt.verify(bearerToken, secret);
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

// ─── Upload Prescription (Cloudinary / Base64 fallback) ──────────────────────
export const uploadPrescription = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please attach a valid image (JPG, PNG, WEBP) or PDF prescription.',
      });
    }

    const { url } = await uploadPrescriptionBuffer(
      req.file.buffer,
      'newlifecare/prescriptions',
      req.file.mimetype
    );

    const nameParts = String(req.file.originalname || '').split('.');
    let fileExt = nameParts.length > 1 ? nameParts.pop().toUpperCase() : '';
    if (!fileExt || fileExt.length > 5) {
      if (req.file.mimetype === 'application/pdf') fileExt = 'PDF';
      else if (req.file.mimetype.includes('png')) fileExt = 'PNG';
      else if (req.file.mimetype.includes('webp')) fileExt = 'WEBP';
      else fileExt = 'JPG';
    }

    return res.status(200).json({
      success: true,
      prescriptionUrl: url,
      prescriptionExtension: fileExt,
    });
  } catch (error) {
    console.error('[uploadPrescription]', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload prescription.',
    });
  }
};

// ─── Create Booking (Consultation or Home Sample Collection) ─────────────────
export const createBooking = async (req, res) => {
  try {
    const {
      type = 'sample_collection',
      title: rawTitle,
      fullName,
      patientName: rawPatientName,
      phone,
      mobile,
      mobile2,
      email,
      age,
      ageUnit: rawAgeUnit,
      age_unit,
      gender: rawGender,
      collectionType: rawCollectionType,
      sampleType,
      referedDr: rawReferedDr,
      referedDrId: rawReferedDrId,
      referredBy,
      branch,
      department,
      doctor,
      doctorName: rawDoctorName,
      date,
      preferredDate: rawPreferredDate,
      timeSlot,
      preferredTimeSlot: rawPreferredTimeSlot,
      address,
      city,
      testsRequested: rawTests,
      tests,
      totalPrice,
      totalAmount: rawTotalAmount,
      notes,
      instructions,
      prescriptionUrl,
      prescriptionExtension,
    } = req.body;

    const patientName = (rawPatientName || fullName || '').trim();
    const primaryPhone = cleanMobile10(phone || mobile || '') || String(phone || mobile || '').trim();
    const preferredDate = rawPreferredDate || date;
    const preferredTimeSlot = rawPreferredTimeSlot || timeSlot || 'Morning Slot (8:00 AM – 11:00 AM)';
    const doctorName = rawDoctorName || doctor || null;
    const bookingNotes = notes || instructions || '';
    const fullAddress = address ? (city ? `${address}, ${city}` : address) : '';

    if (!patientName || !primaryPhone) {
      return res.status(400).json({
        success: false,
        message: 'Patient name and phone number are required.',
      });
    }

    const gender = normalizeGender(rawGender);
    const title = resolveTitle(rawTitle, gender);
    const ageUnit = normalizeAgeUnit(rawAgeUnit || age_unit);
    const numericAge = age !== undefined && age !== '' ? Number(age) : undefined;
    const collectionType =
      rawCollectionType ||
      sampleType ||
      (type === 'sample_collection' ? 'Home Collection' : 'Inside');
    const referedDr = (rawReferedDr || referredBy || doctorName || 'Self Referral / OPD Desk').trim();
    const collectionCenter = 'Main Diagnostic Lab (Central)';

    let referedDrId = String(rawReferedDrId || '').trim();
    if (!referedDrId && referedDr) {
      try {
        const matchedDoc = await Doctor.findOne({
          name: new RegExp(`^${escapeRegex(referedDr)}$`, 'i'),
        })
          .select('lisDocId')
          .lean();
        if (matchedDoc?.lisDocId) {
          referedDrId = matchedDoc.lisDocId;
        }
      } catch (_) {}
    }
    const doctorForCommission = referedDr;
    const commissionDoctorId = referedDrId;

    const candidateTests = rawTests || tests || [];
    const structuredTests = await resolveStructuredTests(candidateTests);
    const testsRequested = structuredTests.map((t) => t.name);
    const computedTotal =
      Number(rawTotalAmount || totalPrice || 0) ||
      structuredTests.reduce((sum, t) => sum + (Number(t.price) || 0), 0);

    // 1. Generate unique barcode-friendly Booking ID & save in MongoDB
    const bookingId = await generateUniqueBookingId();
    let lisBookingId = `LIS-${Date.now().toString(36).toUpperCase()}`;
    let savedDoc = null;

    try {
      const booking = new Booking({
        bookingId,
        type,
        title,
        patientName,
        phone: primaryPhone,
        email: email || undefined,
        age: numericAge,
        ageUnit,
        gender,
        collectionType,
        referedDr,
        referedDrId,
        doctorForCommission,
        commissionDoctorId,
        collectionCenter,
        branch: branch || '0',
        department: department || undefined,
        doctorName: doctorName || undefined,
        preferredDate: preferredDate ? new Date(preferredDate) : new Date(),
        preferredTimeSlot,
        address: fullAddress,
        tests: structuredTests,
        testsRequested,
        totalAmount: computedTotal,
        notes: bookingNotes,
        prescriptionUrl: String(prescriptionUrl || '').trim(),
        prescriptionExtension: String(prescriptionExtension || '').trim().toUpperCase(),
        lisReferenceId: lisBookingId,
      });

      savedDoc = await booking.save();
    } catch (dbErr) {
      console.warn('[Booking DB] Failed to save in MongoDB:', dbErr.message);
    }

    // 2. Forward request to New Life Care LIS server via SEND_BOOKING
    if (isLifeCareConfigured()) {
      try {
        const formattedTests =
          structuredTests.length > 0
            ? structuredTests.map((t) => ({
                testId: t.id,
                name: t.name,
                price: String(t.price || '0'),
              }))
            : '';

        const lisPayload = {
          bookingId,
          patientName,
          mobile: primaryPhone,
          mobile2: String(mobile2 || '').trim(),
          email: String(email || '').trim(),
          address: fullAddress,
          notes: bookingNotes ? `Booking ID: ${bookingId} | ${bookingNotes}` : `Booking ID: ${bookingId}`,
          tests: formattedTests,
          totalAmount: String(computedTotal || '0'),
          prescriptionUrl: String(prescriptionUrl || ''),
          prescriptionExtension: String(prescriptionExtension || ''),
        };

        console.log('[Booking LIS] Forwarding SEND_BOOKING:', bookingId, lisPayload.patientName);
        const lisResponse = await sendLifeCareBooking(lisPayload);

        if (lisResponse?.bookingId) {
          lisBookingId = lisResponse.bookingId;
          if (savedDoc?._id) {
            await Booking.findByIdAndUpdate(savedDoc._id, { lisReferenceId: lisBookingId }).catch(() => {});
          }
          console.log('[Booking LIS] ✅ Confirmed LIS booking ID:', lisBookingId);
        }
      } catch (lisErr) {
        console.warn('[LIS Gateway] Could not forward booking to LIS server:', lisErr.message);
      }
    }

    const lisFormatted = savedDoc
      ? formatBookingForLIS(savedDoc)
      : formatBookingForLIS({
          bookingId,
          type,
          title,
          patientName,
          phone: primaryPhone,
          email,
          age: numericAge,
          ageUnit,
          gender,
          collectionType,
          referedDr,
          referedDrId,
          doctorForCommission,
          commissionDoctorId,
          collectionCenter,
          branch: branch || '0',
          preferredDate: preferredDate || new Date(),
          address: fullAddress,
          tests: structuredTests,
          testsRequested,
        });

    return res.status(201).json({
      success: true,
      STATUS: 'SUCCESS',
      message:
        type === 'sample_collection'
          ? 'Home sample collection booked successfully. Our team will contact you shortly!'
          : 'Doctor consultation scheduled successfully.',
      bookingId,
      lisBookingId,
      ...lisFormatted,
    });
  } catch (error) {
    console.error('[createBooking]', error);
    return res.status(500).json({ success: false, message: 'Failed to process booking' });
  }
};

// ─── List Recent Bookings Summary for LIS Picker (Most Recent First) ──────────
// Supports:
//   GET /api/bookings
//   GET /api/bookings/list
//   GET /api/public/bookings
export const listBookingsForLIS = async (req, res) => {
  try {
    if (!isAuthorizedExternalFetch(req)) {
      return res.status(401).json({
        STATUS: 'UNAUTHORIZED',
        success: false,
        message: 'Invalid or missing BOOKING_API_KEY',
      });
    }

    const search = String(req.query.search || req.query.q || '').trim();
    const rawLimit = Number(req.query.limit);
    const filter = {};
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ bookingId: rx }, { patientName: rx }, { phone: rx }];
    }

    let query = Booking.find(filter)
      .sort({ createdAt: -1 })
      .select('bookingId patientName age ageUnit createdAt');

    if (Number.isFinite(rawLimit) && rawLimit > 0) {
      query = query.limit(Math.min(rawLimit, 1000));
    }

    const docs = await query.lean();

    const bookings = docs.map((b) => ({
      bookingId: b.bookingId || b._id.toString(),
      name: b.patientName || '',
      age: Number(b.age) || 0,
      age_unit: b.ageUnit || 'Years',
      createdAt: b.createdAt,
    }));

    return res.status(200).json({
      STATUS: 'SUCCESS',
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error('[listBookingsForLIS]', error);
    return res.status(500).json({
      STATUS: 'ERROR',
      success: false,
      message: error.message,
    });
  }
};

// ─── Get Booking by ID (or List Recent if no ID query passed) ────────────────
// Supports:
//   GET /api/bookings/:id
//   GET /api/bookings?id=<bookingId>
//   GET /api/public/booking?id=<bookingId>
//   GET /api/bookings                      -> returns most-recent-first summary list
export const getBookingById = async (req, res) => {
  try {
    const lookupId = String(req.params.id || req.query.id || req.query.bookingId || '').trim();
    if (!lookupId) {
      return listBookingsForLIS(req, res);
    }

    if (!isAuthorizedExternalFetch(req)) {
      return res.status(401).json({
        STATUS: 'UNAUTHORIZED',
        success: false,
        message: 'Invalid or missing BOOKING_API_KEY',
      });
    }

    let booking = await Booking.findOne({
      $or: [
        { bookingId: new RegExp(`^${escapeRegex(lookupId)}$`, 'i') },
        { lisReferenceId: new RegExp(`^${escapeRegex(lookupId)}$`, 'i') },
      ],
    }).lean();

    if (!booking && mongoose.Types.ObjectId.isValid(lookupId)) {
      booking = await Booking.findById(lookupId).lean();
    }

    if (!booking) {
      return res.status(404).json({
        STATUS: 'NOT_FOUND',
        success: false,
        message: 'Booking not found',
      });
    }

    return res.status(200).json(formatBookingForLIS(booking));
  } catch (error) {
    console.error('[getBookingById]', error);
    return res.status(500).json({
      STATUS: 'ERROR',
      success: false,
      message: error.message,
    });
  }
};
