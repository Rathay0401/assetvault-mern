const mongoose = require('mongoose');

const {
    ASSET_CATEGORIES,
    ASSET_STATUSES,
    ASSET_CONDITIONS,
    ACTIVITY_TYPES
} = require('../utils/constants');

const activitySchema = new mongoose.Schema({
    action: {
        type: String,
        enum: ACTIVITY_TYPES,
        required: true
    },
    description: {
        type: String,
        trim: true,
        maxlength: 500,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    _id: false
});

const assetSchema = new mongoose.Schema({

    assetTag: {
        type: String,
        required: [true, 'Asset tag is required'],
        unique: true,
        trim: true,
        uppercase: true,
        maxlength: 30
    },

    name: {
        type: String,
        required: [true, 'Asset name is required'],
        trim: true,
        maxlength: 100
    },

    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: ASSET_CATEGORIES
    },

    manufacturer: {
        type: String,
        trim: true,
        maxlength: 100,
        default: ''
    },

    serialNumber: {
        type: String,
        trim: true,
        maxlength: 100,
        default: ''
    },

    purchaseDate: {
        type: Date,
        default: null
    },

    purchaseCost: {
        type: Number,
        min: [0, 'Purchase cost cannot be negative'],
        default: 0
    },

    status: {
        type: String,
        enum: ASSET_STATUSES,
        default: 'Available'
    },

    condition: {
        type: String,
        enum: ASSET_CONDITIONS,
        default: 'Good'
    },

    assignedTo: {
        type: String,
        trim: true,
        maxlength: 100,
        default: ''
    },

    department: {
        type: String,
        trim: true,
        maxlength: 100,
        default: ''
    },

    location: {
        type: String,
        trim: true,
        maxlength: 150,
        default: ''
    },

    allocatedAt: {
        type: Date,
        default: null
    },

    notes: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: ''
    },

    history: {
        type: [activitySchema],
        default: []
    }

}, {
    timestamps: true
});

assetSchema.index({ status: 1, category: 1 });
assetSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Asset', assetSchema);
