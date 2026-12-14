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
import Product from '../models/Product.js';
import Category from '../models/Category.js';

const adminEmail = 'product.admin.test@example.com';
const userEmail = 'product.user.test@example.com';
const categoryName = 'Integration Test Electronics';

const adminCredentials = {
    name: 'Product Test Admin',
    email: adminEmail,
    password: 'AdminTestPassword123!',
};

const userCredentials = {
    name: 'Product Test User',
    email: userEmail,
    password: 'UserTestPassword123!',
};

const productData = {
    name: 'Integration Test Laptop',
    description: 'Laptop created by automated integration tests.',
    category: categoryName,
    price: 899.99,
    stock: 15,
    image: 'https://example.com/test-laptop.jpg',
};

const adminAgent = request.agent(app);
const userAgent = request.agent(app);

let productId;

describe('Product API Integration Tests', () => {
    before(async () => {
        await connectDB();

        // Remove only records belonging to this test suite.
        await Product.deleteMany({ category: categoryName });
        await Category.deleteOne({ name: categoryName });
        await User.deleteMany({
            email: { $in: [adminEmail, userEmail] },
        });

        await Category.create({
            name: categoryName,
            description: 'Category used for automated product tests.',
        });

        await User.create({
            ...adminCredentials,
            role: 'admin',
        });

        await User.create({
            ...userCredentials,
            role: 'user',
        });

        // Authenticate the administrator.
        const adminLogin = await adminAgent
            .post('/api/auth/login')
            .send({
                email: adminEmail,
                password: adminCredentials.password,
            });

        assert.equal(adminLogin.status, 200);

        // Authenticate the regular user.
        const userLogin = await userAgent
            .post('/api/auth/login')
            .send({
                email: userEmail,
                password: userCredentials.password,
            });

        assert.equal(userLogin.status, 200);
    });

    after(async () => {
        try {
            if (mongoose.connection.readyState === 1) {
                await Product.deleteMany({ category: categoryName });
                await Category.deleteOne({ name: categoryName });

                await User.deleteMany({
                    email: { $in: [adminEmail, userEmail] },
                });
            }
        } finally {
            await mongoose.disconnect();
        }
    });

    it('should reject product creation without authentication', async () => {
        const response = await request(app)
            .post('/api/products')
            .send(productData);

        assert.equal(response.status, 401);
        assert.equal(response.body.success, false);
    });

    it('should reject product creation by a regular user', async () => {
        const response = await userAgent
            .post('/api/products')
            .send(productData);

        assert.equal(response.status, 403);
        assert.equal(response.body.success, false);
    });

    it('should create a product as an administrator', async () => {
        const response = await adminAgent
            .post('/api/products')
            .send(productData);

        assert.equal(response.status, 201);
        assert.equal(response.body.success, true);
        assert.equal(response.body.product.name, productData.name);
        assert.equal(response.body.product.category, categoryName);
        assert.equal(response.body.product.currency, 'USD');

        productId = response.body.product._id;

        assert.ok(productId);
    });

    it('should reject product creation with invalid data', async () => {
        const response = await adminAgent
            .post('/api/products')
            .send({
                ...productData,
                name: '',
                price: -10,
                stock: 1.5,
            });

        assert.equal(response.status, 400);
        assert.equal(response.body.success, false);
        assert.ok(response.body.errors.length > 0);
    });

    it('should reject product creation with a nonexistent category', async () => {
        const response = await adminAgent
            .post('/api/products')
            .send({
                ...productData,
                name: 'Invalid Category Product',
                category: 'Nonexistent Test Category',
            });

        assert.equal(response.status, 400);
        assert.equal(response.body.success, false);
    });

    it('should list products publicly', async () => {
        const response = await request(app)
            .get('/api/products');

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);
        assert.ok(Array.isArray(response.body.products));
        assert.ok(
            response.body.products.some(
                (product) => product._id === productId,
            ),
        );
    });

    it('should search products by name', async () => {
        const response = await request(app)
            .get('/api/products')
            .query({ search: 'Integration Test Laptop' });

        assert.equal(response.status, 200);
        assert.equal(response.body.totalProducts, 1);
        assert.equal(response.body.products[0].name, productData.name);
    });

    it('should filter products by category', async () => {
        const response = await request(app)
            .get('/api/products')
            .query({ category: categoryName });

        assert.equal(response.status, 200);
        assert.equal(response.body.totalProducts, 1);
        assert.equal(response.body.products[0].category, categoryName);
    });

    it('should support pagination', async () => {
        const response = await request(app)
            .get('/api/products')
            .query({ page: 1, limit: 1 });

        assert.equal(response.status, 200);
        assert.equal(response.body.pagination.currentPage, 1);
        assert.equal(response.body.pagination.pageSize, 1);
        assert.equal(response.body.products.length, 1);
    });

    it('should reject invalid pagination parameters', async () => {
        const response = await request(app)
            .get('/api/products')
            .query({ page: 0, limit: 10 });

        assert.equal(response.status, 400);
        assert.equal(response.body.success, false);
    });

    it('should reject invalid sorting parameters', async () => {
        const response = await request(app)
            .get('/api/products')
            .query({ sortBy: 'password', order: 'desc' });

        assert.equal(response.status, 400);
        assert.equal(response.body.success, false);
    });

    it('should retrieve a product by ID', async () => {
        const response = await request(app)
            .get(`/api/products/${productId}`);

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);
        assert.equal(response.body.product._id, productId);
    });

    it('should reject an invalid product ID', async () => {
        const response = await request(app)
            .get('/api/products/invalid-id');

        assert.equal(response.status, 400);
        assert.equal(response.body.success, false);
    });

    it('should return 404 for a nonexistent product', async () => {
        const nonexistentId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .get(`/api/products/${nonexistentId}`);

        assert.equal(response.status, 404);
        assert.equal(response.body.success, false);
    });

    it('should reject product updates by a regular user', async () => {
        const response = await userAgent
            .put(`/api/products/${productId}`)
            .send({ price: 799.99 });

        assert.equal(response.status, 403);
        assert.equal(response.body.success, false);
    });

    it('should update a product as an administrator', async () => {
        const response = await adminAgent
            .put(`/api/products/${productId}`)
            .send({
                price: 799.99,
                stock: 20,
            });

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);
        assert.equal(response.body.product.price, 799.99);
        assert.equal(response.body.product.stock, 20);
    });

    it('should reject updates without valid product fields', async () => {
        const response = await adminAgent
            .put(`/api/products/${productId}`)
            .send({});

        assert.equal(response.status, 400);
        assert.equal(response.body.success, false);
    });

    it('should reject deletion by a regular user', async () => {
        const response = await userAgent
            .delete(`/api/products/${productId}`);

        assert.equal(response.status, 403);
        assert.equal(response.body.success, false);
    });

    it('should delete a product as an administrator', async () => {
        const response = await adminAgent
            .delete(`/api/products/${productId}`);

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);

        const deletedProduct = await Product.findById(productId);

        assert.equal(deletedProduct, null);
    });

    it('should return 404 when retrieving a deleted product', async () => {
        const response = await request(app)
            .get(`/api/products/${productId}`);

        assert.equal(response.status, 404);
        assert.equal(response.body.success, false);
    });
});
