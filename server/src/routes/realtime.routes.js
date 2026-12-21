import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { authenticate } from '../middleware/auth.js';
import { ticketLimiter } from '../utils/rateLimiting.js';
import { env } from '../config/env.js';

const r = Router();

// a 30-second ticket to open the WebSocket (browsers cannot send headers on a WebSocket)
r.post('/ticket', ticketLimiter, authenticate, (req, res) => {
  if (!env.realtimeTicketSecret) {
    return res.status(503).json({ message: 'Temps réel indisponible.' });
  }
  const ticket = jwt.sign({ sub: req.user.id }, env.realtimeTicketSecret, {
    expiresIn: '30s',
    issuer: 'clinicflow',
    audience: 'realtime',
    algorithm: 'HS256',
  });
  res.json({ ticket });
});

export default r;