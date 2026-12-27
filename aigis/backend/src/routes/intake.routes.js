import { Router } from 'express';
import * as c from '../controllers/intake.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const r = Router();
r.use(authenticate, authorize('admin', 'reception'));
r.get('/admissions', c.admissions);
r.post('/admissions', c.admit);
r.post('/admissions/:id/treatments', c.addTreatment);
r.patch('/admissions/:id/discharge', c.discharge);
export default r;
