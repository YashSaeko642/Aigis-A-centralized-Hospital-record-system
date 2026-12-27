import { Router } from 'express';
import * as c from '../controllers/doctor.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { requireDoctorCare } from '../middleware/careAccess.js';

const r = Router();
r.use(authenticate, authorize('doctor'));
r.get('/appointments', c.appointments);
r.patch('/appointments/:id', c.setStatus);
r.route('/surgeries').get(c.surgeries).post(c.createSurgery);
r.get('/patients', c.patients);
r.get('/patients/:id', requireDoctorCare, c.chart);
r.patch('/patients/:id/clinical-summary', requireDoctorCare, c.updateClinicalSummary);
r.post('/patients/:id/records', requireDoctorCare, c.addRecord);
export default r;
