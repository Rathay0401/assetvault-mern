const express = require('express');

const controller = require('../controllers/assetController');

const {
    validateRequest,
    validateAssetId,
    validateCreateAsset,
    validateUpdateAsset,
    validateAllocation,
    validateAssetQuery
} = require('../middleware/assetValidation');

const router = express.Router();

// Dashboard statistics

router.get(
    '/stats',
    controller.getDashboardStats
);
// Global activity history

router.get(
    '/activity',
    controller.getGlobalActivity
);

// Asset collection routes

router.get(
    '/',
    validateAssetQuery,
    validateRequest,
    controller.getAssets
);

router.post(
    '/',
    validateCreateAsset,
    validateRequest,
    controller.createAsset
);

// Asset activity history

router.get(
    '/:id/history',
    validateAssetId,
    validateRequest,
    controller.getAssetHistory
);

// Asset allocation

router.patch(
    '/:id/allocate',
    validateAssetId,
    validateAllocation,
    validateRequest,
    controller.allocateAsset
);

// Asset return

router.patch(
    '/:id/return',
    validateAssetId,
    validateRequest,
    controller.returnAsset
);

// Start maintenance

router.patch(
    '/:id/maintenance/start',
    validateAssetId,
    validateRequest,
    controller.startMaintenance
);

// Complete maintenance

router.patch(
    '/:id/maintenance/complete',
    validateAssetId,
    validateRequest,
    controller.completeMaintenance
);

// Retire asset

router.patch(
    '/:id/retire',
    validateAssetId,
    validateRequest,
    controller.retireAsset
);

// Retrieve individual asset

router.get(
    '/:id',
    validateAssetId,
    validateRequest,
    controller.getAssetById
);

// Update asset

router.patch(
    '/:id',
    validateAssetId,
    validateUpdateAsset,
    validateRequest,
    controller.updateAsset
);

// Delete asset

router.delete(
    '/:id',
    validateAssetId,
    validateRequest,
    controller.deleteAsset
);

module.exports = router;