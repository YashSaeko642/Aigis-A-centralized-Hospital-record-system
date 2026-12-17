import jwt from 'jsonwebtoken';
import { User } from './models.js';

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
export const sign = (u) => jwt.sign({ id: u._id }, SECRET, { expiresIn: '12h' });

export const publicUser = (u) => ({
  id: u._id, name: u.name, email: u.email, roles: u.roles, uhid: u.uhid,
  department: u.department, specialization: u.specialization,
  hospital: u.hospital?.name ? { id: u.hospital._id, name: u.hospital.name } : null,
});

// Verifies the token and the role the person is currently acting as (X-Role header).
export async function auth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const { id } = jwt.verify(token, SECRET);
    const user = await User.findById(id).populate('hospital');
    if (!user || !user.active) return res.status(401).json({ error: 'Please sign in again.' });
    const role = req.headers['x-role'] || user.roles[0];
    if (!user.roles.includes(role)) return res.status(403).json({ error: 'This account does not have that role.' });
    req.user = user; req.role = role; next();
  } catch { res.status(401).json({ error: 'Please sign in again.' }); }
}

export const as = (...roles) => (req, res, next) =>
  roles.includes(req.role) ? next() : res.status(403).json({ error: `This area is only open to: ${roles.join(', ')}.` });
