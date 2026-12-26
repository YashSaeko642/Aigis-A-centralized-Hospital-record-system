import * as svc from '../services/nurse.service.js';
import { chartFor } from '../services/chart.service.js';
import { logAccess } from '../services/audit.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const ward = asyncHandler(async (req, res) => res.json(await svc.wardBoard(req.user.hospital?._id)));
export const chart = asyncHandler(async (req, res) => {
  const view = await chartFor(req.params.id, 'nurse', req.user);
  await logAccess(req, req.params.id, 'Nursing view');
  res.json(view);
});
export const vitals = asyncHandler(async (req, res) => res.status(201).json(await svc.recordVitals(req.user, req.params.id, req.body)));
