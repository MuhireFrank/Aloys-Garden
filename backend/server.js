import app from './app.js';
import { connectDB } from './config/db.js';
import { assertProductionSecrets, env } from './config/env.js';

async function start() {
  assertProductionSecrets();
  await connectDB();
  app.listen(env.port, () => {
    console.log(`[Aloys API] listening on http://localhost:${env.port}`);
  });
}

start().catch((error) => {
  console.error('[Aloys API] failed to start:', error.message);
  process.exit(1);
});
