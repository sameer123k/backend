
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const userRoutes = require('./routes/route');
const adminRoutes = require('./routes/adminroutes');
const connectDB = require('./db');

const PORT = process.env.PORT || 5000;

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Backend API is running'
    });
});

// Routes
app.use('/api', async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error('Database connection failed:', error);
        res.status(503).json({
            success: false,
            message: 'Database unavailable'
        });
    }
}, userRoutes);

// admin routes
app.use('/api/admin', async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error('Database connection failed:', error);
        res.status(503).json({
            success: false,
            message: 'Database unavailable'
        });
    }
}, adminRoutes);

if (require.main === module) {
    connectDB().catch((error) => {
        console.error('Database connection failed:', error);
    });

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

module.exports = app;