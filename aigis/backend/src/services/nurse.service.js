import { Appointment, Surgery, Record } from '../models/index.js';
import { todayStr } from '../utils/dates.js';

export async function wardBoard(hospitalId) {
  const [appts, surgeries] = await Promise.all([
    Appointment.find({ hospital: hospitalId, date: todayStr(), status: { $in: ['booked', 'checked-in'] } }).sort({ slot: 1 })
      .populate('patient', 'name uhid').populate('doctor', 'name'),
    Surgery.find({ hospital: hospitalId, status: { $in: ['scheduled', 'in-progress'] }, scheduledAt: { $gte: new Date(Date.now() - 864e5) } })
      .sort({ scheduledAt: 1 }).limit(10).populate('patient', 'name uhid').populate('surgeon', 'name'),
  ]);
  return { appts, surgeries };
}

export const recordVitals = (nurse, patientId, { bp, pulse, temp, spo2, weight, note }) => Record.create({
  patient: patientId, hospital: nurse.hospital?._id, author: nurse._id, authorRole: 'nurse', department: 'Nursing',
  type: 'vitals', title: 'Vitals check', vitals: { bp, pulse, temp, spo2, weight }, nursingNotes: note,
});
