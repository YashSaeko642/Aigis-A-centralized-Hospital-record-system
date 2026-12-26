import { searchPatients } from '../services/er.service.js';
import { chartFor } from '../services/chart.service.js';
import { logAccess } from '../services/audit.service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const search = asyncHandler(async (req, res) => res.json(await searchPatients(req.body.query)));

// Break-glass: always allowed for emergency staff, but a reason is mandatory, logged, and shown to the patient.
export const access = asyncHandler(async (req, res) => {
  const reason = String(req.body.reason || '').trim();
  if (reason.length < 10) throw new ApiError(400, 'Describe the emergency (at least 10 characters). This is shown to the patient.');
  const view = await chartFor(req.body.patientId, 'er', req.user);
  if (!view) throw new ApiError(404, 'Patient not found.');
  await logAccess(req, req.body.patientId, 'Complete history (emergency access)', { reason, emergency: true });
  res.json(view);
});
