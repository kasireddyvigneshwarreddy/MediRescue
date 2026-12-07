import app from './app.js';
import { assertRequiredEnv, env } from './config/env.js';

assertRequiredEnv();

app.listen(env.port, () => {
  console.log(`MediRescue API server listening on http://localhost:${env.port} (${env.nodeEnv})`);
});
