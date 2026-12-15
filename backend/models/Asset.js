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
    timestamps: true,
optimisticConcurrency: true
});

assetSchema.index({ status: 1, category: 1 });
assetSchema.index({ createdAt: -1 });
const LIFECYCLE_TRANSITIONS = Object.freeze({
    Available: Object.freeze(['Allocated', 'Maintenance', 'Retired']),
    Allocated: Object.freeze(['Available', 'Maintenance']),
    Maintenance: Object.freeze(['Available', 'Retired']),
    Retired: Object.freeze([])
});

assetSchema.statics.createAsset = async function (data) {
    const protectedFields = [
        'status',
        'assignedTo',
        'allocatedAt',
        'history',
        '__v',
        '_id',
        'createdAt',
        'updatedAt'
    ];

    for (const field of protectedFields) {
        if (Object.prototype.hasOwnProperty.call(data, field)) {
            const error = new Error(`${field} cannot be supplied directly`);
            error.statusCode = 400;
            throw error;
        }
    }

    return this.create({
        ...data,
        status: 'Available',
        assignedTo: '',
        allocatedAt: null,
        history: [{
            action: 'Created',
            description: 'Asset registered in AssetVault',
            timestamp: new Date()
        }]
    });
};

async function transitionAsset(
    Model,
    id,
    allowedStatuses,
    nextStatus,
    changes,
    action,
    description
) {
    const validStatuses = allowedStatuses.filter(status =>
        LIFECYCLE_TRANSITIONS[status]?.includes(nextStatus)
    );

    const asset = await Model.findOneAndUpdate(
        {
            _id: id,
            status: { $in: validStatuses }
        },
        {
            $set: {
                ...changes,
                status: nextStatus
            },
            $inc: { __v: 1 },
            $push: {
                history: {
                    action,
                    description,
                    timestamp: new Date()
                }
            }
        },
        {
            returnDocument: 'after',
            runValidators: true
        }
    );

    if (!asset) {
        const exists = await Model.exists({ _id: id });

        const error = new Error(
            exists
                ? 'Invalid asset lifecycle transition'
                : 'Asset not found'
        );

        error.statusCode = exists ? 409 : 404;
        throw error;
    }

    return asset;
}

assetSchema.statics.allocateAsset = async function (
    id,
    assignedTo
) {
    if (
        typeof assignedTo !== 'string' ||
        !assignedTo.trim() ||
        assignedTo.trim().length > 100
    ) {
        const error = new Error('Valid assignee is required');
        error.statusCode = 400;
        throw error;
    }

    return transitionAsset(
        this,
        id,
        ['Available'],
        'Allocated',
        {
            assignedTo: assignedTo.trim(),
            allocatedAt: new Date()
        },
        'Allocated',
        `Asset allocated to ${assignedTo.trim()}`
    );
};

assetSchema.statics.returnAsset = async function (id) {
    return transitionAsset(
        this,
        id,
        ['Allocated'],
        'Available',
        {
            assignedTo: '',
            allocatedAt: null
        },
        'Returned',
        'Asset returned to inventory'
    );
};

assetSchema.statics.startMaintenance = async function (id) {
    return transitionAsset(
        this,
        id,
        ['Available', 'Allocated'],
        'Maintenance',
        {
            assignedTo: '',
            allocatedAt: null
        },
        'Maintenance Started',
        'Asset sent for maintenance'
    );
};

assetSchema.statics.completeMaintenance = async function (id) {
    return transitionAsset(
        this,
        id,
        ['Maintenance'],
        'Available',
        {
            assignedTo: '',
            allocatedAt: null
        },
        'Maintenance Completed',
        'Asset maintenance completed'
    );
};

assetSchema.statics.retireAsset = async function (id) {
    return transitionAsset(
        this,
        id,
        ['Available', 'Maintenance'],
        'Retired',
        {
            assignedTo: '',
            allocatedAt: null
        },
        'Retired',
        'Asset permanently retired'
    );
};

assetSchema.statics.LIFECYCLE_TRANSITIONS =
    LIFECYCLE_TRANSITIONS;

module.exports = mongoose.model('Asset', assetSchema);