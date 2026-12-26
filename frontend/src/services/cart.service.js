
import api from "./api";

// Get customer cart
export const getCart = async () => {
    const response = await api.get("/cart");
    return response.data;
};

// Add product to cart
export const addToCart = async (productId, quantity = 1) => {
    const response = await api.post("/cart/items", {
        productId,
        quantity
    });

    return response.data;
};

// Update product quantity
export const updateCartItem = async (productId, quantity) => {
    const response = await api.patch(
        `/cart/items/${productId}`,
        { quantity }
    );

    return response.data;
};

// Remove product from cart
export const removeCartItem = async (productId) => {
    const response = await api.delete(
        `/cart/items/${productId}`
    );

    return response.data;
};

// Clear customer cart
export const clearCart = async () => {
    const response = await api.delete("/cart");
    return response.data;
};
