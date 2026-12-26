import { ApiError } from '../utils/ApiError.js';

export const notFound = (req, res) => res.status(404).json({ error: 'Not found.' });

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) return res.status(err.status).json({ error: err.message });
  if (err.name === 'ValidationError') return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(' ') });
  if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid identifier in request.' });
  if (err.code === 11000) return res.status(409).json({ error: 'That value is already in use.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Malformed JSON body.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on our side.' });
}
