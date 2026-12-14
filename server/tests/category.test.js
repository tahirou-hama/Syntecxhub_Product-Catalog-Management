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

const adminEmail = 'category.admin.test@example.com';
const userEmail = 'category.user.test@example.com';

const initialCategoryName = 'Category Integration Electronics';
const renamedCategoryName = 'Category Integration Technology';
const duplicateCategoryName = 'Category Integration Duplicate';
const emptyCategoryName = 'Category Integration Empty';

const adminCredentials = {
    name: 'Category Test Admin',
    email: adminEmail,
    password: 'AdminTestPassword123!',
};

const userCredentials = {
    name: 'Category Test User',
    email: userEmail,
    password: 'UserTestPassword123!',
};

const adminAgent = request.agent(app);
const userAgent = request.agent(app);

let categoryId;
let duplicateCategoryId;
let productId;
let emptyCategoryId;

describe('Category API Integration Tests', () => {
    before(async () => {
        await connectDB();

        // Remove only records belonging to this test suite.
        await Product.deleteMany({
            category: {
                $in: [
                    initialCategoryName,
                    renamedCategoryName,
                    duplicateCategoryName,
                    emptyCategoryName,
                ],
            },
        });

        await Category.deleteMany({
            name: {
                $in: [
                    initialCategoryName,
                    renamedCategoryName,
                    duplicateCategoryName,
                    emptyCategoryName,
                ],
            },
        });

        await User.deleteMany({
            email: { $in: [adminEmail, userEmail] },
        });

        // Create the administrator and regular user.
        await User.create({
            ...adminCredentials,
            role: 'admin',
        });

        await User.create({
            ...userCredentials,
            role: 'user',
        });

        // Create the initial category.
        const category = await Category.create({
            name: initialCategoryName,
            description: 'Category used for automated integration tests.',
        });

        categoryId = category._id.toString();

        // Create another category for duplicate-name testing.
        const duplicateCategory = await Category.create({
            name: duplicateCategoryName,
            description: 'Another category used for integration tests.',
        });

        duplicateCategoryId = duplicateCategory._id.toString();

        // Create a product associated with the initial category.
        const product = await Product.create({
            name: 'Category Integration Test Product',
            description: 'Product used to test category relationships.',
            category: initialCategoryName,
            price: 499.99,
            stock: 10,
            image: 'https://example.com/category-test-product.jpg',
        });

        productId = product._id.toString();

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
                await Product.deleteMany({
                    category: {
                        $in: [
                            initialCategoryName,
                            renamedCategoryName,
                            duplicateCategoryName,
                            emptyCategoryName,
                        ],
                    },
                });

                await Category.deleteMany({
                    name: {
                        $in: [
                            initialCategoryName,
                            renamedCategoryName,
                            duplicateCategoryName,
                            emptyCategoryName,
                        ],
                    },
                });

                await User.deleteMany({
                    email: { $in: [adminEmail, userEmail] },
                });
            }
        } finally {
            await mongoose.disconnect();
        }
    });

    it('should list categories publicly', async () => {
        const response = await request(app)
            .get('/api/categories');

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);
        assert.ok(Array.isArray(response.body.categories));

        assert.ok(
            response.body.categories.some(
                (category) => category._id === categoryId,
            ),
        );
    });

    it('should retrieve a category by ID publicly', async () => {
        const response = await request(app)
            .get(`/api/categories/${categoryId}`);

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);
        assert.equal(response.body.category._id, categoryId);
        assert.equal(
            response.body.category.name,
            initialCategoryName,
        );
    });

    it('should reject an invalid category ID', async () => {
        const response = await request(app)
            .get('/api/categories/invalid-id');

        assert.equal(response.status, 400);
        assert.equal(response.body.success, false);
    });

    it('should return 404 for a nonexistent category', async () => {
        const nonexistentId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .get(`/api/categories/${nonexistentId}`);

        assert.equal(response.status, 404);
        assert.equal(response.body.success, false);
    });

    it('should reject category creation without authentication', async () => {
        const response = await request(app)
            .post('/api/categories')
            .send({
                name: 'Unauthorized Test Category',
            });

        assert.equal(response.status, 401);
        assert.equal(response.body.success, false);
    });

    it('should reject category creation by a regular user', async () => {
        const response = await userAgent
            .post('/api/categories')
            .send({
                name: 'User Created Test Category',
            });

        assert.equal(response.status, 403);
        assert.equal(response.body.success, false);
    });

    it('should create a category as an administrator', async () => {
        const response = await adminAgent
            .post('/api/categories')
            .send({
                name: emptyCategoryName,
                description: 'Category created by integration tests.',
            });

        assert.equal(response.status, 201);
        assert.equal(response.body.success, true);
        assert.equal(response.body.category.name, emptyCategoryName);
        assert.equal(
            response.body.category.description,
            'Category created by integration tests.',
        );

        emptyCategoryId = response.body.category._id;

        assert.ok(emptyCategoryId);
    });

    it('should reject category creation with an empty name', async () => {
        const response = await adminAgent
            .post('/api/categories')
            .send({
                name: '   ',
            });

        assert.equal(response.status, 400);
        assert.equal(response.body.success, false);
    });

    it('should reject category names exceeding 60 characters', async () => {
        const response = await adminAgent
            .post('/api/categories')
            .send({
                name: 'A'.repeat(61),
            });

        assert.equal(response.status, 400);
        assert.equal(response.body.success, false);
    });

    it('should reject category descriptions exceeding 500 characters', async () => {
        const response = await adminAgent
            .post('/api/categories')
            .send({
                name: 'Invalid Description Test Category',
                description: 'A'.repeat(501),
            });

        assert.equal(response.status, 400);
        assert.equal(response.body.success, false);
    });

    it('should reject duplicate category names regardless of case', async () => {
        const response = await adminAgent
            .post('/api/categories')
            .send({
                name: duplicateCategoryName.toUpperCase(),
            });

        assert.equal(response.status, 409);
        assert.equal(response.body.success, false);
    });

    it('should reject category updates without authentication', async () => {
        const response = await request(app)
            .put(`/api/categories/${categoryId}`)
            .send({
                description: 'Unauthorized update.',
            });

        assert.equal(response.status, 401);
        assert.equal(response.body.success, false);
    });

    it('should reject category updates by a regular user', async () => {
        const response = await userAgent
            .put(`/api/categories/${categoryId}`)
            .send({
                description: 'Unauthorized update.',
            });

        assert.equal(response.status, 403);
        assert.equal(response.body.success, false);
    });

    it('should reject updates without valid category fields', async () => {
        const response = await adminAgent
            .put(`/api/categories/${categoryId}`)
            .send({});

        assert.equal(response.status, 400);
        assert.equal(response.body.success, false);
    });

    it('should reject category updates with an empty name', async () => {
        const response = await adminAgent
            .put(`/api/categories/${categoryId}`)
            .send({
                name: '   ',
            });

        assert.equal(response.status, 400);
        assert.equal(response.body.success, false);
    });

    it('should reject updating a category with a duplicate name', async () => {
        const response = await adminAgent
            .put(`/api/categories/${categoryId}`)
            .send({
                name: duplicateCategoryName.toUpperCase(),
            });

        assert.equal(response.status, 409);
        assert.equal(response.body.success, false);
    });

    it('should rename a category and update associated products', async () => {
        const response = await adminAgent
            .put(`/api/categories/${categoryId}`)
            .send({
                name: renamedCategoryName,
                description: 'Updated integration test category.',
            });

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);
        assert.equal(response.body.category.name, renamedCategoryName);

        const updatedProduct = await Product.findById(productId);

        assert.ok(updatedProduct);
        assert.equal(updatedProduct.category, renamedCategoryName);
    });

    it('should reject category deletion without authentication', async () => {
        const response = await request(app)
            .delete(`/api/categories/${duplicateCategoryId}`);

        assert.equal(response.status, 401);
        assert.equal(response.body.success, false);
    });

    it('should reject category deletion by a regular user', async () => {
        const response = await userAgent
            .delete(`/api/categories/${duplicateCategoryId}`);

        assert.equal(response.status, 403);
        assert.equal(response.body.success, false);
    });

    it('should prevent deleting a category that is still in use', async () => {
        const response = await adminAgent
            .delete(`/api/categories/${categoryId}`);

        assert.equal(response.status, 409);
        assert.equal(response.body.success, false);
        assert.equal(response.body.productCount, 1);

        const existingCategory = await Category.findById(categoryId);

        assert.ok(existingCategory);
    });

    it('should reject deletion with an invalid category ID', async () => {
        const response = await adminAgent
            .delete('/api/categories/invalid-id');

        assert.equal(response.status, 400);
        assert.equal(response.body.success, false);
    });

    it('should delete a category when no products use it', async () => {
        const response = await adminAgent
            .delete(`/api/categories/${emptyCategoryId}`);

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);

        const deletedCategory = await Category.findById(emptyCategoryId);

        assert.equal(deletedCategory, null);
    });

    it('should return 404 when retrieving a deleted category', async () => {
        const response = await request(app)
            .get(`/api/categories/${emptyCategoryId}`);

        assert.equal(response.status, 404);
        assert.equal(response.body.success, false);
    });
});
