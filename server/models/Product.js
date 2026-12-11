import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Product name is required.'],
            trim: true,
            maxlength: [120, 'Product name cannot exceed 120 characters.'],
        },

        description: {
            type: String,
            required: [true, 'Product description is required.'],
            trim: true,
            maxlength: [2000, 'Description cannot exceed 2000 characters.'],
        },

        category: {
            type: String,
            required: [true, 'Product category is required.'],
            trim: true,
            maxlength: [60, 'Category cannot exceed 60 characters.'],
        },

        price: {
            type: Number,
            required: [true, 'Product price is required.'],
            min: [0.01, 'Price must be greater than zero.'],
        },

        currency: {
            type: String,
            default: 'USD',
            enum: ['USD'],
        },

        stock: {
            type: Number,
            required: [true, 'Stock quantity is required.'],
            min: [0, 'Stock cannot be negative.'],
            validate: {
                validator: Number.isInteger,
                message: 'Stock must be a whole number.',
            },
            default: 0,
        },

        image: {
            type: String,
            trim: true,
            default: '',
            validate: {
                validator: (value) => {
                    if (!value) return true;

                    try {
                        const url = new URL(value);
                        return ['http:', 'https:'].includes(url.protocol);
                    } catch {
                        return false;
                    }
                },
                message: 'Image must be a valid HTTP or HTTPS URL.',
            },
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for common catalog searches
productSchema.index({name: 1});
productSchema.index({category: 1});
productSchema.index({ categroy: 1, price: 1});

const Product = mongoose.model('Product', productSchema);

export default Product;