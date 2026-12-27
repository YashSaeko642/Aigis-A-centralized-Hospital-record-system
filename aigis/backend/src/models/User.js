import mongoose from 'mongoose';
import { ROLES } from '../constants/roles.js';
import { comparePassword } from '../utils/password.js';

const { Schema } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },   // never returned by default
  passwordChangedAt: Date,                                          // tokens issued before this are rejected
  roles: { type: [{ type: String, enum: ROLES }], default: ['patient'] },
  department: String,
  specialization: String,
  fee: { type: Number, default: 500 },
  hospital: { type: Schema.Types.ObjectId, ref: 'Hospital' },
  uhid: { type: String, unique: true, sparse: true },               // Aigis-wide patient ID
  profile: {
    dob: Date, gender: String, bloodGroup: String, phone: String, address: String,
    allergies: [String], conditions: [String], medications: [String],
    clinicalSummary: {
      allergies: [String], conditions: [String], medications: [String],
      updatedAt: Date, updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      hospital: { type: Schema.Types.ObjectId, ref: 'Hospital' },
    },
    clinicalSummaryHistory: [{
      allergies: [String], conditions: [String], medications: [String],
      updatedAt: { type: Date, default: Date.now },
      author: { type: Schema.Types.ObjectId, ref: 'User' },
      hospital: { type: Schema.Types.ObjectId, ref: 'Hospital' },
    }],
    emergencyContact: { name: String, phone: String, relation: String },
    insurance: { provider: String, policyNo: String, validTill: String, coverage: Number },
  },
  privacy: { shareAcrossHospitals: { type: Boolean, default: true } },
  active: { type: Boolean, default: true },
}, { timestamps: true });

userSchema.methods.checkPassword = function (plain) { return comparePassword(plain, this.passwordHash); };

export const User = mongoose.model('User', userSchema);
