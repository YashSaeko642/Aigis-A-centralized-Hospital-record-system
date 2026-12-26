import { Appointment, Record, Bill, AccessLog, User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { todayStr } from '../utils/dates.js';
import { toList } from '../utils/validators.js';
import { freeSlots } from './slot.service.js';

export async function overview(userId) {
  const [upcoming, records, unpaid, access] = await Promise.all([
    Appointment.find({ patient: userId, date: { $gte: todayStr() }, status: { $in: ['booked', 'checked-in'] } })
      .sort({ date: 1, slot: 1 }).populate('doctor', 'name').populate('hospital', 'name'),
    Record.countDocuments({ patient: userId }),
    Bill.find({ patient: userId, status: 'unpaid' }),
    AccessLog.countDocuments({ patient: userId }),
  ]);
  return { upcoming, records, outstanding: unpaid.reduce((s, b) => s + b.total, 0), access };
}

export async function updateProfile(user, b) {
  const p = user.profile;
  Object.assign(p, {
    dob: b.dob || p.dob, gender: b.gender, bloodGroup: b.bloodGroup, phone: b.phone, address: b.address,
    allergies: toList(b.allergies), conditions: toList(b.conditions), medications: toList(b.medications),
    emergencyContact: b.emergencyContact, insurance: b.insurance,
  });
  if (b.name && b.name.trim()) user.name = b.name.trim();
  await user.save();
}

export async function setSharing(user, value) {
  user.privacy.shareAcrossHospitals = !!value;
  await user.save();
}

// privateNotes is excluded: patients never see a doctor's private notes.
export const listRecords = (userId) =>
  Record.find({ patient: userId }).sort({ date: -1 }).populate('hospital', 'name').populate('author', 'name').select('-privateNotes');

export const listBills = (userId) => Bill.find({ patient: userId }).sort({ createdAt: -1 }).populate('hospital', 'name');

export const listAppointments = (userId) =>
  Appointment.find({ patient: userId }).sort({ date: -1, slot: -1 }).populate('doctor', 'name').populate('hospital', 'name');

export async function bookAppointment(userId, { doctorId, date, slot, reason }) {
  const doctor = await User.findById(doctorId);
  if (!doctor || !doctor.roles.includes('doctor') || !doctor.active) throw new ApiError(404, 'Doctor not found.');
  if (!(await freeSlots(doctor._id, date)).includes(slot)) throw new ApiError(409, 'That slot was just taken. Pick another time.');
  return Appointment.create({ patient: userId, doctor: doctor._id, hospital: doctor.hospital, department: doctor.department, date, slot, reason });
}

export async function cancelAppointment(userId, id) {
  const a = await Appointment.findOne({ _id: id, patient: userId });
  if (!a) throw new ApiError(404, 'Appointment not found.');
  if (a.status === 'completed') throw new ApiError(400, 'A completed visit cannot be cancelled.');
  a.status = 'cancelled'; await a.save();
  return a;
}
