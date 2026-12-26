
import express from "express";

import {
    getPendingSellersController,
    approveSellerController,
    rejectSellerController,
} from "../controllers/seller.controller.js";

import {
    getAllUsersController,
    getUserByIdController,
    updateUserStatusController,
    getAllAdminProductsController,
    updateAdminProductStatusController,
    deleteAdminProductController,getAllAdminOrdersController,
    getAdminOrderByIdController,getAdminDashboardStatsController,updateAdminProductFeaturedController
} from "../controllers/admin.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

import {
    validateUserId,
    validateUserFilters,
    validateUserStatus,
    validateAdminProductId,
    validateAdminProductFilters,
    validateAdminProductStatus,
    validateAdminOrderId,
    validateAdminOrderFilters
} from "../validators/admin.validator.js";

const router = express.Router();

// Seller management routes
router.get(
    "/sellers/pending",
    authMiddleware,
    authorizeRoles("ADMIN"),
    getPendingSellersController
);

router.patch(
    "/sellers/:id/approve",
    authMiddleware,
    authorizeRoles("ADMIN"),
    approveSellerController
);

router.patch(
    "/sellers/:id/reject",
    authMiddleware,
    authorizeRoles("ADMIN"),
    rejectSellerController
);

// User management routes
router.get(
    "/users",
    authMiddleware,
    authorizeRoles("ADMIN"),
    validateUserFilters,
    getAllUsersController
);

router.get(
    "/users/:userId",
    authMiddleware,
    authorizeRoles("ADMIN"),
    validateUserId,
    getUserByIdController
);

router.patch(
    "/users/:userId/status",
    authMiddleware,
    authorizeRoles("ADMIN"),
    validateUserId,
    validateUserStatus,
    updateUserStatusController
);
router.get(
    "/products",
    authMiddleware,
    authorizeRoles("ADMIN"),
    validateAdminProductFilters,
    getAllAdminProductsController
);

router.patch(
    "/products/:productId/status",
    authMiddleware,
    authorizeRoles("ADMIN"),
    validateAdminProductId,
    validateAdminProductStatus,
    updateAdminProductStatusController
);

router.delete(
    "/products/:productId",
    authMiddleware,
    authorizeRoles("ADMIN"),
    validateAdminProductId,
    deleteAdminProductController
);
router.get(
    "/orders",
    authMiddleware,
    authorizeRoles("ADMIN"),
    validateAdminOrderFilters,
    getAllAdminOrdersController
);

router.get(
    "/orders/:orderId",
    authMiddleware,
    authorizeRoles("ADMIN"),
    validateAdminOrderId,
    getAdminOrderByIdController
);
router.get(
    "/dashboard/stats",
    authMiddleware,
    authorizeRoles("ADMIN"),
    getAdminDashboardStatsController
);
router.patch(
    "/products/:productId/featured",
    authMiddleware,
    authorizeRoles("ADMIN"),
    updateAdminProductFeaturedController
);
export default router;
