import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Protect routes that require authentication
export const  protect = async (req, res, next) => {
    try {
        let token;

        // Read JWT from the HTTP-only cookie
        if (req.cookies?.token) {
            token = req.cookies.token;
        }

        // Also support bearer token authentication
        if (!token && req.headers.authorization?.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required. Please log in.',
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'The account associated with this token no longer exists.',
            });
        }

        req.user = user;

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired authentication token.',
        });
    }
};

// Restrict routes to specific roles
export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to perform this action.',
            });
        }

        next();
    };
};