import { Bill } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';

export async function overview(hospitalId) {
  const bills = await Bill.find({ hospital: hospitalId }).populate('patient', 'name uhid').sort({ createdAt: -1 });
  const sum = (f) => bills.filter(f).reduce((s, b) => s + b.total, 0);
  return {
    billed: sum(() => true), collected: sum((b) => b.status === 'paid'), outstanding: sum((b) => b.status === 'unpaid'),
    pendingClaims: bills.filter((b) => b.claim === 'submitted').length, recent: bills.slice(0, 6),
  };
}

export const listBills = (hospitalId) => Bill.find({ hospital: hospitalId }).populate('patient', 'name uhid').sort({ createdAt: -1 });

export async function updateBill(hospitalId, id, { status, claim }) {
  const bill = await Bill.findOne({ _id: id, hospital: hospitalId });
  if (!bill) throw new ApiError(404, 'Bill not found.');
  if (status) { if (!['unpaid', 'paid'].includes(status)) throw new ApiError(400, 'Invalid payment status.'); bill.status = status; }
  if (claim) { if (!['none', 'submitted', 'approved', 'rejected'].includes(claim)) throw new ApiError(400, 'Invalid claim status.'); bill.claim = claim; }
  await bill.save();
  return bill;
}
