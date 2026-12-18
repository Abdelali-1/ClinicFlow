import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {charts, stats} from '../controllers/dashboard.controller.js'

const r = Router();
r.get('/stats',authenticate, stats);
r.get('/charts', authenticate, charts);
export default r;