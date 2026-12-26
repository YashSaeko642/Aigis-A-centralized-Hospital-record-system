import mongoose from 'mongoose';
const { Schema } = mongoose;

const schema = new Schema({
  patient: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  doctor: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  hospital: { type: Schema.Types.ObjectId, ref: 'Hospital' },
  department: String,
  date: { type: String, required: true },   // YYYY-MM-DD
  slot: { type: String, required: true },   // HH:MM
  reason: String,
  status: { type: String, enum: ['booked', 'checked-in', 'completed', 'cancelled'], default: 'booked' },
}, { timestamps: true });
export const Appointment = mongoose.model('Appointment', schema);
