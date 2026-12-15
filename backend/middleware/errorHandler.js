const notFound = (req, res, next) => {
    const error = new Error('Requested API endpoint not found');
    error.statusCode = 404;
    next(error);
};

const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || 'Internal server error';
    let errors;

    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid asset ID or field value';
    }

    if (err.code === 11000) {
        statusCode = 409;
        message = 'An asset with this unique value already exists';

        if (err.keyPattern?.assetTag) {
            message = 'An asset with this asset tag already exists';
        }
    }

    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = 'Asset validation failed';

        errors = Object.keys(err.errors).map(field => ({
            field,
            message: `Invalid value for ${field}`
        }));
    }

    if (err.name === 'VersionError') {
        statusCode = 409;
        message = 'Asset was modified by another operation. Please retry.';
    }

    if (err.type === 'entity.parse.failed') {
        statusCode = 400;
        message = 'Invalid JSON request body';
    }

    if (
        !Number.isInteger(statusCode) ||
        statusCode < 400 ||
        statusCode > 599
    ) {
        statusCode = 500;
    }

    if (statusCode >= 500) {
        console.error('AssetVault server error:', statusCode);
        message = 'Internal server error';
        errors = undefined;
    }

    const response = {
        success: false,
        message
    };

    if (errors) {
        response.errors = errors;
    }

    return res.status(statusCode).json(response);
};

module.exports = {
    notFound,
    errorHandler
};