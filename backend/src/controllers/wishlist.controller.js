
import {addToWishlistService,getWishlistService,removeFromWishlistService} from "../services/wishlist.service.js";

export const addToWishlistController = async (req, res) => {
    try {
        const wishlist = await addToWishlistService(
            req.user.id,
            req.params.productId
        );

        return res.status(201).json({
            success: true,
            message: "Product added to wishlist successfully",
            data: wishlist
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


export const getWishlistController = async (req, res) => {
    try {
        const wishlist = await getWishlistService(req.user.id);

        return res.status(200).json({
            success: true,
            data: wishlist
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


export const removeFromWishlistController = async (req, res) => {
    try {
        const wishlist = await removeFromWishlistService(
            req.user.id,
            req.params.productId
        );

        return res.status(200).json({
            success: true,
            message: "Product removed from wishlist successfully",
            data: wishlist
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
