import { Appointment, Surgery, Record, User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { todayStr, startOfToday } from '../utils/dates.js';
import { createConsultationBill } from './billing.service.js';

export const upcomingAppointments = (doctorId) =>
  Appointment.find({ doctor: doctorId, date: { $gte: todayStr() }, status: { $ne: 'cancelled' } })
    .sort({ date: 1, slot: 1 }).populate('patient', 'name uhid profile.dob profile.gender');

export async function updateAppointmentStatus(doctor, id, status) {
  if (!['checked-in', 'completed', 'cancelled'].includes(status)) throw new ApiError(400, 'Invalid status.');
  const a = await Appointment.findOne({ _id: id, doctor: doctor._id });
  if (!a) throw new ApiError(404, 'Appointment not found.');
  a.status = status; await a.save();
  if (status === 'completed') await createConsultationBill(a, doctor); // billing is automatic
  return a;
}

export const upcomingSurgeries = (doctorId) =>
  Surgery.find({ surgeon: doctorId, scheduledAt: { $gte: startOfToday() }, status: { $ne: 'cancelled' } })
    .sort({ scheduledAt: 1 }).populate('patient', 'name uhid');

export async function scheduleSurgery(doctor, { patientId, procedure, room, scheduledAt, durationMins }) {
  if (!patientId || !procedure || !scheduledAt) throw new ApiError(400, 'Patient, procedure and time are required.');
  const patient = await User.findById(patientId);
  if (!patient || !patient.roles.includes('patient')) throw new ApiError(404, 'Patient not found.');
  return Surgery.create({ patient: patientId, surgeon: doctor._id, hospital: doctor.hospital?._id, procedure, room, scheduledAt, durationMins });
}

export const addRecord = (doctor, patientId, b) => Record.create({
  patient: patientId, hospital: doctor.hospital?._id, author: doctor._id, authorRole: 'doctor', department: doctor.department,
  type: b.type || 'consultation', title: b.title, diagnosis: b.diagnosis, notes: b.notes, privateNotes: b.privateNotes,
  prescriptions: (b.prescriptions || []).filter((p) => p.drug), confidential: !!b.confidential,
});
