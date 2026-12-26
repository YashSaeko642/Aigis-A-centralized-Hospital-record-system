import { Appointment } from '../models/index.js';
import { todayStr, nowHHMM, isSunday } from '../utils/dates.js';

const ALL_SLOTS = [];
for (let h = 9; h < 17; h++) if (h !== 13) for (const m of ['00', '30']) ALL_SLOTS.push(`${String(h).padStart(2, '0')}:${m}`);

export async function freeSlots(doctorId, date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date)) || date < todayStr() || isSunday(date)) return [];
  const taken = (await Appointment.find({ doctor: doctorId, date, status: { $ne: 'cancelled' } })).map((a) => a.slot);
  return ALL_SLOTS.filter((s) => !taken.includes(s) && (date > todayStr() || s > nowHHMM()));
}
