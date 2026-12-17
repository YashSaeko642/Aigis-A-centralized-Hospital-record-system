import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import routes from './routes.js';
import { seed } from './seed.js';

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', routes);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// Serve the built React app in production
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use((err, req, res, next) => { // eslint-disable-line
  console.error(err);
  res.status(err.name === 'CastError' ? 400 : 500).json({ error: err.name === 'CastError' ? 'Invalid request.' : 'Something went wrong on our side.' });
});

const PORT = process.env.PORT || 5000;
await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aigis');
await seed();
app.listen(PORT, () => console.log(`Aigis API listening on http://localhost:${PORT}`));
