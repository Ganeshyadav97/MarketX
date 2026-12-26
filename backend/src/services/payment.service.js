
import razorpay from "../utils/rozarpay.js";

import Order from "../models/order.model.js";
import Payment from "../models/payment.model.js";
import Coupon from "../models/coupon.model.js";
import CouponUsage from "../models/couponUsage.js";
import WebhookEvent from "../models/webhookEvent.model.js";

import mongoose from "mongoose";
import crypto from "crypto";

// ==========================================
// CREATE RAZORPAY PAYMENT ORDER
// ==========================================

export const createPaymentOrderService = async (userId, orderId) => {

    // 1. Find the customer's order
    const order = await Order.findOne({
        _id: orderId,
        userId
    });

    if (!order) {
        throw new Error("Order not found");
    }

    // 2. Check order status
    if (order.orderStatus === "CANCELLED") {
        throw new Error("Cancelled orders cannot be paid");
    }

    if (order.paymentStatus === "PAID") {
        throw new Error("Order is already paid");
    }

    // 3. Check existing payment
    const existingPayment = await Payment.findOne({ orderId });

    if (existingPayment?.status === "SUCCESS") {
        throw new Error("Payment already completed");
    }

    // 4. Convert rupees into paise
    const amount = Math.round(order.totalAmount * 100);

    // 5. Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
        amount,
        currency: "INR",
        receipt: `order_${order._id}`
    });

    // 6. Save payment record
    let payment;

    if (existingPayment) {
        existingPayment.razorpayOrderId = razorpayOrder.id;
        existingPayment.razorpayPaymentId = null;
        existingPayment.amount = amount;
        existingPayment.status = "PENDING";
        existingPayment.paymentMethod = null;

        payment = await existingPayment.save();

    } else {
        payment = await Payment.create({
            userId,
            orderId: order._id,
            razorpayOrderId: razorpayOrder.id,
            amount,
            currency: "INR",
            status: "PENDING"
        });
    }

    // 7. Return payment details
    return {
        payment,
        razorpayOrder
    };
};


// ==========================================
// VERIFY RAZORPAY PAYMENT
// ==========================================

export const verifyPaymentService = async (
    userId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature
) => {

    // 1. Find payment record
    const payment = await Payment.findOne({
        razorpayOrderId: razorpay_order_id,
        userId
    });

    if (!payment) {
        throw new Error("Payment record not found");
    }

    // 2. Prevent duplicate successful verification
    if (payment.status === "SUCCESS") {
        throw new Error("Payment already verified");
    }

    // 3. Generate expected signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest("hex");

    // 4. Compare signatures safely
    const signatureBuffer = Buffer.from(expectedSignature, "hex");

    const receivedSignatureBuffer = Buffer.from(
        razorpay_signature,
        "hex"
    );

    if (
        signatureBuffer.length !== receivedSignatureBuffer.length ||
        !crypto.timingSafeEqual(
            signatureBuffer,
            receivedSignatureBuffer
        )
    ) {
        throw new Error("Invalid payment signature");
    }

    // 5. Fetch actual payment details from Razorpay
    const razorpayPayment =
        await razorpay.payments.fetch(razorpay_payment_id);

    // 6. Verify payment details
    if (
        razorpayPayment.order_id !== payment.razorpayOrderId ||
        razorpayPayment.amount !== payment.amount ||
        razorpayPayment.currency !== payment.currency ||
        razorpayPayment.status !== "captured"
    ) {
        throw new Error(
            "Payment details do not match or payment is not captured"
        );
    }

    // 7. Start MongoDB transaction
    const session = await mongoose.startSession();

    try {
        let result;

        await session.withTransaction(async () => {

            // 8. Recheck payment inside transaction
            const currentPayment = await Payment.findOne({
                _id: payment._id,
                userId
            }).session(session);

            if (!currentPayment) {
                throw new Error("Payment record not found");
            }

            if (currentPayment.status === "SUCCESS") {
                throw new Error("Payment already verified");
            }

            // 9. Find pending order
            const order = await Order.findOne({
                _id: currentPayment.orderId,
                userId,
                paymentStatus: "PENDING"
            }).session(session);

            if (!order) {
                throw new Error(
                    "Unable to update order payment status"
                );
            }

            // 10. Handle coupon redemption
            if (order.couponId) {

                const coupon = await Coupon.findOneAndUpdate(
                    {
                        _id: order.couponId,
                        isActive: true,
                        expiryDate: { $gt: new Date() },
                        $or: [
                            { usageLimit: null },
                            {
                                $expr: {
                                    $lt: ["$usedCount", "$usageLimit"]
                                }
                            }
                        ]
                    },
                    {
                        $inc: {
                            usedCount: 1
                        }
                    },
                    {
                        new: true,
                        session
                    }
                );

                if (!coupon) {
                    throw new Error(
                        "Coupon is no longer available"
                    );
                }

                // Record coupon usage
                await CouponUsage.create(
                    [
                        {
                            couponId: order.couponId,
                            userId,
                            orderId: order._id
                        }
                    ],
                    { session }
                );
            }

            // 11. Update payment
            const updatedPayment = await Payment.findOneAndUpdate(
                {
                    _id: currentPayment._id,
                    status: { $in: ["PENDING", "FAILED"] }
                },
                {
                    $set: {
                        razorpayPaymentId: razorpay_payment_id,
                        status: "SUCCESS",
                        paymentMethod: razorpayPayment.method
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updatedPayment) {
                throw new Error("Payment already processed");
            }

            // 12. Update order
            const updatedOrder = await Order.findOneAndUpdate(
                {
                    _id: order._id,
                    paymentStatus: "PENDING"
                },
                {
                    $set: {
                        paymentStatus: "PAID",
                        orderStatus: "CONFIRMED"
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updatedOrder) {
                throw new Error(
                    "Unable to update order payment status"
                );
            }

            result = {
                payment: updatedPayment,
                order: updatedOrder
            };
        });

        return result;

    } finally {
        await session.endSession();
    }
};


// ==========================================
// RAZORPAY WEBHOOK HANDLER
// ==========================================

export const handleRazorpayWebhookService = async (payload, eventId) => {

    // 1. Convert raw Buffer into JSON
    const event = JSON.parse(payload.toString("utf8"));

    const eventType = event.event;

    // 2. Ignore unsupported events
    if (
        eventType !== "payment.captured" &&
        eventType !== "payment.failed"
    ) {
        return {
            message: "Event ignored"
        };
    }

    // 3. Validate event ID
    if (!eventId) {
        throw new Error("Webhook event ID is required");
    }

    const razorpayPayment = event.payload.payment.entity;

    // 4. Find MarketX payment
    const payment = await Payment.findOne({
        razorpayOrderId: razorpayPayment.order_id
    });

    if (!payment) {
        throw new Error("Payment record not found");
    }

    // 5. Validate captured payment details
    if (eventType === "payment.captured") {

        if (
            razorpayPayment.amount !== payment.amount ||
            razorpayPayment.currency !== payment.currency ||
            razorpayPayment.status !== "captured"
        ) {
            throw new Error("Invalid captured payment details");
        }
    }

    // 6. Start MongoDB transaction
    const session = await mongoose.startSession();

    try {
        let result;

        await session.withTransaction(async () => {

            // 7. Record webhook event first
            await WebhookEvent.create(
                [
                    {
                        eventId,
                        eventType
                    }
                ],
                { session }
            );

            // 8. Find current payment inside transaction
            const currentPayment = await Payment.findById(
                payment._id
            ).session(session);

            if (!currentPayment) {
                throw new Error("Payment record not found");
            }

            // 9. Handle already successful payment
            if (currentPayment.status === "SUCCESS") {
                result = {
                    message: "Payment already processed"
                };

                return;
            }

            // 10. Handle failed payment
            if (eventType === "payment.failed") {

                if (currentPayment.status === "PENDING") {

                    await Payment.findOneAndUpdate(
                        {
                            _id: currentPayment._id,
                            status: "PENDING"
                        },
                        {
                            $set: {
                                razorpayPaymentId: razorpayPayment.id,
                                status: "FAILED",
                                paymentMethod: razorpayPayment.method
                            }
                        },
                        {
                            new: true,
                            session
                        }
                    );

                    result = {
                        message: "Payment failed. Customer can retry payment."
                    };

                } else {
                    result = {
                        message: "Payment already processed"
                    };
                }

                // Keep order PENDING for payment retry
                return;
            }

            // 11. Handle successful payment
            if (eventType === "payment.captured") {

                // Find pending order
                const order = await Order.findOne({
                    _id: currentPayment.orderId,
                    paymentStatus: "PENDING"
                }).session(session);

                if (!order) {
                    throw new Error("Unable to find pending order");
                }

                // 12. Redeem coupon if applied
                if (order.couponId) {

                    const updatedCoupon = await Coupon.findOneAndUpdate(
                        {
                            _id: order.couponId,
                            isActive: true,
                            expiryDate: { $gt: new Date() },
                            $or: [
                                { usageLimit: null },
                                {
                                    $expr: {
                                        $lt: ["$usedCount", "$usageLimit"]
                                    }
                                }
                            ]
                        },
                        {
                            $inc: {
                                usedCount: 1
                            }
                        },
                        {
                            new: true,
                            session
                        }
                    );

                    if (!updatedCoupon) {
                        throw new Error(
                            "Coupon is no longer available for redemption"
                        );
                    }

                    // Create coupon usage record
                    await CouponUsage.create(
                        [
                            {
                                couponId: order.couponId,
                                userId: order.userId,
                                orderId: order._id
                            }
                        ],
                        { session }
                    );
                }

                // 13. Update payment
                const updatedPayment = await Payment.findOneAndUpdate(
                    {
                        _id: currentPayment._id,
                        status: { $in: ["PENDING", "FAILED"] }
                    },
                    {
                        $set: {
                            razorpayPaymentId: razorpayPayment.id,
                            status: "SUCCESS",
                            paymentMethod: razorpayPayment.method
                        }
                    },
                    {
                        new: true,
                        session
                    }
                );

                if (!updatedPayment) {
                    throw new Error("Payment already processed");
                }

                // 14. Update MarketX order
                const updatedOrder = await Order.findOneAndUpdate(
                    {
                        _id: order._id,
                        paymentStatus: "PENDING"
                    },
                    {
                        $set: {
                            paymentStatus: "PAID",
                            orderStatus: "CONFIRMED"
                        }
                    },
                    {
                        new: true,
                        session
                    }
                );

                if (!updatedOrder) {
                    throw new Error("Unable to update order");
                }

                result = {
                    message: "Payment captured successfully"
                };
            }
        });

        return result;

    } catch (error) {

        // 15. Handle only duplicate webhook event IDs
        if (
            error.code === 11000 &&
            (
                error.keyPattern?.eventId ||
                error.keyValue?.eventId
            )
        ) {
            return {
                message: "Duplicate webhook event ignored"
            };
        }

        throw error;

    } finally {
        await session.endSession();
    }
};

export const getPaymentStatusService = async (userId, orderId) => {

    // 1. Validate order ID
    if (!mongoose.isValidObjectId(orderId)) {
        throw new Error("Invalid order ID");
    }

    // 2. Find payment belonging to this customer and order
    const payment = await Payment.findOne({
        userId,
        orderId
    });

    if (!payment) {
        throw new Error("Payment record not found");
    }

    // 3. Return payment details
    return {
        paymentId: payment._id,
        orderId: payment.orderId,
        razorpayOrderId: payment.razorpayOrderId,
        razorpayPaymentId: payment.razorpayPaymentId,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        paymentMethod: payment.paymentMethod,
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt
    };
};
