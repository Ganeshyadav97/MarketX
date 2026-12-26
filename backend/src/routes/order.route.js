
import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

import {
    placeOrderController,
    getMyOrdersController,
    getOrderTrackingController,
    getOrderByIdController,
    cancelOrderController,
    updateOrderStatusController,
    getSellerOrdersController,
    getAllOrdersController
} from "../controllers/order.controller.js";

const router = express.Router();

// Customer checkout
router.post(
    "/checkout",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    placeOrderController
);

// Admin: Get all marketplace orders
router.get(
    "/admin-orders",
    authMiddleware,
    authorizeRoles("ADMIN"),
    getAllOrdersController
);

// Seller: Get only their own orders
router.get(
    "/seller-orders",
    authMiddleware,
    authorizeRoles("SELLER"),
    getSellerOrdersController
);

// Customer: Get own order history
router.get(
    "/my-orders",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    getMyOrdersController
);

// Seller/Admin: Update order status
router.patch(
    "/:orderId/status",
    authMiddleware,
    authorizeRoles("SELLER", "ADMIN"),
    updateOrderStatusController
);

// Customer: Get one order
router.get(
    "/:orderId",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    getOrderByIdController
);

// Customer: Cancel order
router.patch(
    "/:orderId/cancel",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    cancelOrderController
);

// Customer: Track order
router.get(
    "/:orderId/tracking",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    getOrderTrackingController
);

export default router;
