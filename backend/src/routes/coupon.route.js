
import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

import {
    createCouponController,
    validateCouponController,
    getAllCouponsController,
    updateCouponController,
    deleteCouponController
} from "../controllers/coupon.controller.js";

const router = express.Router();

// Admin creates coupon
router.post(
    "/",
    authMiddleware,
    authorizeRoles("ADMIN"),
    createCouponController
);

// Customer validates coupon
router.post(
    "/validate",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    validateCouponController
);

// Admin gets all coupons
router.get(
    "/",
    authMiddleware,
    authorizeRoles("ADMIN"),
    getAllCouponsController
);

// Admin updates coupon
router.patch(
    "/:couponId",
    authMiddleware,
    authorizeRoles("ADMIN"),
    updateCouponController
);

// Admin deactivates coupon
router.delete(
    "/:couponId",
    authMiddleware,
    authorizeRoles("ADMIN"),
    deleteCouponController
);

export default router;
