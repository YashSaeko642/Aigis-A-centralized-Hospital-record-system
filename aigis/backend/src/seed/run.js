// npm run seed  →  wipes the Aigis database and recreates the demo data.
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { seed } from './index.js';

try {
  await connectDB();
  await seed({ reset: process.argv.includes('--reset') });
  await mongoose.disconnect();
} catch (e) {
  console.error('\n✖ Seed failed\n  ' + e.message.split('\n').join('\n  ') + '\n');
  process.exit(1);
}
