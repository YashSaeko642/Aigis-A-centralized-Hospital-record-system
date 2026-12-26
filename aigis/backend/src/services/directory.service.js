import { User } from '../models/index.js';
import { escapeRegex } from '../utils/ids.js';
import { idCard } from './chart.service.js';

export const listDoctors = () =>
  User.find({ roles: 'doctor', active: true, department: { $exists: true } })
    .populate('hospital', 'name city').select('name department specialization fee hospital');

export async function searchPatientsForStaff(q) {
  const s = String(q || '').trim();
  if (s.length < 2) return [];
  const re = new RegExp(escapeRegex(s), 'i');
  return (await User.find({ roles: 'patient', $or: [{ name: re }, { uhid: re }] }).limit(8)).map(idCard);
}
