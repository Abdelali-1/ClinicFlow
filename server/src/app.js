import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth.route.js';
import patientRoute from './routes/patient.route.js';
import appointmentRoute from './routes/appointment.route.js';
import dashbaordRoutes from './routes/dashboard.routes.js';
import publicRoutes from './routes/public.route.js';
import { notFound,errorHandler } from './middleware/error.js';
import { allowed, requiredAllowedOrigin } from './middleware/origin.js';
import realtimeRoutes from './routes/realtime.routes.js';
const app = express();

app.set('trust proxy', 1);
app.set('etag', false);
app.use(helmet());

app.use(requiredAllowedOrigin);

app.use(cors({
    origin: allowed,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'Cache-Control',
        'Pragma',
        'Expires'
    ]
}));

app.use(express.json({ limit: '100kb' }));

// <-- never cache API responses (browser, proxy or CDN)
app.use('/api', (req, res, next) => {
    res.set({
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0, s-maxage=0',
        'Pragma': 'no-cache',
        'Expires': '0',
        'Surrogate-Control': 'no-store',
        'CDN-Cache-Control': 'no-store'
    });
    next();
})

app.get('/api/health',(req,res) => res.json({status : "ok"}));
app.use('/api/auth', authRoutes);

app.use('/api/patients', patientRoute);
app.use('/api/appointments', appointmentRoute);
app.use('/api/dashboard', dashbaordRoutes);
app.use('/api/public',publicRoutes);
app.use('/api/realtime', realtimeRoutes);  

app.use(notFound);
app.use(errorHandler);

export default app;


