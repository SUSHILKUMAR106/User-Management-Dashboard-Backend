const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    mobile: {
        type: String,
        required: true,
        trim: true
    },
    gender: {
        type: String,
        required: true,
        enum: ['male', 'female']
    },
    status: {
        type: String,
        required: true,
        enum: ['active', 'inactive']
    },
    location: {
        type: String,
        required: true,
        trim: true
    },
    avatar: {
        type: String, // Base64 string for simplicity matching frontend
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
