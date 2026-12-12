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
}

if(!env.databaseUrl || !env.jwtSecret){
    throw new Error(
        `Missing required environment variables for ${nodeEnv}. Check .env.${nodeEnv} or .env`
    );
}