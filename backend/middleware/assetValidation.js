const { body, param, query, validationResult } =
    require('express-validator');

const {
    ASSET_CATEGORIES,
    ASSET_STATUSES,
    ASSET_CONDITIONS,
    ASSET_SORT_FIELDS
} = require('../utils/constants');

const validateRequest = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Request validation failed',
            errors: errors.array().map(error => ({
                field: error.path,
                message: error.msg
            }))
        });
    }

    next();
};

const validateAssetId = [
    param('id')
        .isMongoId()
        .withMessage('Invalid asset ID'),
    validateRequest
];

const assetFields = [
    body('manufacturer').optional().isString().trim().isLength({ max: 100 }),
    body('serialNumber').optional().isString().trim().isLength({ max: 100 }),
    body('purchaseDate')
    .optional({ values: 'null' })
    .customSanitizer(value =>
        typeof value === 'string' && value.trim() === ''
            ? null
            : value
    )
    .if((value) => value !== null)
    .isISO8601()
    .withMessage('Invalid purchase date'),

body('purchaseCost')
    .optional()
    .customSanitizer(value =>
        value === null ||
        (typeof value === 'string' && value.trim() === '')
            ? 0
            : value
    )
    .isFloat({ min: 0 })
    .withMessage('Purchase cost must be non-negative')
    .bail()
    .toFloat(),
    body('condition').optional().isIn(ASSET_CONDITIONS),
    body('department').optional().isString().trim().isLength({ max: 100 }),
    body('location').optional().isString().trim().isLength({ max: 150 }),
    body('notes').optional().isString().trim().isLength({ max: 1000 })
];

const rejectProtectedFields = (req, res, next) => {
    const protectedFields = [
        '_id',
        '__v',
        'status',
        'assignedTo',
        'allocatedAt',
        'history',
        'createdAt',
        'updatedAt'
    ];

    const invalidFields = protectedFields.filter(field =>
        Object.prototype.hasOwnProperty.call(req.body || {}, field)
    );

    if (invalidFields.length) {
    return res.status(400).json({
        success: false,
        message: 'Protected fields cannot be modified directly',
        errors: invalidFields.map(field => ({
            field,
            message: 'Protected fields cannot be modified directly'
        }))
    });
}

    next();
};

const validateCreateAsset = [
    rejectProtectedFields,

    body('assetTag')
        .isString().bail().trim()
        .notEmpty()
        .isLength({ max: 30 })
        .withMessage('Valid asset tag is required'),

    body('name')
        .isString().bail().trim()
        .notEmpty()
        .isLength({ max: 100 })
        .withMessage('Valid asset name is required'),

    body('category')
        .isIn(ASSET_CATEGORIES)
        .withMessage('Invalid asset category'),

    ...assetFields,
    validateRequest
];

const validateUpdateAsset = [
    rejectProtectedFields,

    body('assetTag')
        .optional()
        .isString().bail().trim()
        .notEmpty()
        .isLength({ max: 30 }),

    body('name')
        .optional()
        .isString().bail().trim()
        .notEmpty()
        .isLength({ max: 100 }),

    body('category')
        .optional()
        .isIn(ASSET_CATEGORIES),

    ...assetFields,
    validateRequest
];

const validateAllocation = [
    body('assignedTo')
        .isString().bail().trim()
        .notEmpty()
        .isLength({ max: 100 })
        .withMessage('Valid assignee is required'),

    validateRequest
];

const validateAssetQuery = [
    query('search')
        .optional().isString().trim()
        .isLength({ max: 100 }),

    query('category')
        .optional().isIn(ASSET_CATEGORIES),

    query('status')
        .optional().isIn(ASSET_STATUSES),

    query('condition')
        .optional().isIn(ASSET_CONDITIONS),

    query('page')
        .optional().isInt({ min: 1 }).toInt(),

    query('limit')
        .optional().isInt({ min: 1, max: 100 }).toInt(),

    query('sortBy')
    .optional()
    .isIn(ASSET_SORT_FIELDS),

    query('sortOrder')
        .optional().isIn(['asc', 'desc']),

    validateRequest
];

module.exports = {
    validateRequest,
    validateAssetId,
    validateCreateAsset,
    validateUpdateAsset,
    validateAllocation,
    validateAssetQuery
};