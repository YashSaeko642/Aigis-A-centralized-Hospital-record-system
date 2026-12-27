import { Router } from 'express';
import * as staff from '../controllers/staff.controller.js';
import * as dir from '../controllers/directory.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { STAFF_ROLES } from '../constants/roles.js';

const r = Router();
r.use(authenticate);
r.post('/clock', authorize(...STAFF_ROLES), staff.clock);
r.get('/shift', authorize(...STAFF_ROLES), staff.shift);
r.route('/schedule').get(authorize(...STAFF_ROLES), staff.schedules).post(authorize(...STAFF_ROLES), staff.saveSchedule);
r.delete('/schedule/:id', authorize(...STAFF_ROLES), staff.cancelSchedule);
r.get('/patients/search', authorize('doctor', 'nurse', 'finance', 'reception'), dir.patientSearch);
export default r;
