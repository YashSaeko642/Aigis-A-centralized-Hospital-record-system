import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env.js';

const maskedUri = () => env.mongoUri.replace(/\/\/[^@/]*@/, '//***:***@').replace(/\?.*$/, '');

function explain(err) {
  const m = `${err.code || ''} ${err.message || ''}`;
  if (/bad auth|Authentication failed|auth failed/i.test(m))
    return 'Atlas rejected the username or password.\n→ Atlas → Database Access → edit the user → set a new password (letters and numbers only) → update MONGO_URI.';
  if (/querySrv|ENOTFOUND|EAI_AGAIN/i.test(m))
    return 'DNS could not resolve the Atlas address (the "mongodb+srv" lookup is being blocked).\n→ Add this line to backend/.env and restart:  DNS_SERVERS=8.8.8.8,1.1.1.1\n→ Or try a phone hotspot, or use the non-SRV "mongodb://" link from Atlas (Connect → Drivers → older driver version).';
  if (/ECONNREFUSED/i.test(m) && /127\.0\.0\.1|localhost/.test(env.mongoUri))
    return 'MongoDB is not running on this computer.\n→ Start the "MongoDB Server" service (services.msc), or switch MONGO_URI to your Atlas link.';
  if (/ECONNREFUSED/i.test(m))
    return 'The connection was refused by the database host. Check the host and port in MONGO_URI.';
  if (/Server selection timed out|ReplicaSetNoPrimary|timed out/i.test(m))
    return 'Could not reach the database in time. Most often your IP is not allowed.\n→ Atlas → Network Access → Add IP Address → Allow access from anywhere (0.0.0.0/0), wait a minute until Active.';
  if (/ssl|tls|certificate/i.test(m))
    return 'A TLS/SSL error occurred. Check your system date and time, and that no antivirus/VPN is intercepting the connection.';
  return err.message;
}

export async function connectDB() {
  if (env.dnsServers.length) dns.setServers(env.dnsServers);
  mongoose.set('strictQuery', true);
  console.log(`Connecting to MongoDB  ${maskedUri()}  (database "${env.dbName}")`);
  try {
    await mongoose.connect(env.mongoUri, { dbName: env.dbName, serverSelectionTimeoutMS: 10000 });
  } catch (err) {
    const e = new Error(explain(err)); e.original = err; throw e;
  }
  console.log('✔ MongoDB connected');
}

export const dbState = () => ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState];
