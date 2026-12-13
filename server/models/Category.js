import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Category name is required.'],
            trim: true,
            maxlength: [60, 'Category name cannot exceed 60 characters.'],
        },

        description: {
            type: String,
            trim: true,
            maxlength: [500, 'Category description cannot exceed 500 characters.'],
            default: '',
        },
    },
    {
        timestamps: true,
    },
);

// Enforce case-insensitive uniqueness.
categorySchema.index(
    { name: 1 },
    {
        unique: true,
        collation: { locale: 'en', strength: 2 },
    },
);

const Category = mongoose.model('Category', categorySchema);

export default Category;