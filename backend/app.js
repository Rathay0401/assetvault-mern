
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const assetRoutes = require('./routes/assetRoutes');

const {
    notFound,
    errorHandler
} = require('./middleware/errorHandler');

const app = express();

// Security and application middleware
app.use(helmet());

const allowedOrigins = (
    process.env.CLIENT_URL ||
    'http://localhost:5173'
)
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: allowedOrigins
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Root endpoint
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Welcome to AssetVault API',
        version: '1.0.0'
    });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        status: 'healthy',
        service: 'AssetVault API',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});

// Asset management REST API
app.use('/api/assets', assetRoutes);

// Unknown route handler
app.use(notFound);

// Centralized error handler
app.use(errorHandler);

module.exports = app;
