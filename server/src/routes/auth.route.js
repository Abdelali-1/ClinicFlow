import {Router} from 'express';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { loginSchema } from '../validators/auth.validator.js';
import * as ctrl from '../controllers/auth.controller.js';
import {loginLimiter} from '../utils/rateLimiting.js';

const  r = Router();
r.post('/login',loginLimiter, validate(loginSchema), ctrl.login);
r.get('/me',authenticate,ctrl.me);

export default r;
