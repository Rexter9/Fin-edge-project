require('dotenv').config();
const express = require('express');
const fs = require('fs').promises;
const path = require('path');

// Import middleware
const logger = require('./middleware/logger');
const cors = require('./middleware/cors');
const { errorHandler } = require('./middleware/errorHandler');
const rateLimiter = require('./middleware/rateLimiter');

// Import routes
const userRoutes = require('./routes/userRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Ensure data directory and files exist
async function initializeDataFiles() {
  const dataDir = path.join(__dirname, 'data');
  
  try {
    await fs.access(dataDir);
  } catch {
    await fs.mkdir(dataDir, { recursive: true });
  }

  const usersFile = path.join(dataDir, 'users.json');
  const transactionsFile = path.join(dataDir, 'transactions.json');

  try {
    await fs.access(usersFile);
  } catch {
    await fs.writeFile(usersFile, JSON.stringify([], null, 2));
  }

  try {
    await fs.access(transactionsFile);
  } catch {
    await fs.writeFile(transactionsFile, JSON.stringify([], null, 2));
  }
}

// Middleware
app.use(cors);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

// Rate limiting
const rateLimitWindow = parseInt(process.env.RATE_LIMIT_WINDOW) || 15;
const rateLimitMax = parseInt(process.env.RATE_LIMIT_MAX) || 100;
app.use(rateLimiter.limit(rateLimitWindow * 60 * 1000, rateLimitMax));

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'FinEdge API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API routes
app.use('/api/users', userRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/analytics', analyticsRoutes);

// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to FinEdge API - Personal Finance Tracker',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      users: '/api/users',
      transactions: '/api/transactions',
      analytics: '/api/analytics'
    },
    documentation: 'See README.md for full API documentation'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Global error handler (must be last)
app.use(errorHandler);

// Start server
async function startServer() {
  try {
    await initializeDataFiles();
    
    app.listen(PORT, () => {
      console.log('=================================');
      console.log('FinEdge API Server Started');
      console.log('=================================');
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`Port: ${PORT}`);
      console.log(`Health Check: http://localhost:${PORT}/health`);
      console.log(`API Base URL: http://localhost:${PORT}/api`);
      console.log('=================================');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;
