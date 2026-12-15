const ASSET_CATEGORIES = [
    'Laptop',
    'Desktop',
    'Monitor',
    'Printer',
    'Networking',
    'Mobile',
    'Accessories',
    'Other'
];

const ASSET_STATUSES = [
    'Available',
    'Allocated',
    'Maintenance',
    'Retired'
];

const ASSET_CONDITIONS = [
    'New',
    'Good',
    'Fair',
    'Poor',
    'Damaged'
];

const ACTIVITY_TYPES = [
    'Created',
    'Updated',
    'Allocated',
    'Returned',
    'Maintenance Started',
    'Maintenance Completed',
    'Retired'
];
const ASSET_SORT_FIELDS = Object.freeze([
    'createdAt',
    'updatedAt',
    'name',
    'assetTag',
    'category',
    'status',
    'purchaseCost',
    'purchaseDate'
]);
module.exports = {
    ASSET_CATEGORIES,
    ASSET_STATUSES,
    ASSET_CONDITIONS,
    ACTIVITY_TYPES,
    ASSET_SORT_FIELDS
};
