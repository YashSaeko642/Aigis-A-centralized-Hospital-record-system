import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name });

export const Hospital = model('Hospital', new Schema({ name: String, city: String, code: String }));

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  roles: { type: [String], default: ['patient'] },       // patient | doctor | nurse | finance | er | admin
  department: String,
  specialization: String,
  fee: { type: Number, default: 500 },
  hospital: ref('Hospital'),
  uhid: { type: String, unique: true, sparse: true },    // Aigis-wide patient ID, works at every hospital
  profile: {
    dob: Date, gender: String, bloodGroup: String, phone: String, address: String,
    allergies: [String], conditions: [String], medications: [String],
    emergencyContact: { name: String, phone: String, relation: String },
    insurance: { provider: String, policyNo: String, validTill: String, coverage: Number },
  },
  privacy: { shareAcrossHospitals: { type: Boolean, default: true } },
  active: { type: Boolean, default: true },
}, { timestamps: true }));

export const Record = model('Record', new Schema({
  patient: ref('User'), hospital: ref('Hospital'), author: ref('User'), authorRole: String,
  department: String,
  type: { type: String, enum: ['consultation', 'lab', 'imaging', 'vitals', 'procedure', 'discharge'], default: 'consultation' },
  title: String, date: { type: Date, default: Date.now },
  diagnosis: String, notes: String,
  privateNotes: String,          // visible only to the doctor who wrote it
  nursingNotes: String,
  vitals: { bp: String, pulse: Number, temp: Number, spo2: Number, weight: Number },
  prescriptions: [{ drug: String, dose: String, duration: String }],
  labResults: [{ test: String, value: String, range: String, flag: String }],
  confidential: { type: Boolean, default: false },   // hidden from everyone except the author and the patient
}));

export const Appointment = model('Appointment', new Schema({
  patient: ref('User'), doctor: ref('User'), hospital: ref('Hospital'), department: String,
  date: String, slot: String, reason: String,
  status: { type: String, enum: ['booked', 'checked-in', 'completed', 'cancelled'], default: 'booked' },
}, { timestamps: true }));

export const Surgery = model('Surgery', new Schema({
  patient: ref('User'), surgeon: ref('User'), hospital: ref('Hospital'),
  procedure: String, room: String, scheduledAt: Date, durationMins: { type: Number, default: 90 },
  status: { type: String, enum: ['scheduled', 'in-progress', 'done', 'cancelled'], default: 'scheduled' },
}, { timestamps: true }));

export const Bill = model('Bill', new Schema({
  patient: ref('User'), hospital: ref('Hospital'), appointment: ref('Appointment'),
  items: [{ desc: String, amount: Number }], total: Number,
  status: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
  claim: { type: String, enum: ['none', 'submitted', 'approved', 'rejected'], default: 'none' },
}, { timestamps: true }));

export const Shift = model('Shift', new Schema({
  user: ref('User'), hospital: ref('Hospital'), role: String, clockIn: Date, clockOut: Date,
}));

export const AccessLog = model('AccessLog', new Schema({
  actor: ref('User'), actorName: String, actorRole: String, hospital: ref('Hospital'),
  patient: ref('User'), scope: String, reason: String, emergency: { type: Boolean, default: false },
}, { timestamps: true }));
