import { ApiError } from './ApiError.js';

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || ''));

export function requireFields(body, fields) {
  const missing = fields.filter((f) => body[f] === undefined || body[f] === null || String(body[f]).trim() === '');
  if (missing.length) throw new ApiError(400, `Missing required field${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}.`);
}

export function validatePassword(pw) {
  if (typeof pw !== 'string' || pw.length < 8) throw new ApiError(400, 'Password must be at least 8 characters.');
  if (pw.length > 72) throw new ApiError(400, 'Password must be 72 characters or fewer.');
}

export const toList = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).map((s) => String(s).trim()).filter(Boolean);
