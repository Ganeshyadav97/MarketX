
import {
    getAllUsersService,
    getUserByIdService,
    updateUserStatusService,
    getAllAdminProductsService,
    updateAdminProductStatusService,
    deleteAdminProductService, getAllAdminOrdersService,
    getAdminOrderByIdService,
    getAdminDashboardStatsService,
    updateAdminProductFeaturedService
} from "../services/admin.service.js";

// Get all users
export const getAllUsersController = async (req, res) => {
    try {
        const result = await getAllUsersService(req.query);

        return res.status(200).json({
            success: true,
            message: "Users fetched successfully",
            ...result
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get user by ID
export const getUserByIdController = async (req, res) => {
    try {
        const user = await getUserByIdService(req.params.userId);

        return res.status(200).json({
            success: true,
            message: "User fetched successfully",
            user
        });
    } catch (error) {
        const statusCode = error.message === "User not found" ? 404 : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};

// Activate or deactivate user
export const updateUserStatusController = async (req, res) => {
    try {
        const user = await updateUserStatusService(
            req.params.userId,
            req.user.id,
            req.body.isActive
        );

        return res.status(200).json({
            success: true,
            message: "User status updated successfully",
            user
        });
    } catch (error) {
        let statusCode = 400;

        if (error.message === "User not found") {
            statusCode = 404;
        }

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};

// Get all products
export const getAllAdminProductsController = async (req, res) => {
    try {
        const result = await getAllAdminProductsService(req.query);

        return res.status(200).json({
            success: true,
            message: "Products fetched successfully",
            ...result
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update product status
export const updateAdminProductStatusController = async (req, res) => {
    try {
        const product = await updateAdminProductStatusService(
            req.params.productId,
            req.body.status
        );

        return res.status(200).json({
            success: true,
            message: "Product status updated successfully",
            product
        });
    } catch (error) {
        const statusCode =
            error.message === "Product not found" ? 404 : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};

// Soft-delete product
export const deleteAdminProductController = async (req, res) => {
    try {
        const product = await deleteAdminProductService(
            req.params.productId
        );

        return res.status(200).json({
            success: true,
            message: "Product removed successfully",
            product
        });
    } catch (error) {
        const statusCode =
            error.message === "Product not found" ? 404 : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};

 // Get all orders
export const getAllAdminOrdersController = async (req, res) => {
    try {
        const result = await getAllAdminOrdersService(req.query);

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


// Get order by ID
export const getAdminOrderByIdController = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await getAdminOrderByIdService(orderId);

        return res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        const statusCode =
            error.message === "Order not found" ? 404 : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};

export const getAdminDashboardStatsController = async (req, res) => {
    try {
        const stats = await getAdminDashboardStatsService();

        return res.status(200).json({
            success: true,
            stats
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateAdminProductFeaturedController = async (req, res) => {
    try {
        const { productId } = req.params;
        const { isFeatured } = req.body;

        const product = await updateAdminProductFeaturedService(
            productId,
            isFeatured
        );

        return res.status(200).json({
            success: true,
            message: isFeatured
                ? "Product featured successfully"
                : "Product removed from featured products",
            product
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
