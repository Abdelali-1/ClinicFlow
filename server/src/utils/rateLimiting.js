import {rateLimit} from "express-rate-limit"

const  base  = {
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test',
};

export const publicLimiter = rateLimit({
  ...base,
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: { message: 'Trop de demandes. Réessayez plus tard.' },
});

const loginLimiter = rateLimit({
    ...base,
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message :{
        message: "Trop de tantatives, Réssayez plus tard"
    }
});

export default loginLimiter;