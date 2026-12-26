import { Router } from 'express';
import * as c from '../controllers/er.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const r = Router();
r.use(authenticate, authorize('er'));
r.post('/search', c.search);
r.post('/access', c.access);
export default r;
