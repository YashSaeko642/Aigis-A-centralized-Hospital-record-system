import mongoose from 'mongoose';
const schema = new mongoose.Schema({ name: { type: String, required: true }, city: String, code: String });
export const Hospital = mongoose.model('Hospital', schema);
