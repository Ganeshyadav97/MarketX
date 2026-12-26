
import { addToCartService, getCartService,updateCartQuantityService,removeCartItemService,clearCartService } from "../services/cart.service.js";

export const addToCartController = async (req, res) => {
    try {
        const userId = req.user.id;

        const { productId, quantity } = req.body;

        const cart = await addToCartService(
            userId,
            productId,
            quantity
        );

        return res.status(201).json({
            success: true,
            message: "Product added to cart successfully",
            cart
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
export const getCartController = async (req, res) => {
    try {
        const userId = req.user.id;

        const cart = await getCartService(userId);

        return res.status(200).json({
            success: true,
            message: "Cart fetched successfully",
            cart
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
export const updateCartQuantityController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId } = req.params;
        const { quantity } = req.body;

        const cart = await updateCartQuantityService(
            userId,
            productId,
            quantity
        );

        return res.status(200).json({
            success: true,
            message: "Cart quantity updated successfully",
            cart
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
export const removeCartItemController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId } = req.params;

        const cart = await removeCartItemService(
            userId,
            productId
        );

        return res.status(200).json({
            success: true,
            message: "Product removed from cart successfully",
            cart
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
export const clearCartController = async (req, res) => {
    try {
        const userId = req.user.id;

        const cart = await clearCartService(userId);

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully",
            cart
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};