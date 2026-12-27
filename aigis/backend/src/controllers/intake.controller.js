import * as intake from '../services/intake.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const admissions = asyncHandler(async (req, res) => res.json(await intake.listAdmissions(req.user.hospital?._id)));
export const admit = asyncHandler(async (req, res) => res.status(201).json(await intake.admitPatient(req.user, req.body)));
export const discharge = asyncHandler(async (req, res) => res.json(await intake.dischargePatient(req.user, req.params.id)));
export const addTreatment = asyncHandler(async (req, res) => res.status(201).json(await intake.addTreatment(req.user, req.params.id, req.body)));
