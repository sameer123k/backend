const mongoose = require('mongoose');

const dataTable = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    phone: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        default: '',
    },
    password: {
        type: String,
        required: true,
    },
    resetOtp: {
        type: String,
        select: false,
    },
    resetOtpExpires: {
        type: Date,
        select: false,
    },
    resetTokenHash: {
        type: String,
        select: false,
    },
    resetTokenExpires: {
        type: Date,
        select: false,
    }
})

module.exports = mongoose.model('SameerData', dataTable);