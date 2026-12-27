import mongoose from 'mongoose';
const { Schema } = mongoose;

const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  hospital: { type: Schema.Types.ObjectId, ref: 'Hospital' },
  role: { type: String, required: true },
  date: { type: String, required: true },
  period: { type: String, enum: ['morning', 'afternoon', 'evening'], required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  note: String,
  status: { type: String, enum: ['scheduled', 'cancelled'], default: 'scheduled' },
}, { timestamps: true });

schema.index({ user: 1, date: 1 }, { unique: true });
schema.index({ hospital: 1, date: 1, period: 1 });
export const ShiftSchedule = mongoose.model('ShiftSchedule', schema);
