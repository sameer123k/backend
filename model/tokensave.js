const mongoose = require('mongoose');

const tokenStore = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'user',
    },
    token: {
        type: String,
        required: true,
    },
    expiresAt: {
        type: Date,
        required: true,
    }
})

tokenStore.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('jwt-token', tokenStore);

