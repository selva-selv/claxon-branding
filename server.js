import { createApp } from './src/app.js';
try { process.loadEnvFile?.('.env'); } catch { /* no .env file: fine */ }

const port = Number(process.env.PORT) || 3000; // Render provides PORT
const server = createApp().listen(port, () => console.log(`Claxon Branding site → http://localhost:${port}`));

// Behind a load balancer, keep idle connections open longer than the balancer does (avoids sporadic 502s).
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

// Render sends SIGTERM on every deploy and restart: finish in-flight requests, then exit.
const stop = () => {
  server.close(() => process.exit(0));
  server.closeIdleConnections?.();
  setTimeout(() => process.exit(0), 5000).unref();
};
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
