const { test } = require('node:test');
const assert = require('node:assert/strict');
const Asset = require('../models/Asset');

const transitions = Asset.LIFECYCLE_TRANSITIONS;

test('Available asset can be allocated', () => {
    assert.ok(transitions.Available.includes('Allocated'));
});

test('Available asset can enter maintenance', () => {
    assert.ok(transitions.Available.includes('Maintenance'));
});

test('Available asset can be retired', () => {
    assert.ok(transitions.Available.includes('Retired'));
});

test('Allocated asset can be returned', () => {
    assert.ok(transitions.Allocated.includes('Available'));
});

test('Allocated asset can enter maintenance', () => {
    assert.ok(transitions.Allocated.includes('Maintenance'));
});

test('Duplicate allocation is prohibited', () => {
    assert.ok(!transitions.Allocated.includes('Allocated'));
});

test('Allocated asset cannot be directly retired', () => {
    assert.ok(!transitions.Allocated.includes('Retired'));
});

test('Maintenance asset can return to inventory', () => {
    assert.ok(transitions.Maintenance.includes('Available'));
});

test('Maintenance asset can be retired', () => {
    assert.ok(transitions.Maintenance.includes('Retired'));
});

test('Maintenance asset cannot be allocated', () => {
    assert.ok(!transitions.Maintenance.includes('Allocated'));
});

test('Retired asset has no outgoing transitions', () => {
    assert.deepEqual(transitions.Retired, []);
});

test('Lifecycle transition configuration is immutable', () => {
    assert.ok(Object.isFrozen(transitions));

    for (const states of Object.values(transitions)) {
        assert.ok(Object.isFrozen(states));
    }
});

test('Allocation rejects an empty assignee', async () => {
    await assert.rejects(
        Asset.allocateAsset('test-id', ''),
        { statusCode: 400 }
    );
});

test('Allocation rejects whitespace-only assignee', async () => {
    await assert.rejects(
        Asset.allocateAsset('test-id', '   '),
        { statusCode: 400 }
    );
});

test('Allocation rejects non-string assignee', async () => {
    await assert.rejects(
        Asset.allocateAsset('test-id', 123),
        { statusCode: 400 }
    );
});

test('Allocation rejects excessively long assignee', async () => {
    await assert.rejects(
        Asset.allocateAsset('test-id', 'A'.repeat(101)),
        { statusCode: 400 }
    );
});

test('Asset creation rejects protected lifecycle fields', async () => {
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
        await assert.rejects(
            Asset.createAsset({
                assetTag: 'AV-UNIT-100',
                name: 'Lifecycle Test Asset',
                category: 'Laptop',
                [field]: 'Unauthorized'
            }),
            { statusCode: 400 }
        );
    }
});
