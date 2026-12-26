
import express from "express";

import {createAddressController,getAddressesController,updateAddressController,
setDefaultAddressController,deleteAddressController} from "../controllers/address.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { validateAddress,validateUpdateAddress } from "../validators/address.validator.js";

const router = express.Router();

// Create address
router.post(
    "/",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    validateAddress,
    createAddressController
);
// Get all customer addresses
router.get(
    "/",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    getAddressesController
);

// Update address
router.patch(
    "/:addressId",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    validateUpdateAddress,
    updateAddressController
);

// Set default address
router.patch(
    "/:addressId/default",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    setDefaultAddressController
);

// Delete address
router.delete(
    "/:addressId",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    deleteAddressController
);


export default router;
