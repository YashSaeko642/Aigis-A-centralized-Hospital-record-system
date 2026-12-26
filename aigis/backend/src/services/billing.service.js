import { Bill, User } from '../models/index.js';

export async function createConsultationBill(appointment, doctor) {
  if (await Bill.exists({ appointment: appointment._id })) return null;
  const patient = await User.findById(appointment.patient);
  return Bill.create({
    patient: appointment.patient, hospital: appointment.hospital, appointment: appointment._id,
    items: [{ desc: `${appointment.department} consultation`, amount: doctor.fee }], total: doctor.fee,
    claim: patient.profile?.insurance?.policyNo ? 'submitted' : 'none',
  });
}
