// Loads backend/.env from an ABSOLUTE path (works no matter where you start the server from),
// validates it, and exits with a readable message instead of a stack trace.
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const envPath = path.join(backendRoot, '.env');
const found = fs.existsSync(envPath);
if (found) dotenv.config({ path: envPath });

const clean = (v) => (v === undefined ? undefined : v.trim().replace(/^["']|["']$/g, ''));
const die = (msg) => { console.error('\n✖ Configuration problem\n  ' + msg.split('\n').join('\n  ') + '\n'); process.exit(1); };

if (!found) {
  const alt = fs.existsSync(envPath + '.txt');
  die(`Could not find ${envPath}\n${alt ? 'Found ".env.txt" instead. Rename it to exactly ".env".' : 'Copy backend/.env.example to backend/.env and fill it in.'}`);
}

const mongoUri = clean(process.env.MONGO_URI);
if (!mongoUri) die(`MONGO_URI is empty in ${envPath}\nSave the file (Ctrl+S) after editing, and make sure the line is MONGO_URI=... with no spaces around "=".`);
if (!/^mongodb(\+srv)?:\/\//.test(mongoUri)) die('MONGO_URI must start with mongodb:// or mongodb+srv://');
if (/[<>]/.test(mongoUri)) die('MONGO_URI still contains < or >. Replace <password> with your real password, without the brackets.');

const isProd = process.env.NODE_ENV === 'production';
if (isProd && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24)) die('Set a JWT_SECRET of at least 24 characters in production.');
if (!process.env.JWT_SECRET) console.warn('⚠ JWT_SECRET not set. Using an insecure development secret.');

export const env = {
  isProd,
  port: Number(process.env.PORT) || 5000,
  mongoUri,
  dbName: clean(process.env.DB_NAME) || 'aigis',
  dnsServers: (clean(process.env.DNS_SERVERS) || '').split(',').map((s) => s.trim()).filter(Boolean),
  clientOrigins: (clean(process.env.CLIENT_ORIGIN) || 'http://localhost:5173').split(',').map((s) => s.trim()),
  jwtSecret: clean(process.env.JWT_SECRET) || 'dev-only-insecure-secret',
  jwtExpiresIn: clean(process.env.JWT_EXPIRES_IN) || '12h',
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 10,
  adminEmail: (clean(process.env.ADMIN_EMAIL) || 'kanwarzen642@gmail.com').toLowerCase(),
  adminPassword: clean(process.env.ADMIN_PASSWORD) || 'Aigis@2026',
};
