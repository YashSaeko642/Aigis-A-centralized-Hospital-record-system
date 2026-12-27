import { Admission, Appointment, Surgery, Record } from '../models/index.js';
import { todayStr } from '../utils/dates.js';

export async function wardBoard(hospitalId) {
  if (!hospitalId) return { admissions: [], admittedAppointments: [], surgeries: [], latestCareByPatient: {} };
  const admissions = await Admission.find({ hospital: hospitalId, status: 'admitted' }).sort({ admittedAt: 1 })
    .populate('patient', 'name uhid profile.bloodGroup').populate('admittedBy', 'name');
  const patientIds = admissions.map((a) => a.patient?._id).filter(Boolean);
  const [admittedAppointments, surgeries] = await Promise.all([
    Appointment.find({ hospital: hospitalId, patient: { $in: patientIds }, date: { $gte: todayStr() }, status: { $in: ['booked', 'checked-in'] } })
      .sort({ date: 1, slot: 1 }).limit(50).populate('patient', 'name uhid').populate('doctor', 'name'),
    Surgery.find({ hospital: hospitalId, status: { $in: ['scheduled', 'in-progress'] }, scheduledAt: { $gte: new Date(Date.now() - 864e5) } })
      .sort({ scheduledAt: 1 }).limit(10).populate('patient', 'name uhid').populate('surgeon', 'name'),
  ]);
  const latestCareByPatient = {};
  const latestCare = await Promise.all(patientIds.map((patientId) =>
    Record.findOne({ hospital: hospitalId, patient: patientId, type: 'vitals' }).sort({ date: -1 }).populate('author', 'name')));
  latestCare.forEach((entry, index) => { if (entry) latestCareByPatient[String(patientIds[index])] = entry; });
  return { admissions, admittedAppointments, surgeries, latestCareByPatient };
}

export const recordVitals = (nurse, patientId, { bp, pulse, temp, spo2, weight, note, shiftPeriod, medicationStatus, hygieneStatus }) => Record.create({
  patient: patientId, hospital: nurse.hospital?._id, author: nurse._id, authorRole: 'nurse', department: 'Nursing',
  type: 'vitals', title: 'Vitals and care check', vitals: { bp, pulse, temp, spo2, weight }, nursingNotes: note,
  shiftPeriod, medicationStatus, hygieneStatus,
});
