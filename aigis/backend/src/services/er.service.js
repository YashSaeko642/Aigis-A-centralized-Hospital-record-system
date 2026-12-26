import { User } from '../models/index.js';
import { escapeRegex } from '../utils/ids.js';
import { idCard } from './chart.service.js';

export async function searchPatients(query) {
  const q = String(query || '').trim();
  if (q.length < 3) return [];
  const re = new RegExp(escapeRegex(q), 'i');
  return (await User.find({ roles: 'patient', $or: [{ name: re }, { uhid: re }, { 'profile.phone': re }] }).limit(8)).map(idCard);
}
