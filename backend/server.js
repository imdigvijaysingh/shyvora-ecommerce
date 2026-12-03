const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const connectDB = require('./src/config/db');

dotenv.config();

// Connect to Database without crashing Express if DB is offline
connectDB();

const app = express();

const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    process.env.FRONTEND_URL,
].filter(Boolean);

// Middleware
app.use(
    cors({
        origin: allowedOrigins,
        credentials: true,
    })
);
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static('uploads'));

// Healthcheck
app.get('/api/health', (req, res) => {
    res.json({
        ok: true,
        dbConnected: mongoose.connection.readyState === 1,
    });
});

// Routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/products', require('./src/routes/productRoutes'));
app.use('/api/orders', require('./src/routes/orderRoutes'));
app.use('/api/cms', require('./src/routes/cmsRoutes'));

app.get('/', (req, res) => {
    res.send('API is running...');
});

// Error handler
app.use((err, req, res, _next) => {
    const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
    res.status(statusCode).json({
        message: err.message || 'Internal Server Error',
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
