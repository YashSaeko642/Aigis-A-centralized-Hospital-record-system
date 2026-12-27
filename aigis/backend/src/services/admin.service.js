import { User, Hospital, Appointment, Shift, AccessLog } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { todayStr } from '../utils/dates.js';
import { hashPassword } from '../utils/password.js';
import { generateUhid } from '../utils/ids.js';
import { ASSIGNABLE_ROLES } from '../constants/roles.js';
import { isEmail, requireFields, validatePassword } from '../utils/validators.js';

export async function overview() {
  const [patients, staff, appointmentsToday, onShift, emergencyAccess7d] = await Promise.all([
    User.countDocuments({ roles: 'patient' }),
    User.countDocuments({ roles: { $in: ['doctor', 'nurse', 'finance', 'er', 'reception'] } }),
    Appointment.countDocuments({ date: todayStr(), status: { $ne: 'cancelled' } }),
    Shift.countDocuments({ clockOut: null }),
    AccessLog.countDocuments({ emergency: true, createdAt: { $gte: new Date(Date.now() - 7 * 864e5) } }),
  ]);
  return { patients, staff, appointmentsToday, onShift, emergencyAccess7d };
}

export const listHospitals = () => Hospital.find();
export const listUsers = () => User.find().sort({ createdAt: -1 }).limit(200).populate('hospital', 'name').select('-profile');

export async function createStaff(b) {
  requireFields(b, ['name', 'email', 'password']);
  if (!isEmail(b.email)) throw new ApiError(400, 'Enter a valid email address.');
  validatePassword(b.password);
  const roles = (b.roles || []).filter((r) => ASSIGNABLE_ROLES.includes(r));
  if (!roles.length) throw new ApiError(400, 'Choose at least one staff role.');
  if (await User.exists({ email: b.email.toLowerCase() })) throw new ApiError(409, 'Email already in use.');
  return User.create({
    name: b.name.trim(), email: b.email, passwordHash: await hashPassword(b.password), roles,
    department: b.department, specialization: b.specialization, hospital: b.hospital || undefined, fee: b.fee || 500,
  });
}

export async function updateUser(actor, id, b) {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found.');
  if (String(user._id) === String(actor._id) && b.active === false) throw new ApiError(400, 'You cannot disable your own account.');
  if (b.roles) {
    const valid = b.roles.filter((r) => [...ASSIGNABLE_ROLES, 'patient'].includes(r));
    if (!valid.length) throw new ApiError(400, 'At least one valid role is required.');
    user.roles = valid;
  }
  ['department', 'specialization', 'hospital'].forEach((k) => { if (k in b) user[k] = b[k] || undefined; });
  if ('active' in b) user.active = !!b.active;
  if (user.roles.includes('patient') && !user.uhid) user.uhid = generateUhid();
  await user.save();
}
