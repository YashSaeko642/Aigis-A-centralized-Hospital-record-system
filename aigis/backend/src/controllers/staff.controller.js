import * as shifts from '../services/shift.service.js';
import * as schedule from '../services/shiftSchedule.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const clock = asyncHandler(async (req, res) => { await shifts.clock(req.user, req.role, req.body.action); res.json({ ok: true }); });
export const shift = asyncHandler(async (req, res) => res.json(await shifts.currentShift(req.user._id)));
export const schedules = asyncHandler(async (req, res) => res.json(await schedule.listMySchedules(req.user._id)));
export const saveSchedule = asyncHandler(async (req, res) => res.status(201).json(await schedule.saveSchedule(req.user, req.role, req.body)));
export const cancelSchedule = asyncHandler(async (req, res) => res.json(await schedule.cancelSchedule(req.user._id, req.params.id)));
