import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Generate a JWT
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );
};

// Configure secure authentication cookie
const cookieOptions = {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'ture',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
};

// Register a new user
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists.',
            });
        }

        // Public registration always creates a regular user
        const user = await User.create({
            name,
            email,
            password,
            role: 'user',
        });

        const token = generateToken(user._id);

        res.cookie('token', token, cookieOptions);

        return res.status(201).json({
            success: true,
            message: 'Account created successfully.',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists.',
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to create account.',
        });
    }
};

// Log in an existing user
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+password');

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.',
            });
        }

        const token = generateToken(user._id);

        res.cookie('token', token, cookieOptions);

        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Unable to log in.',
        });
    }
};

// Log out the current user
export const logout = (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.COOKIE_SECURE === 'true',
        sameSite: 'lax',
        path: '/',
    });

    return res.status(200).json({
        success: true,
        message: 'Logout successful.',
    });
};

// Get the authenticated user's profile
export const getMe = (req, res) => {
    return res.status(200).json({
        success: true,
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role,
        },
    });
};
