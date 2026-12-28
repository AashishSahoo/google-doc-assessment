import { createServer } from 'node:http';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { attachCollab, createCollab } from './collab/collab.js';
import { seedUsers } from './modules/auth/seed.js';

export async function startServer({ mongoUri, jwtSecret, storage, port }) {
  await mongoose.connect(mongoUri);
  await seedUsers();

  const collab = createCollab({ jwtSecret });
  const http = createServer(createApp({ jwtSecret, storage, collab }));
  const wss = attachCollab(http, collab);
  await new Promise((resolve, reject) => http.once('error', reject).listen(port, resolve));

  return {
    port: http.address().port,
    collab,
    async close() {
      wss.close();
      await collab.destroy(); // flushes unsaved edits
      wss.clients.forEach((ws) => ws.terminate());
      http.closeAllConnections();
      await new Promise((resolve) => http.close(resolve));
      await mongoose.disconnect();
    },
  };
}
