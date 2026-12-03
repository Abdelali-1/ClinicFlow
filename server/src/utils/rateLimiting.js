import {rateLimit} from "express-rate-limit"

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message :{
        message: "Trop de tantatives, Réssayez plus tard"
    },
    standardHeaders:true,
    legacyHeaders: true
})

export default loginLimiter;