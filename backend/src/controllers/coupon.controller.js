
import {
    createCouponService,
    validateCouponService,
    getAllCouponsService,
    updateCouponService,
    deleteCouponService
} from "../services/coupon.service.js";


// CREATE COUPON
export const createCouponController = async (req, res) => {
    try {
        const coupon = await createCouponService(req.body);

        return res.status(201).json({
            success: true,
            message: "Coupon created successfully",
            coupon
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// VALIDATE COUPON
export const validateCouponController = async (req, res) => {
    try {
        const { code, orderAmount } = req.body;

        const result = await validateCouponService(
            req.user.id,
            code,
            Number(orderAmount)
        );

        return res.status(200).json({
            success: true,
            message: "Coupon applied successfully",
            ...result
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL COUPONS
export const getAllCouponsController = async (req, res) => {
    try {
        const coupons = await getAllCouponsService();

        return res.status(200).json({
            success: true,
            totalCoupons: coupons.length,
            coupons
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE COUPON
export const updateCouponController = async (req, res) => {
    try {
        const coupon = await updateCouponService(
            req.params.couponId,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Coupon updated successfully",
            coupon
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE COUPON
export const deleteCouponController = async (req, res) => {
    try {
        const result = await deleteCouponService(
            req.params.couponId
        );

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
