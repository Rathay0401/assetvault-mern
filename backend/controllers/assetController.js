const Asset = require('../models/Asset');
const {
    ASSET_SORT_FIELDS,
    ASSET_STATUSES,
    ASSET_CATEGORIES,
    ASSET_CONDITIONS
} = require('../utils/constants');

const editableFields = [
    'assetTag',
    'name',
    'category',
    'manufacturer',
    'serialNumber',
    'purchaseDate',
    'purchaseCost',
    'condition',
    'department',
    'location',
    'notes'
];

const pickFields = (data) => {
    return Object.fromEntries(
        editableFields
            .filter(field =>
                Object.prototype.hasOwnProperty.call(data, field)
            )
            .map(field => [field, data[field]])
    );
};

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const findAsset = async (id) => {
    const asset = await Asset.findById(id);

    if (!asset) {
        throw createError('Asset not found', 404);
    }

    return asset;
};

const sendAsset = (res, asset, message, status = 200) => {
    return res.status(status).json({
        success: true,
        message,
        data: asset
    });
};

// CREATE ASSET

const createAsset = async (req, res) => {
    const asset = await Asset.createAsset(req.body);

    return sendAsset(
        res,
        asset,
        'Asset created successfully',
        201
    );
};

// GET ALL ASSETS

const getAssets = async (req, res) => {
    const {
        search,
        status,
        category,
        condition,
        department,
        sortBy = 'createdAt',
        sortOrder = 'desc'
    } = req.query;

    const page = Math.max(
        1,
        parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
        100,
        Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const filter = {};

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (condition) filter.condition = condition;
    if (department) filter.department = department;

    if (search) {
        const escaped = String(search).replace(
            /[.*+?^${}()|[\]\\]/g,
            '\\$&'
        );

        const pattern = new RegExp(escaped, 'i');

        filter.$or = [
            { assetTag: pattern },
            { name: pattern },
            { manufacturer: pattern },
            { serialNumber: pattern },
            { assignedTo: pattern },
            { department: pattern },
            { location: pattern }
        ];
    }

    const sortField = ASSET_SORT_FIELDS.includes(sortBy)
    ? sortBy
    : 'createdAt';

    const direction = sortOrder === 'asc' ? 1 : -1;

    const [assets, total] = await Promise.all([
        Asset.find(filter)
            .sort({ [sortField]: direction, _id: direction })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),

        Asset.countDocuments(filter)
    ]);

    return res.status(200).json({
        success: true,
        data: assets,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    });
};

// GET SINGLE ASSET

const getAssetById = async (req, res) => {
    const asset = await findAsset(req.params.id);

    return sendAsset(
        res,
        asset,
        'Asset retrieved successfully'
    );
};

// UPDATE ASSET

const updateAsset = async (req, res) => {
    const asset = await findAsset(req.params.id);

    if (asset.status === 'Retired') {
        throw createError(
            'Retired assets cannot be updated',
            409
        );
    }

    const updates = pickFields(req.body);

    if (Object.keys(updates).length === 0) {
        throw createError(
            'No valid fields provided for update',
            400
        );
    }

    Object.assign(asset, updates);

    asset.history.push({
        action: 'Updated',
        description: 'Asset details updated',
        timestamp: new Date()
    });

    await asset.save();

    return sendAsset(
        res,
        asset,
        'Asset updated successfully'
    );
};

// DELETE ASSET

const deleteAsset = async (req, res) => {
    const asset = await findAsset(req.params.id);

    if (asset.status !== 'Available') {
        throw createError(
            'Only available assets can be deleted',
            409
        );
    }

    const result = await Asset.deleteOne({
        _id: asset._id,
        status: 'Available',
        __v: asset.__v
    });

    if (result.deletedCount !== 1) {
        throw createError(
            'Asset changed during deletion. Please retry.',
            409
        );
    }

    return res.status(200).json({
        success: true,
        message: 'Asset deleted successfully'
    });
};

// ALLOCATE ASSET

const allocateAsset = async (req, res) => {
    const asset = await Asset.allocateAsset(
        req.params.id,
        req.body.assignedTo
    );

    return sendAsset(
        res,
        asset,
        'Asset allocated successfully'
    );
};

// RETURN ASSET

const returnAsset = async (req, res) => {
    const asset = await Asset.returnAsset(req.params.id);

    return sendAsset(
        res,
        asset,
        'Asset returned successfully'
    );
};

// START MAINTENANCE

const startMaintenance = async (req, res) => {
    const asset = await Asset.startMaintenance(
        req.params.id
    );

    return sendAsset(
        res,
        asset,
        'Asset sent for maintenance'
    );
};

// COMPLETE MAINTENANCE

const completeMaintenance = async (req, res) => {
    const asset = await Asset.completeMaintenance(
        req.params.id
    );

    return sendAsset(
        res,
        asset,
        'Asset maintenance completed'
    );
};

// RETIRE ASSET

const retireAsset = async (req, res) => {
    const asset = await Asset.retireAsset(req.params.id);

    return sendAsset(
        res,
        asset,
        'Asset retired successfully'
    );
};

// ASSET ACTIVITY HISTORY

const getAssetHistory = async (req, res) => {
    const asset = await findAsset(req.params.id);

    const history = [...asset.history].sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    );

    return res.status(200).json({
        success: true,
        data: {
            assetId: asset._id,
            assetTag: asset.assetTag,
            history
        }
    });
};

// DASHBOARD STATISTICS

const getDashboardStats = async (req, res) => {
    const [result] = await Asset.aggregate([
        {
            $facet: {
                summary: [
                    {
                        $group: {
                            _id: null,
                            totalAssets: { $sum: 1 },
                            totalValue: { $sum: '$purchaseCost' }
                        }
                    }
                ],
                byStatus: [
                    {
                        $group: {
                            _id: '$status',
                            count: { $sum: 1 }
                        }
                    }
                ],
                byCategory: [
                    {
                        $group: {
                            _id: '$category',
                            count: { $sum: 1 }
                        }
                    },
                    { $sort: { count: -1 } }
                ],
                byCondition: [
                    {
                        $group: {
                            _id: '$condition',
                            count: { $sum: 1 }
                        }
                    }
                ]
            }
        }
    ]);

    const normalizeCounts = (values, groups) => {
    const counts = Object.fromEntries(
        values.map(value => [value, 0])
    );

    for (const item of groups) {
        if (Object.prototype.hasOwnProperty.call(counts, item._id)) {
            counts[item._id] = item.count;
        }
    }

    return counts;
};

const statusCounts = normalizeCounts(
    ASSET_STATUSES, result.byStatus
);

const categoryCounts = normalizeCounts(
    ASSET_CATEGORIES, result.byCategory
);

const conditionCounts = normalizeCounts(
    ASSET_CONDITIONS, result.byCondition
);

    return res.status(200).json({
        success: true,
        data: {
            totalAssets: result.summary[0]?.totalAssets || 0,
            totalValue: result.summary[0]?.totalValue || 0,
            availableAssets: statusCounts.Available,
            allocatedAssets: statusCounts.Allocated,
            maintenanceAssets: statusCounts.Maintenance,
            retiredAssets: statusCounts.Retired,
           byStatus: statusCounts,
byCategory: categoryCounts,
byCondition: conditionCounts
        }
    });
};


// GLOBAL ACTIVITY HISTORY

const getGlobalActivity = async (req, res) => {
    const page = Math.max(
        1,
        parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
        100,
        Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const { search, action } = req.query;

    const allowedActions = [
        'Created',
        'Updated',
        'Allocated',
        'Returned',
        'Maintenance Started',
        'Maintenance Completed',
        'Retired'
    ];

    const filter = {};

    if (action) {
        if (!allowedActions.includes(action)) {
            throw createError('Invalid activity type', 400);
        }

        filter['history.action'] = action;
    }

    if (search) {
        const escaped = String(search).slice(0, 100).replace(
            /[.*+?^${}()|[\]\\]/g,
            '\\$&'
        );

        const pattern = new RegExp(escaped, 'i');

        filter.$or = [
            { assetTag: pattern },
            { name: pattern },
            { 'history.action': pattern },
            { 'history.description': pattern }
        ];
    }

    const [result] = await Asset.aggregate([
        {
            $unwind: {
                path: '$history',
                includeArrayIndex: 'eventIndex'
            }
        },
        { $match: filter },
        {
            $facet: {
                events: [
                    {
                        $sort: {
                            'history.timestamp': -1,
                            _id: -1,
                            eventIndex: -1
                        }
                    },
                    { $skip: (page - 1) * limit },
                    { $limit: limit },
                    {
                        $project: {
                            _id: 0,
                            assetId: '$_id',
                            assetTag: 1,
                            assetName: '$name',
                            assetStatus: '$status',
                            eventIndex: 1,
                            action: '$history.action',
                            description: '$history.description',
                            timestamp: '$history.timestamp'
                        }
                    }
                ],
                count: [
                    { $count: 'total' }
                ],
                assets: [
                    { $group: { _id: '$_id' } },
                    { $count: 'total' }
                ]
            }
        }
    ]);

    const total = result.count[0]?.total || 0;

    return res.status(200).json({
        success: true,
        data: result.events,
        summary: {
            totalEvents: total,
            assetsTracked: result.assets[0]?.total || 0
        },
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    });
};

module.exports = {
    createAsset,
    getAssets,
    getAssetById,
    updateAsset,
    deleteAsset,
    allocateAsset,
    returnAsset,
    startMaintenance,
    completeMaintenance,
    retireAsset,
   getAssetHistory,
getGlobalActivity,
getDashboardStats
};