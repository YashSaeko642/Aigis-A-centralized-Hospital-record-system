import { Shift } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';

export async function clock(user, role, action) {
  const open = await Shift.findOne({ user: user._id, clockOut: null });
  if (action === 'in') {
    if (open) throw new ApiError(409, 'You are already clocked in.');
    await Shift.create({ user: user._id, hospital: user.hospital?._id, role, clockIn: new Date() });
  } else if (action === 'out') {
    if (!open) throw new ApiError(409, 'You are not clocked in.');
    open.clockOut = new Date(); await open.save();
  } else throw new ApiError(400, 'Action must be "in" or "out".');
}

export async function currentShift(userId) {
  const recent = await Shift.find({ user: userId }).sort({ clockIn: -1 }).limit(5);
  return { open: recent.find((s) => !s.clockOut) || null, recent };
}
