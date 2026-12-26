import * as shifts from '../services/shift.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const clock = asyncHandler(async (req, res) => { await shifts.clock(req.user, req.role, req.body.action); res.json({ ok: true }); });
export const shift = asyncHandler(async (req, res) => res.json(await shifts.currentShift(req.user._id)));
