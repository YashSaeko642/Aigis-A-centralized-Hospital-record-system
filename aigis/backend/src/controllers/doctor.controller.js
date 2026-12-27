import * as svc from '../services/doctor.service.js';
import { patientsInDoctorsCare } from '../services/care.service.js';
import { chartFor } from '../services/chart.service.js';
import { logAccess } from '../services/audit.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const appointments = asyncHandler(async (req, res) => res.json(await svc.upcomingAppointments(req.user._id)));
export const setStatus = asyncHandler(async (req, res) => res.json(await svc.updateAppointmentStatus(req.user, req.params.id, req.body.status)));
export const surgeries = asyncHandler(async (req, res) => res.json(await svc.upcomingSurgeries(req.user._id)));
export const createSurgery = asyncHandler(async (req, res) => res.status(201).json(await svc.scheduleSurgery(req.user, req.body)));
export const patients = asyncHandler(async (req, res) => res.json(await patientsInDoctorsCare(req.user._id)));
export const chart = asyncHandler(async (req, res) => {
  const view = await chartFor(req.params.id, 'doctor', req.user);
  await logAccess(req, req.params.id, 'Clinical chart');
  res.json(view);
});
export const addRecord = asyncHandler(async (req, res) => res.status(201).json(await svc.addRecord(req.user, req.params.id, req.body)));
export const updateClinicalSummary = asyncHandler(async (req, res) =>
  res.json(await svc.updateClinicalSummary(req.user, req.params.id, req.body)));
