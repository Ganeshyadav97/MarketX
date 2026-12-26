import {
    placeOrderService,
    getMyOrdersService,
    getOrderByIdService,
    cancelOrderService,
    updateOrderStatusService,
    getOrderTrackingService,
    getSellerOrdersService,
    getAllOrdersService
} from "../services/order.service.js";

export const placeOrderController = async (req, res) => {
    try {
        const { couponCode } = req.body;

        const order = await placeOrderService(
            req.user.id,
            couponCode || null
        );

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            data: order
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const getMyOrdersController = async (req, res) => {
    try {
        const orders = await getMyOrdersService(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Orders fetched successfully",
            data: orders
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
export const getOrderByIdController = async (req, res) => {
    try {
        const order = await getOrderByIdService(
            req.user.id,
            req.params.orderId
        );

        return res.status(200).json({
            success: true,
            message: "Order fetched successfully",
            data: order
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
export const cancelOrderController = async (req, res) => {
    try {
        const order = await cancelOrderService(
            req.user.id,
            req.params.orderId
        );

        return res.status(200).json({
            success: true,
            message: "Order cancelled successfully",
            data: order
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
export const updateOrderStatusController = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status, note } = req.body;

        const updatedOrder = await updateOrderStatusService(
            orderId,
            req.user.id,
            req.user.role,
            status,
            note
        );

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            data: updatedOrder
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const getOrderTrackingController = async (req, res) => {
    try {
        const { orderId } = req.params;

        const tracking = await getOrderTrackingService(
            req.user.id,
            orderId
        );

        return res.status(200).json({
            success: true,
            message: "Order tracking fetched successfully",
            data: tracking
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const getSellerOrdersController = async (req, res) => {
    try {
        const orders = await getSellerOrdersService(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Seller orders fetched successfully",
            data: orders
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch seller orders"
        });
    }
};

export const getAllOrdersController = async (req, res) => {
    try {
        const orders = await getAllOrdersService();

        return res.status(200).json({
            success: true,
            message: "All orders fetched successfully",
            data: orders
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch orders"
        });
    }
};
