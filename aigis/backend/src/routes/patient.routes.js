import { Router } from 'express';
import * as c from '../controllers/patient.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const r = Router();
r.use(authenticate, authorize('patient'));
r.get('/overview', c.overview);
r.route('/profile').get(c.getProfile).put(c.putProfile);
r.put('/privacy', c.putPrivacy);
r.get('/records', c.records);
r.get('/access-log', c.accessLog);
r.get('/bills', c.bills);
r.route('/appointments').get(c.appointments).post(c.book);
r.patch('/appointments/:id/cancel', c.cancel);
export default r;
