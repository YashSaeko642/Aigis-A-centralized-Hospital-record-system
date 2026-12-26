import mongoose from 'mongoose';
const { Schema } = mongoose;

const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  hospital: { type: Schema.Types.ObjectId, ref: 'Hospital' },
  role: String,
  clockIn: { type: Date, required: true },
  clockOut: Date,
});
export const Shift = mongoose.model('Shift', schema);
