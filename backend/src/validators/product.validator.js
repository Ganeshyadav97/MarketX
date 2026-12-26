import mongoose from "mongoose";
import Category from "../models/categorySchema.js";

export const validateProduct = async (req, res, next) => {
    const { name, description, price, category, images, stock } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
            success: false,
            message: "Product name is required"
        });
    }

    if (!description || typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
            success: false,
            message: "Product description is required"
        });
    }

    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
        return res.status(400).json({
            success: false,
            message: "Price must be a positive number"
        });
    }

    if (!category || typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
            success: false,
            message: "Product category is required"
        });
    }

    if (!Array.isArray(images) || images.length === 0 ||
        images.some(image => typeof image !== "string" || !image.trim())) {
        return res.status(400).json({
            success: false,
            message: "At least one valid product image is required"
        });
    }

    if (!Number.isInteger(stock) || stock < 0) {
        return res.status(400).json({
            success: false,
            message: "Stock must be a non-negative integer"
        });
    }
    if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
            success: false,
            message: "Invalid category ID"
        });
    }
    const existingCategory = await Category.findById(category);
    if (!existingCategory) {
        return res.status(400).json({
            success: false,
            message: "Category not found"
        });
    }
    next();
};
export const validateStock = (req, res, next) => {
    const { stock } = req.body;

    if (!Number.isInteger(stock) || stock < 0) {
        return res.status(400).json({
            success: false,
            message: "Stock must be a non-negative integer"
        });
    }

    next();
};
// Validate product status
export const validateProductStatus = (req, res, next) => {
    const { status } = req.body;

    if (!["ACTIVE", "INACTIVE"].includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Status must be ACTIVE or INACTIVE"
        });
    }

    next();
};