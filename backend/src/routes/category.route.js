
import express from "express";

import {
    createCategoryController,
    getAllCategoriesController,
    getCategoryByIdController,
    updateCategoryController,
    deleteCategoryController
} from "../controllers/category.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();

// Publicly accessible: view categories
router.get("/", getAllCategoriesController);
router.get("/:id", getCategoryByIdController);

// Admin only: category management
router.post(
    "/",
    authMiddleware,
    authorizeRoles("ADMIN"),
    createCategoryController
);

router.patch(
    "/:id",
    authMiddleware,
    authorizeRoles("ADMIN"),
    updateCategoryController
);

router.delete(
    "/:id",
    authMiddleware,
    authorizeRoles("ADMIN"),
    deleteCategoryController
);

export default router;
