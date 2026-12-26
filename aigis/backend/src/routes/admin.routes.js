import { Router } from 'express';
import * as c from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const r = Router();
r.use(authenticate, authorize('admin'));
r.get('/overview', c.overview);
r.get('/hospitals', c.hospitals);
r.route('/users').get(c.users).post(c.createUser);
r.patch('/users/:id', c.updateUser);
r.get('/audit', c.audit);
export default r;
