import { User } from '../models/index.js';
import { verifyToken } from '../utils/jwt.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// 1) Who are you?  Verifies the JWT, the account, and the role you are acting as (X-Role header).
export const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new ApiError(401, 'Please sign in.');

  let payload;
  try { payload = verifyToken(token); } catch { throw new ApiError(401, 'Your session has expired. Please sign in again.'); }

  const user = await User.findById(payload.id).populate('hospital');
  if (!user || !user.active) throw new ApiError(401, 'This account is not active.');
  if (user.passwordChangedAt && payload.iat * 1000 < user.passwordChangedAt.getTime())
    throw new ApiError(401, 'Your password was changed. Please sign in again.');

  const role = req.headers['x-role'] || user.roles[0];
  if (!user.roles.includes(role)) throw new ApiError(403, 'This account does not hold that role.');

  req.user = user; req.role = role;
  next();
});

// 2) What may you do?  Restricts a route to the given roles.
export const authorize = (...allowed) => (req, res, next) =>
  allowed.includes(req.role)
    ? next()
    : next(new ApiError(403, `This area is only open to: ${allowed.join(', ')}.`));
