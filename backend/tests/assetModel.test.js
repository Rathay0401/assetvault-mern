const { test } = require('node:test');
const assert = require('node:assert/strict');
const Asset = require('../models/Asset');

const validAsset = () => ({
    assetTag: 'AV-UNIT-001',
    name: 'Unit Test Laptop',
    category: 'Laptop'
});

test('Valid asset passes schema validation', async () => {
    const asset = new Asset(validAsset());
    await assert.doesNotReject(() => asset.validate());
});

test('Asset status defaults to Available', async () => {
    const asset = new Asset(validAsset());
    assert.equal(asset.status, 'Available');
});

test('Asset condition defaults to Good', async () => {
    const asset = new Asset(validAsset());
    assert.equal(asset.condition, 'Good');
});

test('Asset purchase cost defaults to zero', async () => {
    const asset = new Asset(validAsset());
    assert.equal(asset.purchaseCost, 0);
});

test('Asset allocation fields are initially empty', async () => {
    const asset = new Asset(validAsset());
    assert.equal(asset.assignedTo, '');
    assert.equal(asset.allocatedAt, null);
});

test('Asset history is initially empty', async () => {
    const asset = new Asset(validAsset());
    assert.equal(asset.history.length, 0);
});

test('Asset tag is trimmed and converted to uppercase', async () => {
    const asset = new Asset({
        ...validAsset(),
        assetTag: '  av-unit-002  '
    });

    assert.equal(asset.assetTag, 'AV-UNIT-002');
});

test('Asset name is trimmed', async () => {
    const asset = new Asset({
        ...validAsset(),
        name: '  Test Laptop  '
    });

    assert.equal(asset.name, 'Test Laptop');
});

test('Missing asset tag fails validation', async () => {
    const asset = new Asset({
        name: 'Test Laptop',
        category: 'Laptop'
    });

    await assert.rejects(() => asset.validate(), error => Boolean(error.errors?.assetTag));
});

test('Missing asset name fails validation', async () => {
    const asset = new Asset({
        assetTag: 'AV-UNIT-003',
        category: 'Laptop'
    });

    await assert.rejects(() => asset.validate(), error => Boolean(error.errors?.name));
});

test('Missing category fails validation', async () => {
    const asset = new Asset({
        assetTag: 'AV-UNIT-004',
        name: 'Test Laptop'
    });

    await assert.rejects(() => asset.validate(), error => Boolean(error.errors?.category));
});

test('Invalid category fails validation', async () => {
    const asset = new Asset({
        ...validAsset(),
        category: 'InvalidCategory'
    });

    await assert.rejects(() => asset.validate(), error => Boolean(error.errors?.category));
});

test('Negative purchase cost fails validation', async () => {
    const asset = new Asset({
        ...validAsset(),
        purchaseCost: -100
    });

    await assert.rejects(() => asset.validate(), error => Boolean(error.errors?.purchaseCost));
});

test('Invalid asset status fails validation', async () => {
    const asset = new Asset({
        ...validAsset(),
        status: 'Unknown'
    });

    await assert.rejects(() => asset.validate(), error => Boolean(error.errors?.status));
});

test('Invalid asset condition fails validation', async () => {
    const asset = new Asset({
        ...validAsset(),
        condition: 'Unknown'
    });

    await assert.rejects(() => asset.validate(), error => Boolean(error.errors?.condition));
});

test('Asset tag exceeding maximum length fails validation', async () => {
    const asset = new Asset({
        ...validAsset(),
        assetTag: 'A'.repeat(31)
    });

    await assert.rejects(() => asset.validate(), error => Boolean(error.errors?.assetTag));
});

test('Asset name exceeding maximum length fails validation', async () => {
    const asset = new Asset({
        ...validAsset(),
        name: 'A'.repeat(101)
    });

    await assert.rejects(() => asset.validate(), error => Boolean(error.errors?.name));
});

test('Notes exceeding maximum length fail validation', async () => {
    const asset = new Asset({
        ...validAsset(),
        notes: 'A'.repeat(1001)
    });

    await assert.rejects(() => asset.validate(), error => Boolean(error.errors?.notes));
});

test('Optimistic concurrency is enabled', async () => {
    assert.equal(
        Asset.schema.options.optimisticConcurrency,
        true
    );
});

test('Asset schema timestamps are enabled', async () => {
    assert.equal(Asset.schema.options.timestamps, true);
});

