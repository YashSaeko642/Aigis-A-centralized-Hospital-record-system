import * as dir from '../services/directory.service.js';
import { freeSlots } from '../services/slot.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const doctors = asyncHandler(async (req, res) => res.json(await dir.listDoctors()));
export const slots = asyncHandler(async (req, res) => res.json(await freeSlots(req.query.doctor, req.query.date)));
export const patientSearch = asyncHandler(async (req, res) => res.json(await dir.searchPatientsForStaff(req.query.q, req.role)));
