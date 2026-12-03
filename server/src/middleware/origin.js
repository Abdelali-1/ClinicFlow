import {env} from '../config/env.js';
import { AppError } from '../utils/AppErrors.js';

export const allowed = [env.landingUrl, env.clientUrl];

export const requiredAllowedOrigin = (req,res,next) => {
    const origin = req.get('origin');
    
    if(origin && ! allowed.includes(origin)) 
    {
        return next(new AppError(403, "Origine non autorisée"));
    }
    
    next();
};