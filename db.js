require('dotenv').config();

const mongoose = require('mongoose');

dbUrl = process.env.DBURL;

mongoose.connect(dbUrl);

mongoose.connection.on('connected', () => {
    console.log('Database Connected Successfully');
})
mongoose.connection.on('error', (err) => {
    console.log('Database connection failed', err);
})

module.exports = mongoose;