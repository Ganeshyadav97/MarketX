
import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

import {
    createReviewController,
    getProductReviewsController,
    updateReviewController,
    deleteReviewController
} from "../controllers/review.controller.js";

const router = express.Router();

// Create review - CUSTOMER only
router.post(
    "/:productId",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    createReviewController
);

// Get product reviews - PUBLIC
router.get(
    "/:productId",
    getProductReviewsController
);

// Update review - CUSTOMER only
router.patch(
    "/:reviewId",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    updateReviewController
);

// Delete review - CUSTOMER only
router.delete(
    "/:reviewId",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    deleteReviewController
);

export default router;
