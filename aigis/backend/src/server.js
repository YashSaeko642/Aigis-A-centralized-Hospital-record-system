import { env } from './config/env.js';          // must be first: loads and validates backend/.env
import { connectDB } from './config/db.js';
import { seedIfEmpty } from './seed/index.js';
import app from './app.js';

try {
  await connectDB();
  await seedIfEmpty();
  app.listen(env.port, () => console.log(`✔ Aigis API ready on http://localhost:${env.port}  (health: /api/health)`));
} catch (e) {
  console.error('\n✖ Could not start Aigis\n  ' + e.message.split('\n').join('\n  ') + '\n');
  process.exit(1);
}
