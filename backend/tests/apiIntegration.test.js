const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { randomUUID } = require('node:crypto');

require('dotenv').config({ quiet: true });

const app = require('../app');
const Asset = require('../models/Asset');

const testDbName =
    'assetvault_test_' + randomUUID().replace(/-/g, '').slice(0, 16);

let server;
let baseUrl;
let assetId;
let secondAssetId;

before(async () => {
    assert.ok(
        process.env.MONGODB_URI,
        'MongoDB connection URI is required'
    );

    await mongoose.connect(process.env.MONGODB_URI, {
        dbName: testDbName,
        serverSelectionTimeoutMS: 10000
    });

    assert.equal(mongoose.connection.name, testDbName);

    await Asset.init();

    await new Promise(resolve => {
        server = app.listen(0, '127.0.0.1', resolve);
    });

    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    try {
        if (server) {
            await new Promise(resolve => server.close(resolve));
        }

        if (
            mongoose.connection.readyState === 1 &&
            mongoose.connection.name === testDbName &&
            testDbName.startsWith('assetvault_test_')
        ) {
            await mongoose.connection.dropDatabase();
        }
    } finally {
        await mongoose.disconnect();
    }
});

async function request(method, path, body) {
    const options = { method };

    if (body !== undefined) {
        options.headers = {
            'Content-Type': 'application/json'
        };
        options.body = JSON.stringify(body);
    }

    const response = await fetch(baseUrl + path, options);

    return {
        status: response.status,
        data: await response.json()
    };
}

const assetBody = {
    assetTag: 'AV-INT-001',
    name: 'Integration Test Laptop',
    category: 'Laptop',
    manufacturer: 'Dell',
    purchaseCost: 65000,
    condition: 'New',
    department: 'IT',
    location: 'Test Office'
};

test('API health endpoint responds successfully', async () => {
    const result = await request('GET', '/api/health');

    assert.equal(result.status, 200);
    assert.equal(result.data.status, 'healthy');
});

test('Initial inventory is empty', async () => {
    const result = await request('GET', '/api/assets');

    assert.equal(result.status, 200);
    assert.equal(result.data.pagination.total, 0);
});

test('Initial dashboard statistics are zero', async () => {
    const result = await request('GET', '/api/assets/stats');

    assert.equal(result.status, 200);
    assert.equal(result.data.data.totalAssets, 0);
    assert.equal(result.data.data.totalValue, 0);
});

test('Asset is created and persisted in MongoDB', async () => {
    const result = await request(
        'POST', '/api/assets', assetBody
    );

    assert.equal(result.status, 201);
    assert.equal(result.data.success, true);
    assert.equal(result.data.data.status, 'Available');

    assetId = result.data.data._id;

    const stored = await Asset.findById(assetId);
    assert.ok(stored);
    assert.equal(stored.assetTag, assetBody.assetTag);
});

test('Duplicate asset tag is rejected', async () => {
    const result = await request(
        'POST', '/api/assets', assetBody
    );

    assert.equal(result.status, 409);
    assert.equal(result.data.success, false);
});

test('Invalid asset creation is rejected', async () => {
    const result = await request(
        'POST', '/api/assets', {
            ...assetBody,
            purchaseCost: -100
        }
    );

    assert.equal(result.status, 400);
});

test('Individual asset can be retrieved', async () => {
    const result = await request(
        'GET', `/api/assets/${assetId}`
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.assetTag, 'AV-INT-001');
});

test('Inventory search finds matching asset', async () => {
    const result = await request(
        'GET', '/api/assets?search=Integration'
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.pagination.total, 1);
});

test('Category filter returns matching assets', async () => {
    const result = await request(
        'GET', '/api/assets?category=Laptop'
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.pagination.total, 1);
});

test('Nonmatching filter returns empty inventory', async () => {
    const result = await request(
        'GET', '/api/assets?category=Printer'
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.pagination.total, 0);
});

test('Asset details can be updated', async () => {
    const result = await request(
        'PATCH', `/api/assets/${assetId}`, {
            location: 'Research Lab',
            purchaseCost: 68000
        }
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.location, 'Research Lab');
    assert.equal(result.data.data.purchaseCost, 68000);
});

test('Protected lifecycle fields cannot be updated directly', async () => {
    const result = await request(
        'PATCH', `/api/assets/${assetId}`, {
            status: 'Retired'
        }
    );

    assert.equal(result.status, 400);
});

test('Available asset can be allocated', async () => {
    const result = await request(
        'PATCH', `/api/assets/${assetId}/allocate`, {
            assignedTo: 'Integration Employee'
        }
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.status, 'Allocated');
    assert.equal(
        result.data.data.assignedTo,
        'Integration Employee'
    );
});

test('Duplicate allocation is rejected', async () => {
    const result = await request(
        'PATCH', `/api/assets/${assetId}/allocate`, {
            assignedTo: 'Second Employee'
        }
    );

    assert.equal(result.status, 409);

    const stored = await Asset.findById(assetId);
    assert.equal(stored.assignedTo, 'Integration Employee');
});

test('Allocated asset cannot be deleted', async () => {
    const result = await request(
        'DELETE', `/api/assets/${assetId}`
    );

    assert.equal(result.status, 409);
});

test('Allocated asset can be returned', async () => {
    const result = await request(
        'PATCH', `/api/assets/${assetId}/return`
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.status, 'Available');
    assert.ok(!result.data.data.assignedTo);
    assert.ok(!result.data.data.allocatedAt);
});

test('Available asset can enter maintenance', async () => {
    const result = await request(
        'PATCH', `/api/assets/${assetId}/maintenance/start`
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.status, 'Maintenance');
});

test('Maintenance asset cannot be allocated', async () => {
    const result = await request(
        'PATCH', `/api/assets/${assetId}/allocate`, {
            assignedTo: 'Test Employee'
        }
    );

    assert.equal(result.status, 409);
});

test('Maintenance can be completed', async () => {
    const result = await request(
        'PATCH', `/api/assets/${assetId}/maintenance/complete`
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.status, 'Available');
});

test('Available asset can be retired', async () => {
    const result = await request(
        'PATCH', `/api/assets/${assetId}/retire`
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.status, 'Retired');
});

test('Retired asset cannot be allocated', async () => {
    const result = await request(
        'PATCH', `/api/assets/${assetId}/allocate`, {
            assignedTo: 'Test Employee'
        }
    );

    assert.equal(result.status, 409);
});

test('Retired asset cannot be updated', async () => {
    const result = await request(
        'PATCH', `/api/assets/${assetId}`, {
            location: 'Another Office'
        }
    );

    assert.equal(result.status, 409);
});

test('Retired asset cannot be deleted', async () => {
    const result = await request(
        'DELETE', `/api/assets/${assetId}`
    );

    assert.equal(result.status, 409);
});

test('Activity history records successful lifecycle operations', async () => {
    const result = await request(
        'GET', `/api/assets/${assetId}/history`
    );

    assert.equal(result.status, 200);

    const history = result.data.data.history;

    assert.equal(history.length, 7);
    assert.equal(history[0].action, 'Retired');

    const actions = history.map(item => item.action);

    for (const action of [
        'Created',
        'Updated',
        'Allocated',
        'Returned',
        'Maintenance Started',
        'Maintenance Completed',
        'Retired'
    ]) {
        assert.ok(actions.includes(action));
    }
});

test('Second available asset can be created', async () => {
    const result = await request(
        'POST', '/api/assets', {
            assetTag: 'AV-INT-002',
            name: 'Temporary Test Monitor',
            category: 'Monitor',
            purchaseCost: 12000
        }
    );

    assert.equal(result.status, 201);
    secondAssetId = result.data.data._id;
});

test('Pagination limits returned inventory records', async () => {
    const result = await request(
        'GET', '/api/assets?page=1&limit=1'
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.length, 1);
    assert.equal(result.data.pagination.total, 2);
    assert.equal(result.data.pagination.totalPages, 2);
});

test('Dashboard aggregates asset counts and values', async () => {
    const result = await request(
        'GET', '/api/assets/stats'
    );

    assert.equal(result.status, 200);

    const stats = result.data.data;

    assert.equal(stats.totalAssets, 2);
    assert.equal(stats.totalValue, 80000);
    assert.equal(stats.availableAssets, 1);
    assert.equal(stats.retiredAssets, 1);
});

test('Available asset can be deleted', async () => {
    const result = await request(
        'DELETE', `/api/assets/${secondAssetId}`
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.success, true);
});

test('Deleted asset returns HTTP 404', async () => {
    const result = await request(
        'GET', `/api/assets/${secondAssetId}`
    );

    assert.equal(result.status, 404);
});

test('Dashboard reflects asset deletion', async () => {
    const result = await request(
        'GET', '/api/assets/stats'
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.totalAssets, 1);
    assert.equal(result.data.data.totalValue, 68000);
    assert.equal(result.data.data.retiredAssets, 1);
});

test('Malformed asset ID returns HTTP 400', async () => {
    const result = await request(
        'GET', '/api/assets/invalid-id'
    );

    assert.equal(result.status, 400);
});

test('Unknown API endpoint returns HTTP 404', async () => {
    const result = await request(
        'GET', '/api/nonexistent'
    );

    assert.equal(result.status, 404);
});

test('Dashboard breakdowns use consistent zero-filled objects', async () => {
    const result = await request('GET', '/api/assets/stats');

    assert.equal(result.status, 200);

    const stats = result.data.data;

    const {
        ASSET_STATUSES,
        ASSET_CATEGORIES,
        ASSET_CONDITIONS
    } = require('../utils/constants');

    for (const [breakdown, values] of [
        [stats.byStatus, ASSET_STATUSES],
        [stats.byCategory, ASSET_CATEGORIES],
        [stats.byCondition, ASSET_CONDITIONS]
    ]) {
        assert.ok(breakdown);
        assert.equal(Array.isArray(breakdown), false);

        for (const value of values) {
            assert.ok(Object.hasOwn(breakdown, value));
            assert.ok(Number.isInteger(breakdown[value]));
            assert.ok(breakdown[value] >= 0);
        }

        assert.equal(
            Object.values(breakdown).reduce((a, b) => a + b, 0),
            stats.totalAssets
        );
    }

    assert.equal(stats.byStatus.Retired, 1);
    assert.equal(stats.byCategory.Laptop, 1);
    assert.equal(stats.byCategory.Monitor, 0);
    assert.equal(stats.byCondition.New, 1);
});

// GLOBAL ACTIVITY HISTORY INTEGRATION TESTS

test('Global activity returns recorded lifecycle events', async () => {
    const result = await request(
        'GET', '/api/assets/activity'
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.success, true);
    assert.equal(result.data.data.length, 7);
    assert.equal(result.data.summary.totalEvents, 7);
    assert.equal(result.data.summary.assetsTracked, 1);
});

test('Global activity events are ordered newest first', async () => {
    const result = await request(
        'GET', '/api/assets/activity'
    );

    assert.equal(result.status, 200);

    const events = result.data.data;

    assert.equal(events.length, 7);
    assert.equal(events[0].action, 'Retired');
    assert.equal(events[events.length - 1].action, 'Created');

    for (let i = 1; i < events.length; i++) {
        assert.ok(
            new Date(events[i - 1].timestamp).getTime() >=
            new Date(events[i].timestamp).getTime()
        );
    }
});

test('Global activity includes asset reference information', async () => {
    const result = await request(
        'GET', '/api/assets/activity'
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.length, 7);

    for (const event of result.data.data) {
        assert.equal(event.assetId, assetId);
        assert.equal(event.assetTag, 'AV-INT-001');
        assert.equal(event.assetName, 'Integration Test Laptop');
        assert.ok(event.action);
        assert.ok(event.description);
        assert.ok(event.timestamp);
        assert.ok(Number.isInteger(event.eventIndex));
    }
});

test('Global activity supports asset tag search', async () => {
    const result = await request(
        'GET', '/api/assets/activity?search=AV-INT-001'
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.summary.totalEvents, 7);
    assert.equal(result.data.summary.assetsTracked, 1);

    assert.ok(
        result.data.data.every(
            event => event.assetTag === 'AV-INT-001'
        )
    );
});

test('Global activity supports activity type filtering', async () => {
    const result = await request(
        'GET', '/api/assets/activity?action=Retired'
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.length, 1);
    assert.equal(result.data.data[0].action, 'Retired');
    assert.equal(result.data.summary.totalEvents, 1);
});

test('Global activity supports combined search and filtering', async () => {
    const result = await request(
        'GET',
        '/api/assets/activity?search=AV-INT-001&action=Allocated'
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.length, 1);
    assert.equal(result.data.data[0].action, 'Allocated');
    assert.equal(result.data.data[0].assetTag, 'AV-INT-001');
    assert.equal(result.data.summary.assetsTracked, 1);
});

test('Global activity pagination returns distinct records', async () => {
    const first = await request(
        'GET', '/api/assets/activity?page=1&limit=3'
    );

    const second = await request(
        'GET', '/api/assets/activity?page=2&limit=3'
    );

    assert.equal(first.status, 200);
    assert.equal(second.status, 200);

    assert.equal(first.data.data.length, 3);
    assert.equal(second.data.data.length, 3);

    assert.equal(first.data.pagination.total, 7);
    assert.equal(first.data.pagination.totalPages, 3);
    assert.equal(second.data.pagination.page, 2);

    const firstKeys = new Set(
        first.data.data.map(
            event => `${event.assetId}-${event.eventIndex}`
        )
    );

    for (const event of second.data.data) {
        assert.ok(
            !firstKeys.has(`${event.assetId}-${event.eventIndex}`)
        );
    }
});

test('Global activity returns an empty result for unmatched search', async () => {
    const result = await request(
        'GET', '/api/assets/activity?search=NONEXISTENT-ASSET'
    );

    assert.equal(result.status, 200);
    assert.deepEqual(result.data.data, []);
    assert.equal(result.data.summary.totalEvents, 0);
    assert.equal(result.data.summary.assetsTracked, 0);
    assert.equal(result.data.pagination.totalPages, 0);
});

test('Global activity rejects invalid activity types', async () => {
    const result = await request(
        'GET', '/api/assets/activity?action=InvalidAction'
    );

    assert.equal(result.status, 400);
    assert.equal(result.data.success, false);
});

test('Global activity excludes permanently deleted assets', async () => {
    const result = await request(
        'GET', '/api/assets/activity?search=AV-INT-002'
    );

    assert.equal(result.status, 200);
    assert.deepEqual(result.data.data, []);
    assert.equal(result.data.summary.totalEvents, 0);
    assert.equal(result.data.summary.assetsTracked, 0);
});
