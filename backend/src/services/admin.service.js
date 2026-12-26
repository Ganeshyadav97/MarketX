
import mongoose from "mongoose";

import User from "../models/userSchema.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import Seller from "../models/sellerSchema.js";



// USER MANAGEMENT


// Get all users with pagination, search and filters
export const getAllUsersService = async (filters) => {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
    const skip = (page - 1) * limit;

    const query = {};

    if (filters.search) {
        const search = filters.search.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        query.$or = [
            { firstName: { $regex: search, $options: "i" } },
            { lastName: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } }
        ];
    }

    if (filters.role) {
        query.role = filters.role;
    }

    if (filters.isActive !== undefined) {
        query.isActive = filters.isActive === "true";
    }

    const [users, totalUsers] = await Promise.all([
        User.find(query)
            .select("-password -refreshToken")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        User.countDocuments(query)
    ]);

    return {
        users,
        pagination: {
            totalUsers,
            currentPage: page,
            totalPages: Math.ceil(totalUsers / limit),
            limit
        }
    };
};


// Get a single user by ID
export const getUserByIdService = async (userId) => {
    if (!mongoose.isValidObjectId(userId)) {
        throw new Error("Invalid user ID");
    }

    const user = await User.findById(userId)
        .select("-password -refreshToken");

    if (!user) {
        throw new Error("User not found");
    }

    return user;
};


// Activate or deactivate a user
export const updateUserStatusService = async (
    userId,
    adminId,
    isActive
) => {
    if (!mongoose.isValidObjectId(userId)) {
        throw new Error("Invalid user ID");
    }

    // Prevent admin from deactivating their own account
    if (String(userId) === String(adminId) && isActive === false) {
        throw new Error("You cannot deactivate your own account");
    }

    const user = await User.findByIdAndUpdate(
        userId,
        { isActive },
        {
            returnDocument: "after",
            runValidators: true
        }
    ).select("-password -refreshToken");

    if (!user) {
        throw new Error("User not found");
    }

    return user;
};


// ADMIN PRODUCT MANAGEMENT


// Get all products with pagination and filters
export const getAllAdminProductsService = async (filters) => {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
    const skip = (page - 1) * limit;

    const query = {
        isDeleted: { $ne: true }
    };

    if (filters.search) {
        const search = filters.search.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        query.name = {
            $regex: search,
            $options: "i"
        };
    }

    if (filters.status) {
        query.status = filters.status;
    }

    if (filters.sellerId) {
        query.sellerId = filters.sellerId;
    }

    const [products, totalProducts] = await Promise.all([
        Product.find(query)
            .populate("category")
            .populate("sellerId")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        Product.countDocuments(query)
    ]);

    return {
        products,
        pagination: {
            totalProducts,
            currentPage: page,
            totalPages: Math.ceil(totalProducts / limit),
            limit
        }
    };
};


// Update product status by admin
export const updateAdminProductStatusService = async (
    productId,
    status
) => {
    const product = await Product.findOne({
        _id: productId,
        isDeleted: { $ne: true }
    });

    if (!product) {
        throw new Error("Product not found");
    }

    product.status = status;
    await product.save();

    return product;
};


// Soft-delete product by admin
export const deleteAdminProductService = async (productId) => {
    const product = await Product.findOne({
        _id: productId,
        isDeleted: { $ne: true }
    });

    if (!product) {
        throw new Error("Product not found");
    }

    product.isDeleted = true;
    product.status = "INACTIVE";

    await product.save();

    return product;
};

export const updateAdminProductFeaturedService = async (
    productId,
    isFeatured
) => {
    if (!mongoose.isValidObjectId(productId)) {
        throw new Error("Invalid product ID");
    }

    if (typeof isFeatured !== "boolean") {
        throw new Error("isFeatured must be a boolean");
    }

    const product = await Product.findOne({
        _id: productId,
        isDeleted: { $ne: true }
    });

    if (!product) {
        throw new Error("Product not found");
    }

    product.isFeatured = isFeatured;
    await product.save();

    return product;
};

// ADMIN ORDER MANAGEMENT


// Get all orders with pagination and filters
export const getAllAdminOrdersService = async (filters) => {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
    const skip = (page - 1) * limit;

    const query = {};

    if (filters.status) {
        query.orderStatus = filters.status;
    }

    if (filters.paymentStatus) {
        query.paymentStatus = filters.paymentStatus;
    }

    if (filters.userId) {
        query.userId = filters.userId;
    }

    const [orders, totalOrders] = await Promise.all([
        Order.find(query)
            .populate("userId", "firstName lastName email")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        Order.countDocuments(query)
    ]);

    return {
        orders,
        pagination: {
            totalOrders,
            currentPage: page,
            totalPages: Math.ceil(totalOrders / limit),
            limit
        }
    };
};


// Get individual order details
export const getAdminOrderByIdService = async (orderId) => {
    if (!mongoose.isValidObjectId(orderId)) {
        throw new Error("Invalid order ID");
    }

    const order = await Order.findById(orderId)
        .populate("userId", "firstName lastName email");

    if (!order) {
        throw new Error("Order not found");
    }

    return order;
};


// ADMIN DASHBOARD STATISTICS


export const getAdminDashboardStatsService = async () => {
    const [
        totalUsers,
        totalSellers,
        pendingSellers,
        totalProducts,
        totalOrders,
        revenueResult
    ] = await Promise.all([
        User.countDocuments(),

        Seller.countDocuments(),

        Seller.countDocuments({
            status: "PENDING"
        }),

        Product.countDocuments({
            isDeleted: { $ne: true }
        }),

        Order.countDocuments(),

        Order.aggregate([
            {
                $match: {
                    paymentStatus: "PAID"
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: {
                        $sum: "$totalAmount"
                    }
                }
            }
        ])
    ]);

    const totalRevenue = revenueResult.length > 0
        ? revenueResult[0].totalRevenue
        : 0;

    return {
        totalUsers,
        totalSellers,
        pendingSellers,
        totalProducts,
        totalOrders,
        totalRevenue
    };
};
