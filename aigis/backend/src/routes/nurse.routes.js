import { Router } from 'express';
import * as c from '../controllers/nurse.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { requireNurseBoard } from '../middleware/careAccess.js';

const r = Router();
r.use(authenticate, authorize('nurse'));
r.get('/ward', c.ward);
r.get('/patients/:id', requireNurseBoard, c.chart);
r.post('/patients/:id/vitals', requireNurseBoard, c.vitals);
export default r;
