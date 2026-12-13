import express from 'express';

import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';

import { protect, authorize } from '../middleware/authMiddleware.js';

import {
  createCategoryValidator,
  updateCategoryValidator,
} from '../validators/categoryValidator.js';

import validateRequest from '../middleware/validateRequest.js';

const router = express.Router();

// Public routes.
router.get('/', getCategories);
router.get('/:id', getCategoryById);

// Admin-only routes.
router.post(
  '/',
  protect,
  authorize('admin'),
  createCategoryValidator,
  validateRequest,
  createCategory,
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  updateCategoryValidator,
  validateRequest,
  updateCategory,
);

router.delete(
  '/:id',
  protect,
  authorize('admin'),
  deleteCategory,
);

export default router;
