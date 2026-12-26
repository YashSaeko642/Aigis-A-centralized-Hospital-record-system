import { Router } from 'express';
import * as c from '../controllers/finance.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const r = Router();
r.use(authenticate, authorize('finance'));
r.get('/overview', c.overview);
r.get('/bills', c.bills);
r.patch('/bills/:id', c.updateBill);
r.get('/patients/:id', c.chart);
export default r;
