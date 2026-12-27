import mongoose from 'mongoose';
const { Schema } = mongoose;

const schema = new Schema({
  patient: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  hospital: { type: Schema.Types.ObjectId, ref: 'Hospital' },
  author: { type: Schema.Types.ObjectId, ref: 'User' },
  authorRole: String,
  department: String,
  type: { type: String, enum: ['consultation', 'lab', 'imaging', 'vitals', 'procedure', 'discharge'], default: 'consultation' },
  title: String,
  date: { type: Date, default: Date.now },
  diagnosis: String,
  notes: String,
  privateNotes: String,   // only the authoring doctor ever sees this
  nursingNotes: String,
  shiftPeriod: { type: String, enum: ['morning', 'afternoon', 'evening'] },
  medicationStatus: { type: String, enum: ['given', 'not-given', 'not-due'] },
  hygieneStatus: { type: String, enum: ['maintained', 'assistance-needed', 'not-done'] },
  vitals: { bp: String, pulse: Number, temp: Number, spo2: Number, weight: Number },
  prescriptions: [{ drug: String, dose: String, duration: String }],
  labResults: [{ test: String, value: String, range: String, flag: String }],
  confidential: { type: Boolean, default: false },   // hidden from all staff except the author
});
export const Record = mongoose.model('Record', schema);
