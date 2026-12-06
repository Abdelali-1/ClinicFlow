import { publicRequestSchema } from "../validators/public.validator.js";
import * as ctrl from "../controllers/public.controller.js";
import { publicLimiter } from "../utils/rateLimiting.js";
import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { requiredAllowedOrigin } from "../middleware/origin.js";

const r = Router();
r.post('/appointment-requests', publicLimiter, requiredAllowedOrigin, validate(publicRequestSchema), ctrl.createRequest);

export default r;
