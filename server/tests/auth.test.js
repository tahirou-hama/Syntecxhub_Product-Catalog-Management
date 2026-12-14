
import {
    describe,
    it,
    before,
    after,
} from 'node:test';

import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';

import app from '../app.js';
import connectDB from '../config/db.js';
import User from '../models/User.js';

const testEmail = 'catalog.integration@example.com';

const testUser = {
    name: 'Integration Test User',
    email: testEmail,
    password: 'TestPassword123!',
};

const agent = request.agent(app);

describe('Authentication API Integration Tests', () => {
    before(async () => {
        await connectDB();

        // Remove only the dedicated test account.
        await User.deleteOne({ email: testEmail });
    });

    after(async () => {
        try {
            if (mongoose.connection.readyState === 1) {
                await User.deleteOne({ email: testEmail });
            }
        } finally {
            await mongoose.disconnect();
        }
    });

    it('should register a new user successfully', async () => {
        const response = await agent
            .post('/api/auth/register')
            .send({
                ...testUser,
                role: 'admin',
            });

        assert.equal(response.status, 201);
        assert.equal(response.body.success, true);
        assert.equal(response.body.user.email, testEmail);
        assert.equal(response.body.user.role, 'user');

        assert.ok(response.headers['set-cookie']);
    });

    it('should reject duplicate email registration', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send(testUser);

        assert.equal(response.status, 409);
        assert.equal(response.body.success, false);
    });

    it('should log in an existing user successfully', async () => {
        const response = await agent
            .post('/api/auth/login')
            .send({
                email: testEmail,
                password: testUser.password,
            });

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);
        assert.equal(response.body.user.email, testEmail);
        assert.ok(response.headers['set-cookie']);
    });

    it('should reject invalid login credentials', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: testEmail,
                password: 'WrongPassword123!',
            });

        assert.equal(response.status, 401);
        assert.equal(response.body.success, false);
    });

    it('should reject profile access without authentication', async () => {
        const response = await request(app)
            .get('/api/auth/me');

        assert.equal(response.status, 401);
        assert.equal(response.body.success, false);
    });

    it('should return the authenticated user profile', async () => {
        const response = await agent
            .get('/api/auth/me');

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);
        assert.equal(response.body.user.email, testEmail);
        assert.equal(response.body.user.role, 'user');
    });

    it('should log out successfully', async () => {
        const response = await agent
            .post('/api/auth/logout');

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);

        const profileResponse = await agent
            .get('/api/auth/me');

        assert.equal(profileResponse.status, 401);
    });
});
