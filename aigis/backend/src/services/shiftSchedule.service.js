import { ShiftSchedule } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';

const validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''));
const validTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(value || ''));

export const listMySchedules = (userId) => ShiftSchedule.find({ user: userId })
  .sort({ date: 1, startTime: 1 }).limit(60);

export async function saveSchedule(user, role, body) {
  if (!validDate(body.date) || !validTime(body.startTime) || !validTime(body.endTime))
    throw new ApiError(400, 'Enter a valid work date, start time, and end time.');
  if (!['morning', 'afternoon', 'evening'].includes(body.period))
    throw new ApiError(400, 'Choose a morning, afternoon, or evening shift.');
  if (body.startTime === body.endTime) throw new ApiError(400, 'Start and end times must be different.');
  const start = body.startTime.split(':').map(Number).reduce((h, n, i) => h + n * (i ? 1 : 60), 0);
  const end = body.endTime.split(':').map(Number).reduce((h, n, i) => h + n * (i ? 1 : 60), 0);
  if (start > end && body.period !== 'evening') throw new ApiError(400, 'Only an evening shift can continue past midnight.');

  return ShiftSchedule.findOneAndUpdate(
    { user: user._id, date: body.date },
    { $set: {
      hospital: user.hospital?._id, role, period: body.period,
      startTime: body.startTime, endTime: body.endTime, note: body.note?.trim(), status: 'scheduled',
    } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
}

export async function cancelSchedule(userId, scheduleId) {
  const schedule = await ShiftSchedule.findOneAndUpdate(
    { _id: scheduleId, user: userId, status: 'scheduled' }, { $set: { status: 'cancelled' } }, { new: true },
  );
  if (!schedule) throw new ApiError(404, 'Scheduled shift not found.');
  return schedule;
}
