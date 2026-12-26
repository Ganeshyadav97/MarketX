
import Cart from "../models/cart.model.js";
import Product from "../models/product.model.js";


export const addToCartService = async (userId, productId, quantity) => {
    const product = await Product.findById(productId);

    if (!product) {
        throw new Error("Product not found");
    }

    if (product.status !== "ACTIVE") {
        throw new Error("Product is not available");
    }

    if (quantity > product.stock) {
        throw new Error("Requested quantity exceeds available stock");
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
        cart = await Cart.create({
            userId,
            items: [],
            subtotal: 0
        });
    }

    // Handle existing cart documents without subtotal
    if (typeof cart.subtotal !== "number") {
        cart.subtotal = cart.items.reduce((total, item) => {
            return total + (
                item.selected ? item.price * item.quantity : 0
            );
        }, 0);
    }

    const existingItem = cart.items.find(
        item => item.productId.toString() === productId
    );

    if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;

        if (newQuantity > product.stock) {
            throw new Error("Requested quantity exceeds available stock");
        }

        const oldItemTotal = existingItem.price * existingItem.quantity;

        existingItem.quantity = newQuantity;
        existingItem.price = product.price;

        const newItemTotal = existingItem.price * existingItem.quantity;

        if (existingItem.selected) {
            cart.subtotal += newItemTotal - oldItemTotal;
        }

    } else {
        cart.items.push({
            productId,
            quantity,
            price: product.price,
            selected: true
        });

        cart.subtotal += product.price * quantity;
    }

    await cart.save();

    return cart;
};




export const getCartService = async (userId) => {
    const cart = await Cart.findOne({ userId })
        .populate({
            path: "items.productId",
            select: "name images stock status"
        });

    if (!cart) {
        throw new Error("Cart not found");
    }

    const items = cart.items.map(item => ({
        product: item.productId,
        quantity: item.quantity,
        price: item.price,
        selected: item.selected,
        itemTotal: item.price * item.quantity
    }));

    const totalItems = items.reduce(
        (total, item) => total + item.quantity,
        0
    );

    return {
        items,
        subtotal: cart.subtotal,
        totalItems
    };
};



export const updateCartQuantityService = async (userId, productId, quantity) => {
    const cart = await Cart.findOne({ userId });

    if (!cart) {
        throw new Error("Cart not found");
    }

    const item = cart.items.find(
        item => item.productId.toString() === productId
    );

    if (!item) {
        throw new Error("Product not found in cart");
    }

    const product = await Product.findById(productId);

    if (!product || product.status !== "ACTIVE") {
        throw new Error("Product is not available");
    }

    if (quantity > product.stock) {
        throw new Error("Requested quantity exceeds available stock");
    }

    // Initialize subtotal for older cart documents
    if (typeof cart.subtotal !== "number") {
        cart.subtotal = cart.items.reduce((total, cartItem) => {
            return total + (
                cartItem.selected
                    ? cartItem.price * cartItem.quantity
                    : 0
            );
        }, 0);
    }

    const oldItemTotal = item.price * item.quantity;

    item.quantity = quantity;
    item.price = product.price;

    const newItemTotal = item.price * item.quantity;

    if (item.selected) {
        cart.subtotal += newItemTotal - oldItemTotal;
    }

    await cart.save();

    return cart;
};


export const removeCartItemService = async (userId, productId) => {
    const cart = await Cart.findOne({ userId });

    if (!cart) {
        throw new Error("Cart not found");
    }

    const item = cart.items.find(
        item => item.productId.toString() === productId
    );

    if (!item) {
        throw new Error("Product not found in cart");
    }

    // Initialize subtotal for older cart documents
    if (typeof cart.subtotal !== "number") {
        cart.subtotal = cart.items.reduce((total, cartItem) => {
            return total + (
                cartItem.selected
                    ? cartItem.price * cartItem.quantity
                    : 0
            );
        }, 0);
    }

    // Subtract the removed item's total
    if (item.selected) {
        cart.subtotal -= item.price * item.quantity;
    }

    // Remove the item
    cart.items = cart.items.filter(
        item => item.productId.toString() !== productId
    );

    await cart.save();

    return cart;
};


export const clearCartService = async (userId) => {
    const cart = await Cart.findOne({ userId });

    if (!cart) {
        throw new Error("Cart not found");
    }

    cart.items = [];
    cart.subtotal = 0;

    await cart.save();

    return cart;
};
