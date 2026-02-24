const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const simulationRoutes = require('./routes/simulationRoutes');
const projectRoutes = require('./routes/projectRoutes');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/simulate', simulationRoutes);
app.use('/projects', projectRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'BioFlowSim API is running' });
});

// Error handling middleware
app.use(errorHandler);

module.exports = app;
