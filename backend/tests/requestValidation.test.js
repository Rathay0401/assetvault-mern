const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');

const {
    validateAssetId,
    validateCreateAsset,
    validateUpdateAsset,
    validateAllocation,
    validateAssetQuery
} = require('../middleware/assetValidation');

const app = express();
app.use(express.json());

const accepted = (req, res) => {
    res.status(200).json({
        success: true,
        body: req.body,
        query: req.query,
        params: req.params
    });
};

app.post('/assets', validateCreateAsset, accepted);
app.patch('/assets/:id', validateAssetId, validateUpdateAsset, accepted);
app.patch('/assets/:id/allocate', validateAssetId, validateAllocation, accepted);
app.get('/assets', validateAssetQuery, accepted);
app.get('/assets/:id', validateAssetId, accepted);

let server;
let baseUrl;

const validId = '507f1f77bcf86cd799439011';

const validAsset = {
    assetTag: 'AV-VALID-001',
    name: 'Test Laptop',
    category: 'Laptop'
};

before(async () => {
    await new Promise(resolve => {
        server = app.listen(0, '127.0.0.1', resolve);
    });

    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    await new Promise((resolve, reject) => {
        server.close(error => error ? reject(error) : resolve());
    });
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

async function expectRejected(method, path, body) {
    const result = await request(method, path, body);

    assert.equal(result.status, 400);
    assert.equal(result.data.success, false);

    return result;
}

test('Valid asset creation request is accepted', async () => {
    const result = await request('POST', '/assets', validAsset);
    assert.equal(result.status, 200);
    assert.equal(result.data.success, true);
});

test('Missing asset tag is rejected', async () => {
    const { assetTag, ...body } = validAsset;
    await expectRejected('POST', '/assets', body);
});

test('Whitespace-only asset tag is rejected', async () => {
    await expectRejected('POST', '/assets', {
        ...validAsset, assetTag: '   '
    });
});

test('Excessively long asset tag is rejected', async () => {
    await expectRejected('POST', '/assets', {
        ...validAsset, assetTag: 'A'.repeat(31)
    });
});

test('Missing asset name is rejected', async () => {
    const { name, ...body } = validAsset;
    await expectRejected('POST', '/assets', body);
});

test('Invalid asset category is rejected', async () => {
    await expectRejected('POST', '/assets', {
        ...validAsset, category: 'Invalid'
    });
});

test('Negative purchase cost is rejected', async () => {
    await expectRejected('POST', '/assets', {
        ...validAsset, purchaseCost: -100
    });
});

test('Invalid purchase date is rejected', async () => {
    await expectRejected('POST', '/assets', {
        ...validAsset, purchaseDate: 'not-a-date'
    });
});

test('Invalid asset condition is rejected', async () => {
    await expectRejected('POST', '/assets', {
        ...validAsset, condition: 'Invalid'
    });
});

test('Excessively long notes are rejected', async () => {
    await expectRejected('POST', '/assets', {
        ...validAsset, notes: 'A'.repeat(1001)
    });
});

test('Protected status field is rejected during creation', async () => {
    const result = await expectRejected('POST', '/assets', {
        ...validAsset, status: 'Allocated'
    });

    assert.ok(result.data.errors.some(error => error.field === 'status'));
});

test('Protected history field is rejected during creation', async () => {
    await expectRejected('POST', '/assets', {
        ...validAsset, history: []
    });
});

test('Valid asset update request is accepted', async () => {
    const result = await request('PATCH', `/assets/${validId}`, {
        location: 'Research Lab',
        purchaseCost: 68000
    });

    assert.equal(result.status, 200);
});

test('Direct status modification is rejected', async () => {
    await expectRejected('PATCH', `/assets/${validId}`, {
        status: 'Retired'
    });
});

test('Direct assignee modification is rejected', async () => {
    await expectRejected('PATCH', `/assets/${validId}`, {
        assignedTo: 'Unauthorized Employee'
    });
});

test('Direct history modification is rejected', async () => {
    await expectRejected('PATCH', `/assets/${validId}`, {
        history: []
    });
});

test('Invalid MongoDB asset ID is rejected', async () => {
    await expectRejected('GET', '/assets/invalid-id');
});

test('Valid MongoDB asset ID is accepted', async () => {
    const result = await request('GET', `/assets/${validId}`);
    assert.equal(result.status, 200);
});

test('Valid allocation request is accepted', async () => {
    const result = await request(
        'PATCH',
        `/assets/${validId}/allocate`,
        { assignedTo: 'Test Employee' }
    );

    assert.equal(result.status, 200);
});

test('Missing allocation assignee is rejected', async () => {
    await expectRejected(
        'PATCH', `/assets/${validId}/allocate`, {}
    );
});

test('Whitespace-only allocation assignee is rejected', async () => {
    await expectRejected(
        'PATCH',
        `/assets/${validId}/allocate`,
        { assignedTo: '   ' }
    );
});

test('Valid inventory query is accepted', async () => {
    const result = await request(
        'GET',
        '/assets?page=1&limit=10&status=Available&sortBy=name&sortOrder=asc'
    );

    assert.equal(result.status, 200);
});

test('Invalid page number is rejected', async () => {
    await expectRejected('GET', '/assets?page=0');
});

test('Excessive pagination limit is rejected', async () => {
    await expectRejected('GET', '/assets?limit=101');
});

test('Invalid status filter is rejected', async () => {
    await expectRejected('GET', '/assets?status=Unknown');
});

test('Invalid category filter is rejected', async () => {
    await expectRejected('GET', '/assets?category=Unknown');
});

test('Invalid condition filter is rejected', async () => {
    await expectRejected('GET', '/assets?condition=Unknown');
});

test('Invalid sorting field is rejected', async () => {
    await expectRejected('GET', '/assets?sortBy=password');
});

test('Invalid sorting direction is rejected', async () => {
    await expectRejected('GET', '/assets?sortOrder=random');
});

test('Validation errors contain structured field information', async () => {
    const result = await expectRejected('POST', '/assets', {
        ...validAsset,
        category: 'Invalid'
    });

    assert.equal(result.data.message, 'Request validation failed');
    assert.ok(Array.isArray(result.data.errors));
    assert.ok(result.data.errors.some(error =>
        error.field === 'category'
    ));
});


test('All supported sorting fields are accepted', async () => {
    for (const field of require('../utils/constants').ASSET_SORT_FIELDS) {
        const result = await request('GET', `/assets?sortBy=${field}`);
        assert.equal(result.status, 200, field);
    }
});

test('Empty purchase date is normalized to null', async () => {
    const result = await request('POST', '/assets', {
        ...validAsset,
        purchaseDate: ''
    });

    assert.equal(result.status, 200);
    assert.equal(result.data.body.purchaseDate, null);
});

test('Null purchase date is accepted', async () => {
    const result = await request('POST', '/assets', {
        ...validAsset,
        purchaseDate: null
    });

    assert.equal(result.status, 200);
    assert.equal(result.data.body.purchaseDate, null);
});

test('Empty purchase cost is normalized to zero', async () => {
    const result = await request('POST', '/assets', {
        ...validAsset,
        purchaseCost: ''
    });

    assert.equal(result.status, 200);
    assert.equal(result.data.body.purchaseCost, 0);
});

test('Null purchase cost is normalized to zero', async () => {
    const result = await request('POST', '/assets', {
        ...validAsset,
        purchaseCost: null
    });

    assert.equal(result.status, 200);
    assert.equal(result.data.body.purchaseCost, 0);
});

test('Omitted optional fields remain omitted during update', async () => {
    const result = await request('PATCH', `/assets/${validId}`, {
        location: 'Updated Lab'
    });

    assert.equal(result.status, 200);
    assert.equal(Object.hasOwn(result.data.body, 'purchaseDate'), false);
    assert.equal(Object.hasOwn(result.data.body, 'purchaseCost'), false);
});

test('Multiple protected fields return structured errors', async () => {
    const result = await expectRejected('POST', '/assets', {
        ...validAsset,
        status: 'Allocated',
        history: []
    });

    assert.ok(Array.isArray(result.data.errors));
    assert.ok(result.data.errors.some(error => error.field === 'status'));
    assert.ok(result.data.errors.some(error => error.field === 'history'));
});
