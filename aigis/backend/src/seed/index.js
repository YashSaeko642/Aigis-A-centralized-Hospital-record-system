import { env } from '../config/env.js';
import { hashPassword } from '../utils/password.js';
import { Hospital, User, Record, Appointment, Surgery, Bill, AccessLog, Shift, ShiftSchedule, Admission } from '../models/index.js';

// A fresh installation receives only the configured administrator and hospital.
// Patient accounts and clinical history are created through the application.
export async function seed({ reset = false } = {}) {
  if (reset) await Promise.all([Hospital, User, Record, Appointment, Surgery, Bill, AccessLog, Shift, ShiftSchedule, Admission].map((m) => m.deleteMany({})));
  if (await User.exists({ email: env.adminEmail })) return false;

  const hospital = await Hospital.create({ name: 'Aigis Hospital', code: 'AIG' });
  await User.create({
    name: 'Aigis Administrator',
    email: env.adminEmail,
    passwordHash: await hashPassword(env.adminPassword),
    roles: ['admin'],
    hospital: hospital._id,
  });
  console.log('Aigis initialized with the configured administrator. No patient or clinical demo records were created.');
  return true;
}

export const seedIfEmpty = () => seed({ reset: false });
