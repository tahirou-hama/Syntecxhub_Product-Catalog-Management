import { body } from 'express-validator';

export const registerValidator = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name is required.')
        .isLength({ max: 80 })
        .withMessage('Name canot exceed 80 characters.'),

    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required.')
        .isEmail()
        .withMessage('Please provide a valid email address.')
        .normalizeEmail(),
    
    body('password')
        .isString()
        .withMessage('Password must be a string.')
        .isLength({ min: 8, max: 128 })
        .withMessage('Password must contain between 8 and 128 characters.'),
];

export const loginValidator = [
    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required.')
        .isEmail()
        .withMessage('Please provide a valid email address.')
        .normalizeEmail(),

    body('password')
        .isString()
        .withMessage('Password is required.')
        .notEmpty()
        .withMessage('Password is required.'),
];