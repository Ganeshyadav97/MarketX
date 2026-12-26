
import mongoose from "mongoose";

export const validateCheckout = (req, res, next) => {
    const { addressId } = req.body;

    if (!addressId || !mongoose.Types.ObjectId.isValid(addressId)) {
        return res.status(400).json({
            success: false,
            message: "Valid shipping address ID is required"
        });
    }

    next();
};
