import { applyAsSellerController,getSellerApplicationController,getPendingSellersController } from "../controllers/seller.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import express from "express";  
const router=express.Router();
router.post("/apply",authMiddleware,authorizeRoles("CUSTOMER"),applyAsSellerController);
router.get(
    "/application",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    getSellerApplicationController
);
router.get(
    "/pending",
    authMiddleware,
    authorizeRoles("ADMIN"),
    getPendingSellersController
);
export default router;