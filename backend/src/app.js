const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const path = require('path');

const reportsRoutes = require('./routes/reports');
const matchesRoutes = require('./routes/matches');
const analyticsRoutes = require('./routes/analytics');

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Static uploads directory for local photo previews
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Campus Lost-ID Backend API',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/reports', reportsRoutes);
app.use('/api/matches', matchesRoutes);
app.use('/api/analytics', analyticsRoutes);

// Catch-all 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('API Server Error:', err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

module.exports = app;
