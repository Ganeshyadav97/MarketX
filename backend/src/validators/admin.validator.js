
import mongoose from "mongoose";

// Validate user ID
export const validateUserId = (req, res, next) => {
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid user ID"
        });
    }

    next();
};

// Validate user listing filters
export const validateUserFilters = (req, res, next) => {
    const { page, limit, role, isActive } = req.query;

    if (
        page !== undefined &&
        (!Number.isInteger(Number(page)) || Number(page) < 1)
    ) {
        return res.status(400).json({
            success: false,
            message: "Page must be a positive integer"
        });
    }

    if (
        limit !== undefined &&
        (!Number.isInteger(Number(limit)) ||
            Number(limit) < 1 ||
            Number(limit) > 100)
    ) {
        return res.status(400).json({
            success: false,
            message: "Limit must be between 1 and 100"
        });
    }

    if (role && !["CUSTOMER", "SELLER", "ADMIN"].includes(role)) {
        return res.status(400).json({
            success: false,
            message: "Invalid user role"
        });
    }

    if (
        isActive !== undefined &&
        !["true", "false"].includes(isActive)
    ) {
        return res.status(400).json({
            success: false,
            message: "isActive must be true or false"
        });
    }

    next();
};

// Validate account status
export const validateUserStatus = (req, res, next) => {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
        return res.status(400).json({
            success: false,
            message: "isActive must be a boolean value"
        });
    }

    next();
};

// Validate admin product ID
export const validateAdminProductId = (req, res, next) => {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid product ID"
        });
    }

    next();
};

// Validate admin product listing filters
export const validateAdminProductFilters = (req, res, next) => {
    const { page, limit, status, sellerId } = req.query;

    if (
        page !== undefined &&
        (!Number.isInteger(Number(page)) || Number(page) < 1)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid page number"
        });
    }

    if (
        limit !== undefined &&
        (!Number.isInteger(Number(limit)) ||
            Number(limit) < 1 ||
            Number(limit) > 100)
    ) {
        return res.status(400).json({
            success: false,
            message: "Limit must be between 1 and 100"
        });
    }

    if (status && !["ACTIVE", "INACTIVE"].includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Status must be ACTIVE or INACTIVE"
        });
    }

    if (sellerId && !mongoose.isValidObjectId(sellerId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid seller ID"
        });
    }

    next();
};

// Validate admin product status
export const validateAdminProductStatus = (req, res, next) => {
    const { status } = req.body;

    if (!["ACTIVE", "INACTIVE"].includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Status must be ACTIVE or INACTIVE"
        });
    }

    next();
};

// Validate Admin Order ID
export const validateAdminOrderId = (req, res, next) => {
    const { orderId } = req.params;

    if (!mongoose.isValidObjectId(orderId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid order ID"
        });
    }

    next();
};


// Validate Admin Order Filters
export const validateAdminOrderFilters = (req, res, next) => {
    const { page, limit, status, paymentStatus, userId } = req.query;

    const validOrderStatuses = [
        "PLACED",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "CANCELLED"
    ];

    const validPaymentStatuses = [
        "PENDING",
        "PAID",
        "FAILED"
    ];

    if (
        page !== undefined &&
        (!Number.isInteger(Number(page)) || Number(page) < 1)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid page number"
        });
    }

    if (
        limit !== undefined &&
        (!Number.isInteger(Number(limit)) ||
            Number(limit) < 1 ||
            Number(limit) > 100)
    ) {
        return res.status(400).json({
            success: false,
            message: "Limit must be between 1 and 100"
        });
    }

    if (status && !validOrderStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid order status"
        });
    }

    if (
        paymentStatus &&
        !validPaymentStatuses.includes(paymentStatus)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid payment status"
        });
    }

    if (userId && !mongoose.isValidObjectId(userId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid user ID"
        });
    }

    next();
};
