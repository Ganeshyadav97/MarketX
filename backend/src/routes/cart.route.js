import express from "express";

import {addToCartController,getCartController,updateCartQuantityController,removeCartItemController,clearCartController} from "../controllers/cart.controller.js";
import { validateAddToCart,validateUpdateCartQuantity,validateCartProductId } from "../validators/cart.validator.js";
import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();

// Add product to cart
router.post(
    "/items",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    validateAddToCart,
    addToCartController
);
router.get(
    "/",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    getCartController
);
router.patch(
    "/items/:productId",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    validateUpdateCartQuantity,
    updateCartQuantityController
);
router.delete(
    "/items/:productId",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    validateCartProductId,
    removeCartItemController
);
router.delete(
    "/",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    clearCartController
);

export default router;