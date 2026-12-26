
import express from "express";
import {addToWishlistController,getWishlistController,removeFromWishlistController}
 from "../controllers/wishlist.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();
// Add product to wishlist
router.post("/:productId",authMiddleware,authorizeRoles("CUSTOMER"),addToWishlistController);
// Get customer wishlist
router.get("/",authMiddleware,authorizeRoles("CUSTOMER"),getWishlistController);
// Remove product from wishlist
router.delete("/:productId",authMiddleware,authorizeRoles("CUSTOMER"),removeFromWishlistController);
export default router;
