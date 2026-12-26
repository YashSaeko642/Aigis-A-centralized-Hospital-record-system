import * as svc from '../services/admin.service.js';
import { recentAudit } from '../services/audit.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const overview = asyncHandler(async (req, res) => res.json(await svc.overview()));
export const hospitals = asyncHandler(async (req, res) => res.json(await svc.listHospitals()));
export const users = asyncHandler(async (req, res) => res.json(await svc.listUsers()));
export const createUser = asyncHandler(async (req, res) => { const u = await svc.createStaff(req.body); res.status(201).json({ id: u._id }); });
export const updateUser = asyncHandler(async (req, res) => { await svc.updateUser(req.user, req.params.id, req.body); res.json({ ok: true }); });
export const audit = asyncHandler(async (req, res) => res.json(await recentAudit()));
