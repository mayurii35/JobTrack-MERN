require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/mongo');
const applicationRoutes = require('./routes/applicationRoutes');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);
app.use(express.json());

// API overview
app.get('/', (req, res) => {
  res.json({
    name: 'JobTrack-MERN API',
    version: '1.0.0',
    status: 'ok',
    endpoints: {
      health: 'GET /api/health',
      list: 'GET /api/applications?search=&status=&sort=&page=&limit=',
      stats: 'GET /api/applications/stats/summary',
      getById: 'GET /api/applications/:id',
      create: 'POST /api/applications',
      update: 'PUT /api/applications/:id',
      updateStatus: 'PATCH /api/applications/:id/status',
      remove: 'DELETE /api/applications/:id'
    }
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/applications', applicationRoutes);

// Not found handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  start();
}

module.exports = app;
