
import {
    createProductService,
    getAllProductsService,
    getMyProductsService,
    getProductByIdService,
    getSellerProductByIdService,
    updateProductService,
    deleteProductService,
    updateProductStockService,
    updateProductStatusService,
    getFeaturedProductsService
} from "../services/product.service.js";


// Create Product
export const createProductController = async (req, res) => {
    try {
        const product = await createProductService(req.user.id, req.body);

        return res.status(201).json({
            success: true,
            message: "Product created successfully",
            product
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// Get All Marketplace Products
export const getAllProductsController = async (req, res) => {
    try {
        const result = await getAllProductsService(req.query);

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get Logged-in Seller's Products
export const getMyProductsController = async (req, res) => {
    try {
        const result = await getMyProductsService(
            req.user.id,
            req.query
        );

        return res.status(200).json({
            success: true,
            message: "Your products fetched successfully",
            ...result
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// Get Product By ID
export const getProductByIdController = async (req, res) => {
    try {
        const product = await getProductByIdService(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Product fetched successfully",
            product
        });
    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};


// Update Product
export const updateProductController = async (req, res) => {
    try {
        const product = await updateProductService(
            req.user.id,
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });
    } catch (error) {
        const statusCode =
            error.message === "Product not found" ? 404 :
            error.message.includes("authorized") ? 403 : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};


// Delete Product
export const deleteProductController = async (req, res) => {
    try {
        const product = await deleteProductService(
            req.user.id,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully",
            product
        });
    } catch (error) {
        const statusCode =
            error.message === "Product not found" ? 404 :
            error.message.includes("authorized") ? 403 : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};


// Update Product Stock
export const updateProductStockController = async (req, res) => {
    try {
        const product = await updateProductStockService(
            req.user.id,
            req.params.id,
            req.body.stock
        );

        return res.status(200).json({
            success: true,
            message: "Product stock updated successfully",
            product
        });
    } catch (error) {
        const statusCode =
            error.message === "Product not found" ? 404 :
            error.message.includes("authorized") ? 403 : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};


// Update Product Status
export const updateProductStatusController = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const product = await updateProductStatusService(
            req.user.id,
            id,
            status
        );

        return res.status(200).json({
            success: true,
            message: "Product status updated successfully",
            product
        });
    } catch (error) {
        const statusCode =
            error.message === "Product not found" ? 404 :
            error.message.includes("authorized") ? 403 : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};


// Get Featured Products
export const getFeaturedProductsController = async (req, res) => {
    try {
        const products = await getFeaturedProductsService();

        return res.status(200).json({
            success: true,
            count: products.length,
            products
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch featured products"
        });
    }
};

// Get Seller Product By ID
export const getSellerProductByIdController = async (req, res) => {
    try {
        const product = await getSellerProductByIdService(
            req.params.id,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Seller product fetched successfully",
            product
        });
    } catch (error) {
        const statusCode =
            error.message === "Product not found" ? 404 :
            error.message.includes("authorized") ? 403 : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};