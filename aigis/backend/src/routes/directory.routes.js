import { Router } from 'express';
import * as c from '../controllers/directory.controller.js';
import { authenticate } from '../middleware/auth.js';

const r = Router();
r.use(authenticate);
r.get('/doctors', c.doctors);
r.get('/slots', c.slots);
export default r;
