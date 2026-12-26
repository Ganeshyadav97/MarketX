
import mongoose from "mongoose";

import Cart from "../models/cart.model.js";
import Address from "../models/address.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import Seller from "../models/sellerSchema.js";
import Coupon from "../models/coupon.model.js";
import CouponUsage from "../models/couponUsage.js";

// Allowed order status transitions
const allowedTransitions = {
    PLACED: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PROCESSING", "CANCELLED"],
    PROCESSING: ["SHIPPED", "CANCELLED"],
    SHIPPED: ["OUT_FOR_DELIVERY", "CANCELLED"],
    OUT_FOR_DELIVERY: ["DELIVERED", "CANCELLED"],
    DELIVERED: [],
    CANCELLED: []
};


// 1. PLACE ORDER

export const placeOrderService = async (userId, couponCode = null) => {

    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        // STEP 1: Find customer's cart
        const cart = await Cart.findOne({ userId }).session(session);

        if (!cart || cart.items.length === 0) {
            throw new Error("Your cart is empty");
        }

        // STEP 2: Get selected items
        const selectedItems = cart.items.filter(
            item => item.selected
        );

        if (selectedItems.length === 0) {
            throw new Error("No items selected for checkout");
        }

        // STEP 3: Get default shipping address
        const address = await Address.findOne({
            userId,
            isDefault: true
        }).session(session);

        if (!address) {
            throw new Error("Please add a default shipping address");
        }

        // STEP 4: Validate products and prepare order items
        let subtotal = 0;
        const orderItems = [];
        const sellerFulfillments = new Map();

        for (const item of selectedItems) {

            const product = await Product.findOne({
                _id: item.productId,
                status: "ACTIVE"
            }).session(session);

            if (!product) {
                throw new Error(
                    `Product ${item.productId} is unavailable`
                );
            }

            if (product.stock < item.quantity) {
                throw new Error(
                    `Insufficient stock for ${product.name}`
                );
            }

            if (!product.sellerId) {
                throw new Error(
                    `Seller information missing for product ${product.name}`
                );
            }

            const itemTotal = product.price * item.quantity;

            subtotal += itemTotal;

            orderItems.push({
                productId: product._id,
                sellerId: product.sellerId,
                productName: product.name,
                quantity: item.quantity,
                price: product.price,
                itemTotal
            });

            // Create one fulfillment record per seller
            const sellerId = product.sellerId.toString();

            if (!sellerFulfillments.has(sellerId)) {
                sellerFulfillments.set(sellerId, {
                    sellerId: product.sellerId,
                    status: "PLACED",
                    statusHistory: [
                        {
                            status: "PLACED",
                            updatedBy: userId,
                            note: "Order placed successfully"
                        }
                    ]
                });
            }
        }

        // STEP 5: Validate coupon and calculate discount
        let discount = 0;
        let appliedCouponId = null;
        let appliedCouponCode = null;

        if (couponCode) {

            const normalizedCode = couponCode.trim().toUpperCase();

            const coupon = await Coupon.findOne({
                code: normalizedCode
            }).session(session);

            if (!coupon) {
                throw new Error("Invalid coupon code");
            }

            if (!coupon.isActive) {
                throw new Error("Coupon is inactive");
            }

            if (coupon.expiryDate <= new Date()) {
                throw new Error("Coupon has expired");
            }

            if (
                coupon.usageLimit !== null &&
                coupon.usedCount >= coupon.usageLimit
            ) {
                throw new Error("Coupon usage limit reached");
            }

            if (subtotal < coupon.minOrderAmount) {
                throw new Error(
                    `Minimum order amount is ${coupon.minOrderAmount}`
                );
            }

            const alreadyUsed = await CouponUsage.findOne({
                couponId: coupon._id,
                userId
            }).session(session);

            if (alreadyUsed) {
                throw new Error(
                    "You have already used this coupon"
                );
            }

            if (coupon.discountType === "PERCENTAGE") {

                discount =
                    (subtotal * coupon.discountValue) / 100;

                if (coupon.maxDiscount !== null) {
                    discount = Math.min(
                        discount,
                        coupon.maxDiscount
                    );
                }

            } else {
                discount = coupon.discountValue;
            }

            // Discount cannot exceed subtotal
            discount = Math.min(discount, subtotal);

            appliedCouponId = coupon._id;
            appliedCouponCode = coupon.code;
        }

        // STEP 6: Calculate final amount
        const shippingFee = 0;

        const totalAmount = Math.max(
            0,
            subtotal + shippingFee - discount
        );

        // STEP 7: Create order
        const [order] = await Order.create(
            [
                {
                    userId,
                    items: orderItems,

                    // Seller-wise fulfillment records
                    fulfillments: Array.from(
                        sellerFulfillments.values()
                    ),

                    shippingAddress: {
                        fullName: address.fullName,
                        phone: address.phone,
                        addressLine: address.addressLine,
                        city: address.city,
                        state: address.state,
                        postalCode: address.postalCode,
                        country: address.country
                    },

                    subtotal,
                    shippingFee,
                    discount,

                    couponId: appliedCouponId,
                    couponCode: appliedCouponCode,

                    totalAmount,

                    paymentStatus: "PENDING",
                    orderStatus: "PLACED",

                    statusHistory: [
                        {
                            status: "PLACED",
                            updatedBy: userId,
                            note: "Order placed successfully"
                        }
                    ]
                }
            ],
            { session }
        );

        // STEP 8: Deduct product stock safely
        for (const item of selectedItems) {

            const updatedProduct = await Product.findOneAndUpdate(
                {
                    _id: item.productId,
                    status: "ACTIVE",
                    stock: { $gte: item.quantity }
                },
                {
                    $inc: {
                        stock: -item.quantity
                    }
                },
                {
                    session,
                    returnDocument: "after",
                    runValidators: true
                }
            );

            if (!updatedProduct) {
                throw new Error(
                    "Product stock changed or is insufficient. Please try again"
                );
            }
        }

        // STEP 9: Remove purchased items
        cart.items = cart.items.filter(
            item => !item.selected
        );

        cart.subtotal = Math.max(
            0,
            cart.subtotal - subtotal
        );

        await cart.save({ session });

        // STEP 10: Commit transaction
        await session.commitTransaction();

        return order;

    } catch (error) {

        if (session.inTransaction()) {
            await session.abortTransaction();
        }

        throw error;

    } finally {
        await session.endSession();
    }
};


// 2. GET ALL CUSTOMER ORDERS

export const getMyOrdersService = async (userId) => {

    const orders = await Order.find({ userId })
        .sort({ createdAt: -1 });

    return orders;
};


// 3. GET SINGLE CUSTOMER ORDER

export const getOrderByIdService = async (userId, orderId) => {

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        throw new Error("Invalid order ID");
    }

    const order = await Order.findOne({
        _id: orderId,
        userId
    });

    if (!order) {
        throw new Error("Order not found");
    }

    return order;
};


// 4. CANCEL ORDER

export const cancelOrderService = async (userId, orderId) => {

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        throw new Error("Invalid order ID");
    }

    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        // STEP 1: Find customer's cancellable order
        const order = await Order.findOne({
            _id: orderId,
            userId,
            orderStatus: {
                $in: ["PLACED", "CONFIRMED"]
            },
            paymentStatus: {
                $in: ["PENDING", "FAILED"]
            }
        }).session(session);

        if (!order) {
            throw new Error(
                "Order not found or cannot be cancelled"
            );
        }

        // STEP 2: Update order status
        order.orderStatus = "CANCELLED";

        // STEP 3: Add status history
        order.statusHistory.push({
            status: "CANCELLED",
            updatedBy: userId,
            note: "Order cancelled by customer"
        });

        // Update all seller fulfillments when customer cancels
        for (const fulfillment of order.fulfillments || []) {
            if (fulfillment.status !== "CANCELLED") {
                fulfillment.status = "CANCELLED";

                fulfillment.statusHistory.push({
                    status: "CANCELLED",
                    updatedBy: userId,
                    note: "Order cancelled by customer"
                });
            }
        }

        await order.save({ session });

        // STEP 4: Restore product stock
        for (const item of order.items) {

            const result = await Product.updateOne(
                {
                    _id: item.productId
                },
                {
                    $inc: {
                        stock: item.quantity
                    }
                },
                {
                    session
                }
            );

            if (result.matchedCount === 0) {
                throw new Error(
                    `Product ${item.productName} not found`
                );
            }
        }

        // STEP 5: Commit transaction
        await session.commitTransaction();

        return order;

    } catch (error) {

        if (session.inTransaction()) {
            await session.abortTransaction();
        }

        throw error;

    } finally {
        await session.endSession();
    }
};


// 5. UPDATE ORDER STATUS (SELLER / ADMIN)

export const updateOrderStatusService = async (
    orderId,
    userId,
    role,
    newStatus,
    note = ""
) => {

    // STEP 1: Verify role
    if (!["SELLER", "ADMIN"].includes(role)) {
        throw new Error(
            "You are not authorized to update order status"
        );
    }

    // STEP 2: Validate status
    const validStatuses = [
        "PLACED",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "CANCELLED"
    ];

    if (!validStatuses.includes(newStatus)) {
        throw new Error("Invalid order status");
    }

    // ADMIN: Preserve existing global order status behavior
    if (role === "ADMIN") {

        const order = await Order.findById(orderId);

        if (!order) {
            throw new Error("Order not found");
        }

        if (!allowedTransitions[order.orderStatus]?.includes(newStatus)) {
            throw new Error(
                `Cannot change order status from ${order.orderStatus} to ${newStatus}`
            );
        }

        order.orderStatus = newStatus;

        order.statusHistory.push({
            status: newStatus,
            updatedBy: userId,
            note
        });

        await order.save();

        return order;
    }

    // SELLER: Update only their own fulfillment
    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        // STEP 3: Find approved seller
        const seller = await Seller.findOne({
            userId,
            status: "APPROVED"
        }).session(session);

        if (!seller) {
            throw new Error("Approved seller not found");
        }

        // STEP 4: Find order
        const order = await Order.findById(orderId).session(session);

        if (!order) {
            throw new Error("Order not found");
        }

        // STEP 5: Find this seller's fulfillment
        const fulfillment = order.fulfillments.find(
            item =>
                item.sellerId.toString() === seller._id.toString()
        );

        if (!fulfillment) {
            throw new Error(
                "Your fulfillment was not found in this order"
            );
        }

        // STEP 6: Validate seller's own status transition
        if (
            !allowedTransitions[fulfillment.status]?.includes(newStatus)
        ) {
            throw new Error(
                `Cannot change fulfillment status from ${fulfillment.status} to ${newStatus}`
            );
        }

        // STEP 7: Restore only this seller's product stock on cancellation
        if (newStatus === "CANCELLED") {

            const sellerItems = order.items.filter(
                item =>
                    item.sellerId &&
                    item.sellerId.toString() === seller._id.toString()
            );

            if (sellerItems.length === 0) {
                throw new Error("No seller items found in this order");
            }

            for (const item of sellerItems) {

                const result = await Product.updateOne(
                    {
                        _id: item.productId,
                        sellerId: seller._id
                    },
                    {
                        $inc: {
                            stock: item.quantity
                        }
                    },
                    { session }
                );

                if (result.matchedCount === 0) {
                    throw new Error(
                        `Product ${item.productName} not found`
                    );
                }
            }
        }

        // STEP 8: Update only this seller's fulfillment
        fulfillment.status = newStatus;

        fulfillment.statusHistory.push({
            status: newStatus,
            updatedBy: userId,
            note
        });

        // Global orderStatus is preserved because other sellers
        // may still be processing their products.

        // STEP 9: Save order
        await order.save({ session });

        // STEP 10: Commit transaction
        await session.commitTransaction();

        return order;

    } catch (error) {

        if (session.inTransaction()) {
            await session.abortTransaction();
        }

        throw error;

    } finally {
        await session.endSession();
    }
};


// 6. GET ORDER TRACKING

export const getOrderTrackingService = async (userId, orderId) => {

    // STEP 1: Validate order ID
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        throw new Error("Invalid order ID");
    }

    // STEP 2: Find customer's order
    const order = await Order.findOne({
        _id: orderId,
        userId
    }).select(
        "orderStatus statusHistory fulfillments createdAt updatedAt"
    );

    if (!order) {
        throw new Error("Order not found");
    }

    // STEP 3: Return tracking information
    return {
        orderId: order._id,
        currentStatus: order.orderStatus,
        orderDate: order.createdAt,
        lastUpdated: order.updatedAt,
        trackingHistory: order.statusHistory,

        // Independent seller fulfillment tracking
        fulfillments: order.fulfillments
    };
};


// 7. GET SELLER ORDERS

export const getSellerOrdersService = async (userId) => {

    // STEP 1: Find approved seller
    const seller = await Seller.findOne({
        userId,
        status: "APPROVED"
    });

    if (!seller) {
        throw new Error("Approved seller account not found");
    }

    // STEP 2: Find orders containing this seller's fulfillment
    const orders = await Order.find({
        "fulfillments.sellerId": seller._id
    })
        .populate("userId", "firstName lastName email")
        .sort({ createdAt: -1 })
        .lean();

    // STEP 3: Return only this seller's items and fulfillment
    return orders.map(order => {

        const sellerFulfillment = order.fulfillments.find(
            fulfillment =>
                fulfillment.sellerId.toString() === seller._id.toString()
        );

        const sellerItems = order.items.filter(
            item =>
                item.sellerId &&
                item.sellerId.toString() === seller._id.toString()
        );

        return {
            ...order,
            items: sellerItems,
            fulfillment: sellerFulfillment
        };
    });
};

// 8. GET ALL ORDERS - ADMIN

export const getAllOrdersService = async () => {
    const orders = await Order.find()
        .populate("userId", "firstName lastName email")
        .sort({ createdAt: -1 })
        .lean();

    return orders;
};

