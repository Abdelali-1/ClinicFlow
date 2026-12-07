import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import openapi from './docs/openapi.js';
import { env } from './config/env.js';
import authRoutes from './routes/auth.route.js';
import patientRoute from './routes/patient.route.js';
import appointmentRoute from './routes/appointment.route.js';
import dashbaordRoutes from './routes/dashboard.routes.js';
import publicRoutes from './routes/public.route.js';
import { notFound,errorHandler } from './middleware/error.js';
import { allowed, requiredAllowedOrigin } from './middleware/origin.js';

const app = express();

app.set('trust proxy', 1);

app.use(helmet());

app.use(requiredAllowedOrigin);

app.use(cors({
    origin: allowed,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '100kb' }))
app.use(morgan('dev'));

app.get('/api/health',(req,res) => res.json({status : "ok"}));
app.use('/api/auth', authRoutes);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use('/api/patients', patientRoute);
app.use('/api/appointments', appointmentRoute);
app.use('/api/dashboard', dashbaordRoutes);
app.use('/api/public',publicRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;


