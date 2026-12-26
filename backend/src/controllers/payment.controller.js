
import { createPaymentOrderService,verifyPaymentService,handleRazorpayWebhookService,
    getPaymentStatusService
 } from "../services/payment.service.js";
import crypto from "crypto";
export const createPaymentOrderController = async (req, res) => {
    try {
        const { orderId } = req.body;

        if (!orderId) {
            return res.status(400).json({
                success: false,
                message: "Order ID is required"
            });
        }

        const result = await createPaymentOrderService(
            req.user.id,
            orderId
        );

        return res.status(200).json({
            success: true,
            message: "Payment order created successfully",
            data: {
                paymentId: result.payment._id,
                razorpayOrderId: result.razorpayOrder.id,
                amount: result.razorpayOrder.amount,
                currency: result.razorpayOrder.currency,
                razorpayKeyId: process.env.RAZORPAY_KEY_ID
            }
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const verifyPaymentController = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        // Validate required fields
        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment verification details are required"
            });
        }

        // Call verification service
        const result = await verifyPaymentService(
            req.user.id,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        );

        return res.status(200).json({
            success: true,
            message: "Payment verified successfully",
            data: {
                payment: result.payment,
                order: result.order
            }
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


export const razorpayWebhookController = async (req, res) => {
    try {
        // 1. Get signature from Razorpay headers
        const signature = req.headers["x-razorpay-signature"];

        // 2. Get Razorpay event ID
        const eventId = req.headers["x-razorpay-event-id"];

        if (!signature) {
            return res.status(400).json({
                success: false,
                message: "Webhook signature missing"
            });
        }

        if (!eventId) {
            return res.status(400).json({
                success: false,
                message: "Webhook event ID missing"
            });
        }

        // 3. Generate expected signature
        const expectedSignature = crypto
            .createHmac(
                "sha256",
                process.env.RAZORPAY_WEBHOOK_SECRET
            )
            .update(req.body)
            .digest("hex");

        // 4. Compare signatures
        const expectedBuffer = Buffer.from(
            expectedSignature,
            "hex"
        );

        const receivedBuffer = Buffer.from(
            signature,
            "hex"
        );

        if (
            expectedBuffer.length !== receivedBuffer.length ||
            !crypto.timingSafeEqual(
                expectedBuffer,
                receivedBuffer
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid webhook signature"
            });
        }

        // 5. Process webhook event
        const result = await handleRazorpayWebhookService(
            req.body,
            eventId
        );

        return res.status(200).json({
            success: true,
            message: "Webhook processed successfully",
            data: result
        });

    } catch (error) {
        console.error("Razorpay webhook error:", error);

        return res.status(500).json({
            success: false,
            message: "Webhook processing failed"
        });
    }
};

export const getPaymentStatusController = async (req, res) => {
    try {
        const { orderId } = req.params;

        const result = await getPaymentStatusService(
            req.user.id,
            orderId
        );

        return res.status(200).json({
            success: true,
            message: "Payment status fetched successfully",
            data: result
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
