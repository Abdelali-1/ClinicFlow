import rateLimit from 'express-rate-limit';

// On Cloudflare Workers Express has no client IP. Cloudflare puts it in a header that clients
// cannot forge. Everywhere else (Render, your computer) req.ip is used, as before.
const onWorkers = typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers';

const base = {
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test', // Jest sends many requests
  ...(onWorkers && {
    keyGenerator: (req) => req.headers['cf-connecting-ip'] || 'unknown',
    validate: { ip: false },
  }),
};

// public form: limit per hour per IP
export const publicLimiter = rateLimit({
  ...base,
  windowMs: 60 * 60 * 1000,
  limit: Number(process.env.PUBLIC_RATE_LIMIT) || 5,
  message: { message: 'Trop de demandes. Réessayez plus tard.' },
});

// brute-force protection on login
export const loginLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.LOGIN_RATE_LIMIT) || 10,
  message: { message: 'Trop de tentatives. Réessayez dans 15 minutes.' },
});

// realtime tickets
export const ticketLimiter = rateLimit({
  ...base,
  windowMs: 60 * 1000,
  limit: 30,
  message: { message: 'Trop de demandes. Réessayez dans une minute.' },
});