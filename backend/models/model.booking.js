import mongoose from 'mongoose';

const bookingTestItemSchema = new mongoose.Schema(
  {
    type: { type: String, default: 'TEST' },
    id: { type: String, trim: true, default: '' },
    name: { type: String, required: true, trim: true },
    price: { type: Number, default: 0 },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema({
  bookingId: {
    type: String,
    unique: true,
    sparse: true,
    index: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['consultation', 'sample_collection'],
    required: true,
  },
  title: { type: String, trim: true, default: '' },
  patientName: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true },
  age: { type: Number },
  ageUnit: {
    type: String,
    enum: ['Years', 'Months', 'Days'],
    default: 'Years',
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Transgender', 'Other'],
  },
  collectionType: {
    type: String,
    default: 'Home Collection',
  },
  referedDr: {
    type: String,
    trim: true,
    default: 'Self',
  },
  referedDrId: {
    type: String,
    trim: true,
    default: '',
  },
  doctorForCommission: {
    type: String,
    trim: true,
    default: '',
  },
  commissionDoctorId: {
    type: String,
    trim: true,
    default: '',
  },
  collectionCenter: {
    type: String,
    trim: true,
    default: 'Main Diagnostic Lab (Central)',
  },
  branch: {
    type: String,
    trim: true,
    default: '0',
  },
  department: { type: String, trim: true }, // for consultation
  doctorName: { type: String, trim: true }, // for consultation
  preferredDate: { type: Date, required: true },
  preferredTimeSlot: { type: String },
  address: { type: String, trim: true }, // for home collection
  tests: [bookingTestItemSchema], // structured LIS tests { type, id, name, price }
  testsRequested: [{ type: String }], // human-readable test names
  totalAmount: { type: Number, default: 0 },
  notes: { type: String },
  prescriptionUrl: { type: String, trim: true, default: '' },
  prescriptionExtension: { type: String, trim: true, default: '' },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending',
  },
  // Reference ID returned by LIS after forwarding
  lisReferenceId: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export const Booking = mongoose.model('Booking', bookingSchema);
