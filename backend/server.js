const path = require('path');
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');

// Always read backend/.env, regardless of the working directory.
dotenv.config({ path: path.join(__dirname, '.env'), quiet: true });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.MONGODB_DB || 'PassMan';
const PORT = Number(process.env.PORT) || 3000;
const CORS_ORIGINS = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser clients (no Origin header) and listed origins.
      if (!origin || CORS_ORIGINS.includes(origin)) {
        callback(null, true);
      } else {
        const err = new Error(`Origin ${origin} is not allowed by CORS`);
        err.status = 403;
        callback(err);
      }
    },
  }),
);
app.use(express.json({ limit: '10kb' }));

let passwordsCollection = null;

function collection() {
  if (!passwordsCollection) {
    throw new Error('Database is not connected yet');
  }
  return passwordsCollection;
}

// Wrap async handlers so rejected promises reach the error handler.
const wrap = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

function validateEntry(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Request body must be a single entry object.' };
  }
  const site = typeof body.site === 'string' ? body.site.trim() : '';
  const username =
    typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!site || !username || !password) {
    return { error: 'site, username and password are all required.' };
  }
  if (site.length > 2048 || username.length > 256 || password.length > 1024) {
    return { error: 'One of the fields is too long.' };
  }
  return { entry: { site, username, password } };
}

function parseId(req, res) {
  if (!ObjectId.isValid(req.params.id)) {
    res.status(400).json({ error: 'Invalid entry id.' });
    return null;
  }
  return new ObjectId(req.params.id);
}

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    database: passwordsCollection ? 'connected' : 'not connected',
  });
});

// Get all entries
app.get(
  '/',
  wrap(async (req, res) => {
    const entries = await collection().find({}).sort({ _id: 1 }).toArray();
    res.json(entries);
  }),
);

// Create one entry
app.post(
  '/',
  wrap(async (req, res) => {
    const { entry, error } = validateEntry(req.body);
    if (error) return res.status(400).json({ error });

    const now = new Date();
    const document = { ...entry, createdAt: now, updatedAt: now };
    const result = await collection().insertOne(document);
    return res.status(201).json({ _id: result.insertedId, ...document });
  }),
);

// Update one entry by id
app.put(
  '/:id',
  wrap(async (req, res) => {
    const id = parseId(req, res);
    if (!id) return undefined;

    const { entry, error } = validateEntry(req.body);
    if (error) return res.status(400).json({ error });

    const updated = await collection().findOneAndUpdate(
      { _id: id },
      { $set: { ...entry, updatedAt: new Date() } },
      { returnDocument: 'after' },
    );
    if (!updated) return res.status(404).json({ error: 'Entry not found.' });
    return res.json(updated);
  }),
);

// Delete one entry by id
app.delete(
  '/:id',
  wrap(async (req, res) => {
    const id = parseId(req, res);
    if (!id) return undefined;

    const result = await collection().deleteOne({ _id: id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Entry not found.' });
    }
    return res.json({ success: true });
  }),
);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// JSON error handler (malformed JSON, CORS rejections, database errors, ...)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON.' });
  }
  if (!err.status || err.status >= 500) console.error(err);
  return res
    .status(err.status || 500)
    .json({ error: err.message || 'Internal server error.' });
});

async function start(client = new MongoClient(MONGODB_URI)) {
  try {
    await client.connect();
    await client.db(DB_NAME).command({ ping: 1 });
  } catch (err) {
    console.error(
      'Could not connect to MongoDB. Check that MongoDB is running and ' +
        'that MONGODB_URI in backend/.env is correct.',
    );
    console.error(err.message);
    throw err;
  }

  passwordsCollection = client.db(DB_NAME).collection('passwords');

  const server = app.listen(PORT, () => {
    console.log(`PassMan backend listening on port ${PORT}`);
  });

  const shutdown = async () => {
    server.close();
    await client.close().catch(() => {});
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  return server;
}

if (require.main === module) {
  start().catch(() => process.exit(1));
}

module.exports = { app, start };
