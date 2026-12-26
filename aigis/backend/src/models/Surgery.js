import mongoose from 'mongoose';
const { Schema } = mongoose;

const schema = new Schema({
  patient: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  surgeon: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  hospital: { type: Schema.Types.ObjectId, ref: 'Hospital' },
  procedure: { type: String, required: true },
  room: String,
  scheduledAt: { type: Date, required: true },
  durationMins: { type: Number, default: 90 },
  status: { type: String, enum: ['scheduled', 'in-progress', 'done', 'cancelled'], default: 'scheduled' },
}, { timestamps: true });
export const Surgery = mongoose.model('Surgery', schema);
