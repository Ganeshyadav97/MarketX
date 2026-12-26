
import express from "express";
import { registerUser,loginUser,getProfile,refreshTokenController,logoutUserController } from "../controllers/user.controller.js";
import userValidator from "../validators/user.validator.js";
import authMiddleware from "../middleware/auth.middleware.js";
import {authorizeRoles}  from "../middleware/role.middleware.js";
const router = express.Router();
router.post("/register",userValidator.validateRegister, registerUser);
router.post("/login", userValidator.validateLogin, loginUser);
router.get("/me", authMiddleware, getProfile);
router.post("/refreshtoken", refreshTokenController);
router.post("/logout", authMiddleware, logoutUserController);
router.get(
    "/customer/dashboard",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome Customer"
        });
    }
);
router.get(
    "/seller/dashboard",
    authMiddleware,
    authorizeRoles("SELLER"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome Seller"
        });
    }
);
router.get("/admin/dashboard",
    authMiddleware,
    authorizeRoles("ADMIN"),
    (req,res)=>{
        res.status(200).json({
            success:true,
            message:"Welcome Admin"
        });
    }
)
export default router;
