
import Wishlist from "../models/wishlist.model.js";
import Product from "../models/product.model.js";

export const addToWishlistService = async (userId, productId) => {

    // Check whether product exists
    const product = await Product.findById(productId);

    if (!product) {
        throw new Error("Product not found");
    }

    // Find customer's wishlist
    let wishlist = await Wishlist.findOne({ userId });

    // Create wishlist if it doesn't exist
    if (!wishlist) {
        wishlist = await Wishlist.create({
            userId,
            products: []
        });
    }

    // Check for duplicate product
    const alreadyExists = wishlist.products.some(
        id => id.toString() === productId
    );

    if (alreadyExists) {
        throw new Error("Product already exists in wishlist");
    }

    // Add product
    wishlist.products.push(productId);

    await wishlist.save();

    return wishlist;
};

export const getWishlistService = async (userId) => {

    const wishlist = await Wishlist.findOne({ userId })
        .populate({
            path: "products",
            select: "name description price images stock status category"
        });

    if (!wishlist) {
        throw new Error("Wishlist not found");
    }

    return wishlist;
};

export const removeFromWishlistService = async (userId, productId) => {

    const wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
        throw new Error("Wishlist not found");
    }

    // Check whether product exists in wishlist
    const productExists = wishlist.products.some(
        id => id.toString() === productId
    );

    if (!productExists) {
        throw new Error("Product not found in wishlist");
    }

    // Remove product
    wishlist.products = wishlist.products.filter(
        id => id.toString() !== productId
    );

    await wishlist.save();

    return wishlist;
};

