# ClinicFlow
## ClinicFlow_server
-mdkir server

# 1. database
psql -U postgres -c "CREATE DATABASE clinicflow;"

-npm init -y
-npm i express pg bcrypt jsonwebtoken zod@3 cors helmet morgan dotenv
-npm i -D nodemon

npm run migrate
npm run seed
npm run dev

## swagger
npm i swagger-ui-express

## test
npm i -D jest supertest
npm run test
## Env variables (backend/.env)
PORT, DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL

# ClinicFlow
## ClinicFlow_client
npm create vite@latest client -- --template react
npm i 
npm i axios react-router-dom
npm install @mui/material @emotion/react @emotion/styled
npm install @mui/icons-material
npm install @mui/x-data-grid

# landing 
npm create vite@latest landing -- --template react
cd landing
npm install

npm i react-router-dom framer-motion zod@3
npm i @mui/material @mui/icons-material @emotion/react @emotion/styled

# new "ink and cobalt" theme
npm i @fontsource-variable/bricolage-grotesque @fontsource-variable/instrument-sans

# or the first theme (teal and serif)
npm i @fontsource-variable/fraunces @fontsource-variable/plus-jakarta-sans
npm i express-rate-limit

npm ls @mui/material                 # check the MUI version
npm ls react-router-dom framer-motion zod
npm outdated                         # list packages with updates
npm run lint                         # if ESLint is set up by Vite

# deploy

We'll use this setup:

# Cloudflare
    React landing page and back-office frontend
    Frontend
    #############################################
    Node.js / Express API
    Backend

#############################################

Neon

PostgreSQL database

Database

#############################################

npm i -g neon@latest && neon login
neon init -y --org-id org-withered-poetry-48336465 --project-id restless-cherry-70642230 --branch production --services postgres
neon env pull --service postgres
set "DATABASE_URL=postgresql://neondb_owner:YOUR_NEW_PASSWORD@ep-fancy-art-bjc7k90y.c-3.eu-west-2.aws.neon.tech/ClinicFLow?sslmode=verify-full"
node -e "const u=new URL(process.env.DATABASE_URL); console.log(u.host, u.pathname, 'pw length', u.password.length)"

# add signal R

cd server
npm i socket.io
npm i -D socket.io-client

cd client
npm i socket.io-client recharts

# cloudflares live data

mkdir realtime-worker
cd realtime-worker
mkdir src
npm init -y
npm i jose
npm i -D wrangler

# generate token 
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

npx wrangler secret put TICKET_SECRET 
npx wrangler secret put BROADCAST_SECRET 
npx wrangler login
npx wrangler dev 