import { body } from 'express-validator';

import Category from '../models/Category.js';

// Check whether a category exists (case-insensitive).
const validateCategoryExists = async (value) => {
    const category = await Category.findOne({
        name: value,
    }).collation({
        locale: 'en',
        strength: 2,
    });

    if (!category) {
        throw new Error('Selected category does not exist.');
    }

    return true;
};

// Validate fields when creating a product.
export const createProductValidator = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Product name is required.')
        .bail()
        .isLength({ max: 120 })
        .withMessage('Product name cannot exceed 120 characters.'),

    body('description')
        .trim()
        .notEmpty()
        .withMessage('Product description is required.')
        .bail()
        .isLength({ max: 2000 })
        .withMessage('Description cannot exceed 2000 characters.'),

    body('category')
        .trim()
        .notEmpty()
        .withMessage('Product category is required.')
        .bail()
        .isLength({ max: 60 })
        .withMessage('Category cannot exceed 60 characters.')
        .bail()
        .custom(validateCategoryExists),

    body('price')
        .notEmpty()
        .withMessage('Product price is required.')
        .bail()
        .isFloat({ gt: 0 })
        .withMessage('Price must be greater than zero.')
        .toFloat(),

    body('stock')
        .notEmpty()
        .withMessage('Stock quantity is required.')
        .bail()
        .isInt({ min: 0 })
        .withMessage('Stock must be a non-negative whole number.')
        .toInt(),

    body('image')
        .optional()
        .custom((value) => {
            if (value === '') return true;

            if (
                typeof value !== 'string' ||
                !/^https?:\/\/.+/i.test(value)
            ) {
                throw new Error('Image must be a valid HTTP or HTTPS URL.');
            }

            return true;
        })
        .trim(),
];

// Validate only the fields supplied when updating a product.
export const updateProductValidator = [
    body('name')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Product name cannot be empty.')
        .bail()
        .isLength({ max: 120 })
        .withMessage('Product name cannot exceed 120 characters.'),

    body('description')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Product description cannot be empty.')
        .bail()
        .isLength({ max: 2000 })
        .withMessage('Description cannot exceed 2000 characters.'),

    body('category')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Product category cannot be empty.')
        .bail()
        .isLength({ max: 60 })
        .withMessage('Category cannot exceed 60 characters.')
        .bail()
        .custom(validateCategoryExists),

    body('price')
        .optional()
        .isFloat({ gt: 0 })
        .withMessage('Price must be greater than zero.')
        .toFloat(),

    body('stock')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Stock must be a non-negative whole number.')
        .toInt(),

    body('image')
        .optional()
        .custom((value) => {
            if (value === '') return true;

            if (
                typeof value !== 'string' ||
                !/^https?:\/\/.+/i.test(value)
            ) {
                throw new Error('Image must be a valid HTTP or HTTPS URL.');
            }

            return true;
        })
        .trim(),
];
