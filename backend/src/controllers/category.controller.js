import {
    createCategoryService,
    getAllCategoriesService,
    getCategoryByIdService,
    updateCategoryService,
    deleteCategoryService
} from "../services/category.service.js";

export const createCategoryController = async (req, res) => {
    try {
        const category = await createCategoryService(req.body);

        return res.status(201).json({
            success: true,
            message: "Category created successfully",
            category
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllCategoriesController = async (req, res) => {
    try {
        const categories = await getAllCategoriesService();

        return res.status(200).json({
            success: true,
            categories
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getCategoryByIdController = async (req, res) => {
    try {
        const category = await getCategoryByIdService(req.params.id);

        return res.status(200).json({
            success: true,
            category
        });
    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

export const updateCategoryController = async (req, res) => {
    try {
        const category = await updateCategoryService(
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Category updated successfully",
            category
        });
    } catch (error) {
        const statusCode = error.message === "Category not found" ? 404 : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteCategoryController = async (req, res) => {
    try {
        const category = await deleteCategoryService(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully",
            category
        });
    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};