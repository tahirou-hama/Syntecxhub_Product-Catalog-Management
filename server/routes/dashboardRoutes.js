import express from 'express';

import { getDashboardStats } from '../controllers/dashboardController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Dashboard statistics are available to administrators only.
router.get('/stats', protect, authorize('admin'), getDashboardStats);

export default router;