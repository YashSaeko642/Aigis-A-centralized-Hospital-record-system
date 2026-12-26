import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { doctorHasCareRelationship, nurseHasPatientOnBoard } from '../services/care.service.js';

// 3) Is this patient yours?  Runs after authorize() on routes that contain :id (a patient id).
export const requireDoctorCare = asyncHandler(async (req, res, next) => {
  if (!(await doctorHasCareRelationship(req.user._id, req.params.id)))
    throw new ApiError(403, 'You have no active care relationship with this patient. In an emergency, use Emergency access.');
  next();
});

export const requireNurseBoard = asyncHandler(async (req, res, next) => {
  if (!(await nurseHasPatientOnBoard(req.user.hospital?._id, req.params.id)))
    throw new ApiError(403, "This patient is not on your hospital's board right now.");
  next();
});
