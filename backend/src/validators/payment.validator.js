
import mongoose from "mongoose";

export const validateOrderId = (req, res, next) => {

    const { orderId } = req.params;

    if (!orderId) {
        return res.status(400).json({
            success: false,
            message: "Order ID is required"
        });
    }

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid Order ID"
        });
    }

    next();
};
