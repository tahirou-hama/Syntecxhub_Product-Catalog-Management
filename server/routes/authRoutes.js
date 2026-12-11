import express from 'express';
import {
    register,
    login,
    logout,
    getMe,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';
import {
    registerValidator,
    loginValidator,
} from '../validators/authValidator.js';

const router = express.Router();

// Public authentication routes
router.post('/register', registerValidator, validateRequest, register);
router.post('/login', loginValidator, validateRequest, login);

// Protected authentication route
router.get('/me', protect, getMe);

//Logout route
router.post('/logout', logout);

export default router;