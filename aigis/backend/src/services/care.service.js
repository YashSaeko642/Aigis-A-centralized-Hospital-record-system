import { Admission, Appointment, Surgery, Record, User } from '../models/index.js';
import { idCard } from './chart.service.js';

export async function doctorHasCareRelationship(doctorId, patientId) {
  return Boolean(
    (await Appointment.exists({ doctor: doctorId, patient: patientId, status: { $ne: 'cancelled' } }))
    || (await Surgery.exists({ surgeon: doctorId, patient: patientId }))
    || (await Record.exists({ author: doctorId, patient: patientId })));
}

export async function nurseHasPatientOnBoard(hospitalId, patientId) {
  if (!hospitalId) return false;
  return Boolean(
    (await Admission.exists({ hospital: hospitalId, patient: patientId, status: 'admitted' }))
    ||
    (await Appointment.exists({ hospital: hospitalId, patient: patientId, status: { $in: ['booked', 'checked-in'] } }))
    || (await Surgery.exists({ hospital: hospitalId, patient: patientId, status: { $in: ['scheduled', 'in-progress'] } })));
}

export async function patientsInDoctorsCare(doctorId) {
  const ids = new Set([
    ...(await Appointment.find({ doctor: doctorId }).distinct('patient')),
    ...(await Surgery.find({ surgeon: doctorId }).distinct('patient')),
    ...(await Record.find({ author: doctorId }).distinct('patient')),
  ].map(String));
  return (await User.find({ _id: { $in: [...ids] } })).map(idCard);
}
