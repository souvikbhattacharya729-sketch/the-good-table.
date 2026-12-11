const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { connectDB } = require('./config/db');
const seedDatabase = require('./config/seed');
const authRoutes = require('./routes/authRoutes');
const tableRoutes = require('./routes/tableRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const { notFound, errorHandler } = require('./middlewares/errorMiddleware');

const app = express();

let initPromise = null;
const ensureInitialized = async (_req, _res, next) => {
  try {
    if (!initPromise) {
      initPromise = (async () => {
        await connectDB();
        if (!process.env.SKIP_SEED) {
          await seedDatabase();
        }
      })();
    }
    await initPromise;
    next();
  } catch (err) {
    initPromise = null;
    next(err);
  }
};

// Application-level global middlewares
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}
app.use(
  cors({
    origin: process.env.CLIENT_URL
      ? process.env.CLIENT_URL.split(',').map((s) => s.trim())
      : true,
    credentials: true,
  })
);
app.use(express.json());
app.use(ensureInitialized);

// Root & Health check
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    name: 'the good table. API',
    health: '/api/health',
  });
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    storage: process.env.BLOB_READ_WRITE_TOKEN ? 'vercel-blob-json' : 'local-json',
    message: 'Restaurant Reservation API is running',
    timestamp: new Date().toISOString(),
  });
});

// Feature routes
app.use('/api/auth', authRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/reservations', bookingRoutes);

// 404 and centralized error handler
app.use(notFound);
app.use(errorHandler);

module.exports = app;
