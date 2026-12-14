import mongoose from "mongoose";
import Product from "../models/Product.js";

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Create a product (admin only)
export const createProduct = async (req, res) => {
  try {
    const { name, description, category, price, stock, image } = req.body;

    const product = await Product.create({
      name,
      description,
      category,
      price,
      stock,
      image,
      currency: "USD",
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product,
    });
  } catch (error) {
    console.error("Create product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create product.",
    });
  }
};

// Get all products with search, filtering, sorting, and pagination
export const getProducts = async (req, res) => {
  try {
    const {
      search = "",
      category = "",
      page = "1",
      limit = "10",
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    // Validate pagination parameters
    if (!/^\d+$/.test(page) || !/^\d+$/.test(limit)) {
      return res.status(400).json({
        success: false,
        message: "Page and limit must be positive integers.",
      });
    }

    const currentPage = Number(page);
    const pageSize = Number(limit);

    if (currentPage < 1 || pageSize < 1 || pageSize > 100) {
      return res.status(400).json({
        success: false,
        message: "Page must be at least 1 and limit must be between 1 and 100.",
      });
    }

    // Validate search and category
    if (search.length > 100 || category.length > 60) {
      return res.status(400).json({
        success: false,
        message:
          "Search cannot exceed 100 characters and category cannot exceed 60 characters.",
      });
    }

    // Allow only approved sorting fields
    const allowedSortFields = [
      "name",
      "price",
      "stock",
      "createdAt",
      "updatedAt",
    ];

    if (
      !allowedSortFields.includes(sortBy) ||
      !["asc", "desc"].includes(order)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid sorting field or order.",
      });
    }

    // Build database filters
    const filter = {};

    if (search.trim()) {
      filter.name = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };
    }

    if (category.trim()) {
      filter.category = {
        $regex: `^${escapeRegex(category.trim())}$`,
        $options: "i",
      };
    }

    // Calculate pagination
    const skip = (currentPage - 1) * pageSize;
    const sortOrder = order === "asc" ? 1 : -1;

    // Retrieve products and total count concurrently
    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(pageSize),

      Product.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalProducts / pageSize);

    return res.status(200).json({
      success: true,
      count: products.length,
      totalProducts,
      pagination: {
        currentPage,
        pageSize,
        totalPages,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1 && currentPage <= totalPages,
      },
      products,
    });
  } catch (error) {
    console.error("Get products error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve products.",
    });
  }
};

// Get a single product (public)
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get products error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve product.",
    });
  }
};

// Update a product (admin only)
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "category",
      "price",
      "stock",
      "image",
    ];

    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => allowedFields.includes(key)),
    );

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid product fields provided for update.",
      });
    }

    const product = await Product.findByIdAndUpdate(id, updates, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successFully.",
      product,
    });
  } catch (error) {
    console.error("Update product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update product.",
    });
  }
};

// Delete a product (admin only)
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.error("Delete product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete product.",
    });
  }
};
