const path = require('path');
const fs = require('fs');
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const connectDB = require('./src/config/db');

dotenv.config({ path: path.join(__dirname, '.env') });

// Connect to Database without crashing Express if DB is offline
connectDB();

const app = express();

// Trust Render / reverse proxy TLS headers for secure cookies
app.set('trust proxy', 1);

const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    process.env.FRONTEND_URL,
    process.env.RENDER_EXTERNAL_URL,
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
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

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

// Serve built frontend in production when frontend/dist exists
const frontendDistPath = path.resolve(__dirname, '../frontend/dist');
const indexHtmlPath = path.join(frontendDistPath, 'index.html');

if (fs.existsSync(indexHtmlPath)) {
    app.use(express.static(frontendDistPath));

    app.use((req, res, next) => {
        if (
            req.method === 'GET' &&
            !req.path.startsWith('/api') &&
            !req.path.startsWith('/uploads')
        ) {
            return res.sendFile(indexHtmlPath);
        }
        return next();
    });
} else {
    app.get('/', (req, res) => {
        res.send('API is running...');
    });
}

// Error handler
app.use((err, req, res, _next) => {
    const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
    res.status(statusCode).json({
        message: err.message || 'Internal Server Error',
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
