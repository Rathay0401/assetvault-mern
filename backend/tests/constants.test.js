const { test } = require('node:test');
const assert = require('node:assert/strict');

const {
    ASSET_CATEGORIES,
    ASSET_STATUSES,
    ASSET_CONDITIONS,
    ACTIVITY_TYPES
} = require('../utils/constants');

test('Asset categories contain all supported categories', () => {
    assert.deepEqual(ASSET_CATEGORIES, [
        'Laptop',
        'Desktop',
        'Monitor',
        'Printer',
        'Networking',
        'Mobile',
        'Accessories',
        'Other'
    ]);
});

test('Asset statuses contain all lifecycle states', () => {
    assert.deepEqual(ASSET_STATUSES, [
        'Available',
        'Allocated',
        'Maintenance',
        'Retired'
    ]);
});

test('Asset conditions contain all supported conditions', () => {
    assert.deepEqual(ASSET_CONDITIONS, [
        'New',
        'Good',
        'Fair',
        'Poor',
        'Damaged'
    ]);
});

test('Activity types contain all supported audit actions', () => {
    assert.deepEqual(ACTIVITY_TYPES, [
        'Created',
        'Updated',
        'Allocated',
        'Returned',
        'Maintenance Started',
        'Maintenance Completed',
        'Retired'
    ]);
});

test('Asset constants do not contain duplicate values', () => {
    for (const values of [
        ASSET_CATEGORIES,
        ASSET_STATUSES,
        ASSET_CONDITIONS,
        ACTIVITY_TYPES
    ]) {
        assert.equal(new Set(values).size, values.length);
    }
});

test('Shared sorting fields are complete and immutable', () => {
    const { ASSET_SORT_FIELDS } = require('../utils/constants');

    assert.deepEqual(ASSET_SORT_FIELDS, [
        'createdAt',
        'updatedAt',
        'name',
        'assetTag',
        'category',
        'status',
        'purchaseCost',
        'purchaseDate'
    ]);

    assert.ok(Object.isFrozen(ASSET_SORT_FIELDS));
});
