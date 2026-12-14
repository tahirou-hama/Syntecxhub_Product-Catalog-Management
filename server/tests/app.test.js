
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

import app from '../app.js';

describe('Express application', () => {
    it('should return 200 for the health-check endpoint', async () => {
        const response = await request(app)
            .get('/api/health');

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);
        assert.equal(
            response.body.message,
            'product Catalog Management API is running.'
        );
        assert.ok(response.body.timestamp);
    });

    it('should return 404 for an unknown route', async () => {
        const response = await request(app)
            .get('/api/unknown-route');

        assert.equal(response.status, 404);
        assert.equal(response.body.success, false);
        assert.equal(
            response.body.message,
            'Route not found: GET /api/unknown-route'
        );
    });
});
