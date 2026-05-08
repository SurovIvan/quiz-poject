const express = require('express');
const http = require('http');
const helmet = require('helmet');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { initSockets } = require('./socket');
const { errorHandler } = require('./utils/errorHandler');
const routes = require('./routes/index');
const { globalLimiter } = require('./middleware/rateLimiter');
const { setupSwagger } = require('./swagger');
const { resumeSessions } = require('./services/sessionService');

dotenv.config();

const app = express();
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const corsOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (corsOrigins.includes('*') || corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
  })
);

// serve frontend from top-level /frontend
app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

setupSwagger(app);
app.use(globalLimiter);
app.use('/api', routes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime() });
});

// Global error handler
app.use(errorHandler);

const server = http.createServer(app);

async function startAll() {
  await initSockets(server);
  // after sockets are ready, attempt to resume sessions
  const nsp = require('./socket').getNamespace();
  if (nsp) resumeSessions(nsp);
}

startAll().catch((err) => console.error('startup error', err));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`[${new Date().toISOString()}] Server listening on ${PORT}`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => process.exit(0));
});
