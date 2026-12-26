import * as svc from '../services/finance.service.js';
import { chartFor } from '../services/chart.service.js';
import { logAccess } from '../services/audit.service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const overview = asyncHandler(async (req, res) => res.json(await svc.overview(req.user.hospital?._id)));
export const bills = asyncHandler(async (req, res) => res.json(await svc.listBills(req.user.hospital?._id)));
export const updateBill = asyncHandler(async (req, res) => res.json(await svc.updateBill(req.user.hospital?._id, req.params.id, req.body)));
export const chart = asyncHandler(async (req, res) => {
  const view = await chartFor(req.params.id, 'finance', req.user);
  if (!view) throw new ApiError(404, 'Patient not found.');
  await logAccess(req, req.params.id, 'Billing & insurance');
  res.json(view);
});
