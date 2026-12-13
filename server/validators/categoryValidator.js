import { body } from 'express-validator';

// Validate category creation.
export const createCategoryValidator = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Category name is required.')
        .bail()
        .isLength({ max: 60 })
        .withMessage('Category name cannot exceed 60 characters.'),

    body('description')
        .optional()
        .isString()
        .withMessage('Category description must be a string.')
        .bail()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Category description cannot exceed 500 characters.'),
];

// Validate only supplied fields when updating.
export const updateCategoryValidator = [
    body('name')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Category name cannot be empty.')
        .bail()
        .isLength({ max: 60 })
        .withMessage('Category name cannot exceed 60 characters.'),

    body('description')
        .optional()
        .isString()
        .withMessage('Category description must be a string.')
        .bail()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Category description cannot exceed 500 characters.'),
];