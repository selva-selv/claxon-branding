import { createApp } from './src/app.js';
try { process.loadEnvFile?.('.env'); } catch { /* no .env file: fine */ }
const port = Number(process.env.PORT) || 3000;
createApp().listen(port, () => console.log(`Claxon Branding site → http://localhost:${port}`));
