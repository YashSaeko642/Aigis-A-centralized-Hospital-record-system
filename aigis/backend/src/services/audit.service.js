import { AccessLog } from '../models/index.js';

// Every time staff look at a patient's data, it is recorded here and shown to the patient.
export const logAccess = (req, patientId, scope, extra = {}) => AccessLog.create({
  actor: req.user._id, actorName: req.user.name, actorRole: req.role,
  hospital: req.user.hospital?._id, patient: patientId, scope, ...extra,
});

export const accessLogForPatient = (patientId) =>
  AccessLog.find({ patient: patientId }).sort({ createdAt: -1 }).limit(50).populate('hospital', 'name');

export const recentAudit = () =>
  AccessLog.find().sort({ createdAt: -1 }).limit(100).populate('patient', 'name uhid').populate('hospital', 'name');
