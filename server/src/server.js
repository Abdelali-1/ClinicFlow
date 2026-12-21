import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { initRealtime } from './realtime/index.js';

const server = http.createServer(app);
initRealtime(server);

server.listen(env.port, () => {
  console.log(`API running on http://localhost:${env.port} (realtime: ${env.realtimeProvider})`);
});