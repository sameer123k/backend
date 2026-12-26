const mongoose = require('mongoose');

const categoriestable = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    slug: {
        type: String,
        required: true
    },

    description: {
        type: String,
        default: ''
    },

    parent: {
        type: String,
        default: ''
    },

    status: {
        type: String,
        enum: ['active', 'draft'],
        default: 'active'
    },

    posts: {
        type: Number,
        default: 0
    }
}, { timestamps: true })

module.exports = mongoose.model('blog-categories', categoriestable);