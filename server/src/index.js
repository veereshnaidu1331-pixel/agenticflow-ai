const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');

const config = require('./config/env');
const { connectDB } = require('./config/db');
const { initSocket } = require('./config/socket');
const { initQueue } = require('./queues/executionQueue');
const { errorHandler } = require('./middleware/errorMiddleware');
const { apiLimiter } = require('./middleware/rateLimiter');

// Routes
const authRoutes = require('./routes/authRoutes');
const workflowRoutes = require('./routes/workflowRoutes');
const executionRoutes = require('./routes/executionRoutes');
const integrationRoutes = require('./routes/integrationRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

// Services
const authService = require('./services/authService');
const User = require('./models/User');

const app = express();
const server = http.createServer(app);

// 1. Security & Core Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan(config.env === 'production' ? 'combined' : 'dev'));

// 2. CORS Configuration
const allowedOrigins = [
  config.clientUrl,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];
app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin || 
      allowedOrigins.includes(origin) || 
      origin.startsWith('http://localhost:') || 
      origin.endsWith('.vercel.app') ||
      (config.clientUrl && origin === config.clientUrl.replace(/\/$/, ''))
    ) {
      return callback(null, true);
    }
    return callback(new Error('Blocked by CORS policy: ' + origin));
  },
  credentials: true,
}));

// Apply general rate limiter to /api
app.use('/api', apiLimiter);

// 3. Health & Status Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    platform: 'Agentflow_AI (Agentic Operations Automation Platform)',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.env,
    memory: process.memoryUsage ? Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB' : 'N/A',
  });
});

// 4. API Routes
app.use('/api/auth', authRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/executions', executionRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/notifications', notificationRoutes);

const path = require('path');
const fs = require('fs');

// 5. Static Client Serving (Combined Full-Stack Mode)
const clientOutDir = path.join(__dirname, '../../client/out');
const clientPublicDir = path.join(__dirname, '../../client/public');

if (fs.existsSync(clientPublicDir)) {
  app.use(express.static(clientPublicDir));
}

if (fs.existsSync(clientOutDir)) {
  app.use(express.static(clientOutDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    const indexPath = path.join(clientOutDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
    next();
  });
}

// 6. API 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'ENDPOINT_NOT_FOUND',
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

// 6. Global Error Handler
app.use(errorHandler);

// 7. Bootstrap and Start Server
async function startServer() {
  try {
    console.log('------------------------------------------------------------');
    console.log('🚀 Starting Agentflow_AI Agentic Automation Platform Server...');
    console.log('------------------------------------------------------------');

    // Initialize Database (MongoDB with In-Memory fallback)
    await connectDB();

    // Initialize Socket.IO server
    initSocket(server);
    console.log('[Socket.IO] Real-time event streaming server initialized.');

    // Initialize Queues (BullMQ / In-Memory fallback)
    await initQueue();

    // Seed default operator account if no users exist
    try {
      const userCount = await User.countDocuments({});
      if (userCount === 0) {
        await authService.register({
          name: 'Chief Operator',
          email: 'demo@agentflow.ai',
          password: 'Operator123!',
          role: 'admin',
        });
        console.log('[Seed] Default Admin Account seeded: demo@agentflow.ai / Operator123!');
      }
    } catch (seedErr) {
      console.warn('[Seed] Account check warning:', seedErr.message);
    }

    server.listen(config.port, () => {
      console.log(`✅ Backend server listening at http://localhost:${config.port}`);
      console.log(`📡 Client origin: ${config.clientUrl}`);
      console.log('------------------------------------------------------------');
    });
  } catch (err) {
    console.error('Fatal Server Startup Error:', err);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('[Server] HTTP server closed.');
    process.exit(0);
  });
});

startServer();

module.exports = { app, server };
