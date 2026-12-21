import dotenv from 'dotenv';

const nodeEnv = process.env.NODE_ENV || 'development';

dotenv.config({ path: `.env.${nodeEnv}` });
dotenv.config({ path: '.env' });

export const env = {
    port: process.env.PORT || 4000,
    databaseUrl: process.env.DATABASE_URL,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiration: process.env.JWT_EXPIRATION,
    clientUrl: process.env.CLIENT_URL,
    landingUrl: process.env.LANDING_URL,
    emailEnabled: process.env.EMAIL_ENABLED !== 'false' && process.env.NODE_ENV !== 'test',
    emailProvider: process.env.EMAIL_PROVIDER || 'brevo',
    brevoApiKey: process.env.BREVO_API_KEY,
    mailFrom: process.env.MAIL_FROM,
    mailFromName: process.env.MAIL_FROM_NAME || 'ClinicFlow',
    adminNotifyEmails: (process.env.ADMIN_NOTIFY_EMAIL || '').split(',').map((s) => s.trim()).filter(Boolean),
    clinicName: process.env.CLINIC_NAME || 'ClinicFlow',
    realtimeProvider: process.env.REALTIME_PROVIDER || 'off',   // 'socketio' | 'worker' | 'off'
    realtimeUrl: (process.env.REALTIME_URL || '').replace(/\/$/, ''),
    realtimeTicketSecret: process.env.TICKET_SECRET,
    realtimeBroadcastSecret: process.env.BROADCAST_SECRET,
}

if(!env.databaseUrl || !env.jwtSecret){
    throw new Error(
        `Missing required environment variables for ${nodeEnv}. Check .env.${nodeEnv} or .env`
    );
}

if (env.emailProvider === 'brevo' && !(env.brevoApiKey && env.mailFrom)) {
  throw new Error('Missing BREVO_API_KEY or MAIL_FROM in .env');
}