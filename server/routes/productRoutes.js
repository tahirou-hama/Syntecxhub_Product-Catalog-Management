import express from 'express';

import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
} from '../controllers/productController.js';

import { protect, authorize } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';

import {
    createProductValidator,
    updateProductValidator,
} from '../validators/productValidator.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/:id', getProductById);

// Admin-only routes
router.post(
    '/',
    protect,
    authorize('admin'),
    createProductValidator,
    validateRequest,
    createProduct
);

router.put(
    '/:id',
    protect,
    authorize('admin'),
    updateProductValidator,
    validateRequest,
    updateProduct
);

router.delete(
    '/:id',
    protect,
    authorize('admin'),
    deleteProduct
);

export default router;