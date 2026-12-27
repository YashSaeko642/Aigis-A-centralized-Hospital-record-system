import { Admission, Appointment, User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { toList } from '../utils/validators.js';

const populatedAdmissions = (query) => query.sort({ admittedAt: -1 })
  .populate('patient', 'name uhid profile.bloodGroup')
  .populate('admittedBy', 'name')
  .populate('dischargedBy', 'name');

export const listAdmissions = (hospitalId) => populatedAdmissions(Admission.find({ hospital: hospitalId }));

export async function admitPatient(actor, body) {
  if (!actor.hospital?._id) throw new ApiError(400, 'Assign this staff account to a hospital before admitting patients.');
  const patient = await User.findOne({ _id: body.patientId, roles: 'patient', active: true });
  if (!patient) throw new ApiError(404, 'Patient not found.');
  if (await Admission.exists({ patient: patient._id, status: 'admitted' }))
    throw new ApiError(409, 'This patient already has an active admission.');
  const treatments = toList(body.treatments).map((title) => ({ title, addedBy: actor._id }));
  return Admission.create({
    patient: patient._id, hospital: actor.hospital._id, admittedAt: body.admittedAt || new Date(),
    ward: body.ward?.trim(), bed: body.bed?.trim(), diagnosis: body.diagnosis?.trim(),
    treatments, admittedBy: actor._id,
  });
}

export async function dischargePatient(actor, admissionId) {
  const admission = await Admission.findOne({ _id: admissionId, hospital: actor.hospital?._id, status: 'admitted' });
  if (!admission) throw new ApiError(404, 'Active admission not found.');
  admission.status = 'discharged';
  admission.dischargedAt = new Date();
  admission.dischargedBy = actor._id;
  await admission.save();
  return admission;
}

export async function addTreatment(actor, admissionId, body) {
  if (!body.title?.trim()) throw new ApiError(400, 'Enter a treatment or procedure.');
  const admission = await Admission.findOne({ _id: admissionId, hospital: actor.hospital?._id, status: 'admitted' });
  if (!admission) throw new ApiError(404, 'Active admission not found.');
  admission.treatments.push({
    title: body.title.trim(), scheduledAt: body.scheduledAt || undefined,
    note: body.note?.trim(), addedBy: actor._id,
  });
  await admission.save();
  return admission;
}

export const upcomingAppointmentsForAdmission = (admission) => Appointment.find({
  patient: admission.patient, hospital: admission.hospital, date: { $gte: new Date().toLocaleDateString('sv') },
  status: { $in: ['booked', 'checked-in'] },
}).sort({ date: 1, slot: 1 }).populate('doctor', 'name department');
