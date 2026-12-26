import mongoose from 'mongoose';
const { Schema } = mongoose;

const schema = new Schema({
  patient: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  hospital: { type: Schema.Types.ObjectId, ref: 'Hospital' },
  appointment: { type: Schema.Types.ObjectId, ref: 'Appointment' },
  items: [{ desc: String, amount: Number }],
  total: Number,
  status: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
  claim: { type: String, enum: ['none', 'submitted', 'approved', 'rejected'], default: 'none' },
}, { timestamps: true });
export const Bill = mongoose.model('Bill', schema);
