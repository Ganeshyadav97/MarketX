
import express from "express";

import {
    createProductController,
    updateProductStockController,
    getAllProductsController,
    getMyProductsController,
    updateProductStatusController,
    getProductByIdController,
    updateProductController,
    deleteProductController,
    getFeaturedProductsController,getSellerProductByIdController
} from "../controllers/product.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

import {
    validateProduct,
    validateStock,
    validateProductStatus
} from "../validators/product.validator.js";

const router = express.Router();

// Create product - Seller only
router.post(
    "/",
    authMiddleware,
    authorizeRoles("SELLER"),
    validateProduct,
    createProductController
);

// Get logged-in seller's products only
router.get(
    "/my-products",
    authMiddleware,
    authorizeRoles("SELLER"),
    getMyProductsController
);

// Get featured products - Public
router.get(
    "/featured",
    getFeaturedProductsController
);

// Get all marketplace products - Public
router.get(
    "/",
    getAllProductsController
);

// Get product by ID - Public
router.get(
    "/:id",
    getProductByIdController
);
router.get(
    "/seller/:id",
    authMiddleware,
    authorizeRoles("SELLER"),
    getSellerProductByIdController
);
// Update product stock - Seller only
router.patch(
    "/:id/stock",
    authMiddleware,
    authorizeRoles("SELLER"),
    validateStock,
    updateProductStockController
);

// Activate/deactivate product - Seller only
router.patch(
    "/:id/status",
    authMiddleware,
    authorizeRoles("SELLER"),
    validateProductStatus,
    updateProductStatusController
);

// Update product - Seller only
router.put(
    "/:id",
    authMiddleware,
    authorizeRoles("SELLER"),
    validateProduct,
    updateProductController
);

// Delete product - Seller only
router.delete(
    "/:id",
    authMiddleware,
    authorizeRoles("SELLER"),
    deleteProductController
);

export default router;
