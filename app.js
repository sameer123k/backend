
const express = require('express');
const cors = require('cors');
const userRoutes = require('./routes/route');
// database 
require('./db');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', userRoutes);

app.listen(PORT, () => {
    console.log(`🚀 Server is happily running on port ${PORT}`);
});