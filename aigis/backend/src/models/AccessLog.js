import mongoose from 'mongoose';
const { Schema } = mongoose;

const schema = new Schema({
  actor: { type: Schema.Types.ObjectId, ref: 'User' },
  actorName: String,
  actorRole: String,
  hospital: { type: Schema.Types.ObjectId, ref: 'Hospital' },
  patient: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  scope: String,
  reason: String,
  emergency: { type: Boolean, default: false },
}, { timestamps: true });
export const AccessLog = mongoose.model('AccessLog', schema);
