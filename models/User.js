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
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true,
        trim: true
    }
}, {
    timestamps: true
});

// Middleware to generate slug before saving
userSchema.pre('save', async function () {
    if (this.isModified('firstName') || this.isModified('lastName') || !this.slug) {
        let baseSlug = `${this.firstName}-${this.lastName}`
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '');

        // Ensure slug is unique
        let uniqueSlug = baseSlug;
        let counter = 1;
        while (await this.constructor.findOne({ slug: uniqueSlug, _id: { $ne: this._id } })) {
            uniqueSlug = `${baseSlug}-${counter++}`;
        }
        this.slug = uniqueSlug;
    }
});

module.exports = mongoose.model('User', userSchema);
