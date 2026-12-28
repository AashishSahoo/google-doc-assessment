import { loadEnv } from './config/env.js';
import { createR2Storage } from './storage/r2.js';
import { startServer } from './server.js';

const { r2, ...config } = loadEnv();
const storage = createR2Storage(r2);
if (!storage) console.warn('R2 not configured: imports work, but original files are not kept.');

const server = await startServer({ ...config, storage });
console.log(`Server on http://localhost:${server.port}`);

for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close().then(() => process.exit(0)));
