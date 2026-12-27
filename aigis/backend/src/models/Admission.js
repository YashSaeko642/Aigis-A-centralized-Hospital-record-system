import mongoose from 'mongoose';
const { Schema } = mongoose;

const treatmentSchema = new Schema({
  title: { type: String, required: true, trim: true },
  scheduledAt: Date,
  note: String,
  status: { type: String, enum: ['planned', 'in-progress', 'completed', 'cancelled'], default: 'planned' },
  addedBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const admissionSchema = new Schema({
  patient: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  hospital: { type: Schema.Types.ObjectId, ref: 'Hospital', required: true, index: true },
  admittedAt: { type: Date, default: Date.now },
  dischargedAt: Date,
  status: { type: String, enum: ['admitted', 'discharged'], default: 'admitted', index: true },
  ward: String,
  bed: String,
  diagnosis: String,
  treatments: [treatmentSchema],
  admittedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  dischargedBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

admissionSchema.index({ patient: 1, status: 1 });
admissionSchema.index({ patient: 1 }, { unique: true, partialFilterExpression: { status: 'admitted' } });
export const Admission = mongoose.model('Admission', admissionSchema);
