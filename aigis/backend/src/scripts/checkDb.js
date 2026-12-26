// npm run check-db  →  tests the connection and tells you what is wrong in plain English.
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';

try {
  await connectDB();
  await mongoose.connection.db.admin().ping();
  const cols = await mongoose.connection.db.listCollections().toArray();
  console.log(`✔ Ping OK. Database "${mongoose.connection.name}" has ${cols.length} collection(s).`);
  await mongoose.disconnect();
} catch (e) {
  console.error('\n✖ Could not connect:\n  ' + e.message.split('\n').join('\n  ') + '\n');
  process.exit(1);
}
