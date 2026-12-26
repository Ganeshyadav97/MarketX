
import express from "express";

import { validateOrderId } from "../validators/payment.validator.js";
import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
    createPaymentOrderController,verifyPaymentController,razorpayWebhookController,
    getPaymentStatusController
} from "../controllers/payment.controller.js";

const router = express.Router();

router.post(
    "/create-order",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    createPaymentOrderController
);
router.post(
    "/verify",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    verifyPaymentController
);

router.post(
    "/webhook",
    razorpayWebhookController
);
router.get(
    "/:orderId",
    authMiddleware,
    authorizeRoles("CUSTOMER"),
    validateOrderId,
    getPaymentStatusController
);
export default router;
