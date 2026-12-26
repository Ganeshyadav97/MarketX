
import Coupon from "../models/coupon.model.js";
import CouponUsage from "../models/couponUsage.js";

// CREATE COUPON
export const createCouponService = async (data) => {

    const existingCoupon = await Coupon.findOne({
        code: data.code.toUpperCase()
    });

    if (existingCoupon) {
        throw new Error("Coupon code already exists");
    }

    if (
        data.discountType === "PERCENTAGE" &&
        data.discountValue > 100
    ) {
        throw new Error("Percentage discount cannot exceed 100");
    }

    const coupon = await Coupon.create({
        ...data,
        code: data.code.toUpperCase()
    });

    return coupon;
};


// VALIDATE COUPON
export const validateCouponService = async (userId, code, orderAmount) => {

    const coupon = await Coupon.findOne({
        code: code.toUpperCase()
    });

    if (!coupon) {
        throw new Error("Invalid coupon code");
    }

    if (!coupon.isActive) {
        throw new Error("Coupon is inactive");
    }

    if (new Date() > coupon.expiryDate) {
        throw new Error("Coupon has expired");
    }

    if (
        coupon.usageLimit !== null &&
        coupon.usedCount >= coupon.usageLimit
    ) {
        throw new Error("Coupon usage limit reached");
    }

    if (orderAmount < coupon.minOrderAmount) {
        throw new Error(
            `Minimum order amount is ${coupon.minOrderAmount}`
        );
    }

    // Check whether this customer already used this coupon
    const alreadyUsed = await CouponUsage.findOne({
        couponId: coupon._id,
        userId
    });

    if (alreadyUsed) {
        throw new Error("You have already used this coupon");
    }

    let discount = 0;

    if (coupon.discountType === "PERCENTAGE") {
        discount = (orderAmount * coupon.discountValue) / 100;

        if (coupon.maxDiscount !== null) {
            discount = Math.min(discount, coupon.maxDiscount);
        }
    } else {
        discount = coupon.discountValue;
    }

    // Discount cannot exceed order amount
    discount = Math.min(discount, orderAmount);

    return {
        couponId: coupon._id,
        code: coupon.code,
        discount,
        finalAmount: orderAmount - discount
    };
};


// GET ALL COUPONS
export const getAllCouponsService = async () => {
    return await Coupon.find().sort({ createdAt: -1 });
};


// UPDATE COUPON
export const updateCouponService = async (couponId, data) => {

    if (
        data.discountType === "PERCENTAGE" &&
        data.discountValue > 100
    ) {
        throw new Error("Percentage discount cannot exceed 100");
    }

    const coupon = await Coupon.findByIdAndUpdate(
        couponId,
        data,
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    if (!coupon) {
        throw new Error("Coupon not found");
    }

    return coupon;
};


// DELETE COUPON (SOFT DELETE)
export const deleteCouponService = async (couponId) => {

    const coupon = await Coupon.findByIdAndUpdate(
        couponId,
        { isActive: false },
        { returnDocument: "after" }
    );

    if (!coupon) {
        throw new Error("Coupon not found");
    }

    return {
        message: "Coupon deactivated successfully"
    };
};
