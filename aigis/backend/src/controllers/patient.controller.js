import * as svc from '../services/patient.service.js';
import { accessLogForPatient } from '../services/audit.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const overview = asyncHandler(async (req, res) => res.json(await svc.overview(req.user._id)));
export const getProfile = (req, res) => res.json({ name: req.user.name, uhid: req.user.uhid, email: req.user.email, profile: req.user.profile, privacy: req.user.privacy });
export const putProfile = asyncHandler(async (req, res) => { await svc.updateProfile(req.user, req.body); res.json({ ok: true }); });
export const putPrivacy = asyncHandler(async (req, res) => { await svc.setSharing(req.user, req.body.shareAcrossHospitals); res.json({ ok: true }); });
export const records = asyncHandler(async (req, res) => res.json(await svc.listRecords(req.user._id)));
export const accessLog = asyncHandler(async (req, res) => res.json(await accessLogForPatient(req.user._id)));
export const bills = asyncHandler(async (req, res) => res.json(await svc.listBills(req.user._id)));
export const appointments = asyncHandler(async (req, res) => res.json(await svc.listAppointments(req.user._id)));
export const book = asyncHandler(async (req, res) => res.status(201).json(await svc.bookAppointment(req.user._id, req.body)));
export const cancel = asyncHandler(async (req, res) => res.json(await svc.cancelAppointment(req.user._id, req.params.id)));
