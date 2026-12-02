const mongoose = require('mongoose');

let connectionPromise;

async function connectDB() {
    const dbUrl = process.env.DBURL;

    if (!dbUrl) {
        throw new Error('DBURL environment variable is required');
    }

    if (mongoose.connection.readyState === 1) {
        return mongoose;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(dbUrl, {
            serverSelectionTimeoutMS: 10000
        }).then((connection) => {
            console.log('Database connected successfully');
            return connection;
        }).finally(() => {
            connectionPromise = undefined;
        });
    }

    return connectionPromise;
}

module.exports = connectDB;