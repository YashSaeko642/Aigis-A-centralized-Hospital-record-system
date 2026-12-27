import { User } from '../models/index.js';
import { hashPassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { ApiError } from '../utils/ApiError.js';
import { generateUhid } from '../utils/ids.js';
import { isEmail, requireFields, validatePassword } from '../utils/validators.js';

export const publicUser = (u) => ({
  id: u._id, name: u.name, email: u.email, roles: u.roles, uhid: u.uhid,
  department: u.department, specialization: u.specialization,
  hospital: u.hospital?.name ? { id: u.hospital._id, name: u.hospital.name } : null,
});

export async function registerPatient(body) {
  requireFields(body, ['name', 'email', 'password', 'dob', 'address']);
  if (!isEmail(body.email)) throw new ApiError(400, 'Enter a valid email address.');
  validatePassword(body.password);
  if (await User.exists({ email: body.email.toLowerCase() })) throw new ApiError(409, 'An account with this email already exists.');

  const user = await User.create({
    name: body.name.trim(), email: body.email, passwordHash: await hashPassword(body.password),
    roles: ['patient'], uhid: generateUhid(),
    profile: {
      dob: body.dob || undefined, gender: body.gender, phone: body.phone,
      address: body.address, bloodGroup: body.bloodGroup,
      emergencyContact: {
        name: body.emergencyContact?.name,
        phone: body.emergencyContact?.phone,
        relation: body.emergencyContact?.relation,
      },
    },
  });
  return { token: signToken(user), user: publicUser(user) };
}

export async function login(email, password) {
  const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+passwordHash').populate('hospital');
  // Same message for unknown email and wrong password, so accounts cannot be enumerated.
  if (!user || !user.active || !(await user.checkPassword(password))) throw new ApiError(401, 'Email or password is incorrect.');
  return { token: signToken(user), user: publicUser(user) };
}

export async function changePassword(userId, current, next) {
  validatePassword(next);
  const user = await User.findById(userId).select('+passwordHash').populate('hospital');
  if (!(await user.checkPassword(current))) throw new ApiError(400, 'Current password is incorrect.');
  user.passwordHash = await hashPassword(next);
  user.passwordChangedAt = new Date(Date.now() - 1000); // invalidates every older token
  await user.save();
  return { token: signToken(user), user: publicUser(user) };
}
