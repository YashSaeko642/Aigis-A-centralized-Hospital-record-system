import { Router } from 'express';
import * as c from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiters.js';

const r = Router();
r.post('/signup', authLimiter, c.signup);
r.post('/login', authLimiter, c.login);
r.get('/me', authenticate, c.me);
r.post('/change-password', authenticate, authLimiter, c.changePassword);
export default r;
