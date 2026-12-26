import * as auth from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const signup = asyncHandler(async (req, res) => res.status(201).json(await auth.registerPatient(req.body)));
export const login = asyncHandler(async (req, res) => res.json(await auth.login(req.body.email, req.body.password)));
export const me = (req, res) => res.json({ user: auth.publicUser(req.user) });
export const changePassword = asyncHandler(async (req, res) =>
  res.json(await auth.changePassword(req.user._id, req.body.currentPassword, req.body.newPassword)));
