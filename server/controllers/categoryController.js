import mongoose from 'mongoose';

import Category from '../models/Category.js';
import Product from '../models/Product.js';

// Get all categories (public).
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .collation({ locale: 'en', strength: 2 })
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error('Get categories error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve categories.',
    });
  }
};

// Get one category (public).
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID.',
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    return res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    console.error('Get category error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve category.',
    });
  }
};

// Create a category (admin only).
export const createCategory = async (req, res) => {
  try {
    const { name, description = '' } = req.body;

    const category = await Category.create({
      name,
      description,
    });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A category with this name already exists.',
      });
    }

    console.error('Create category error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to create category.',
    });
  }
};

// Update a category (admin only).
export const updateCategory = async (req, res) => {
  let session;

  try {
    session = await mongoose.startSession();
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID.',
      });
    }

    const allowedFields = ['name', 'description'];

    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([key]) =>
        allowedFields.includes(key),
      ),
    );

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid category fields provided for update.',
      });
    }

    let updatedCategory;

    await session.withTransaction(async () => {
      const category = await Category.findById(id).session(session);

      if (!category) {
        const error = new Error('Category not found.');
        error.statusCode = 404;
        throw error;
      }

      const previousName = category.name;

      Object.assign(category, updates);
      await category.save({ session });

      // Synchronize product category names when renamed.
      if (
        updates.name &&
        updates.name && previousName !== category.name
      ) {
        await Product.updateMany(
          {
            category: {
              $regex: `^${previousName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
              $options: 'i',
            },
          },
          { $set: { category: category.name } },
          { session },
        );
      }

      updatedCategory = category;
    });

    return res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
      category: updatedCategory,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A category with this name already exists.',
      });
    }

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error('Update category error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to update category.',
    });
  } finally {
    if (session) {
    await session.endSession();
    }
  }
};

// Delete a category only when no products use it (admin only).
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID.',
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    const productCount = await Product.countDocuments({
      category: {
        $regex: `^${category.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
        $options: 'i',
      },
    });

    if (productCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete this category because ${productCount} product(s) still use it.`,
        productCount,
      });
    }

    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully.',
    });
  } catch (error) {
    console.error('Delete category error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to delete category.',
    });
  }
};
