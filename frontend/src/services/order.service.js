
import api from "./api";

// ==========================================
// CUSTOMER ORDER SERVICES
// ==========================================

// Create order from customer cart
export const checkoutOrder = async (shippingAddress) => {
    const response = await api.post("/orders/checkout", {
        shippingAddress
    });

    return response.data;
};

// Get customer's orders
export const getMyOrders = async () => {
    const response = await api.get("/orders/my-orders");
    return response.data;
};

// Get order details
export const getOrderById = async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
};

// Cancel order
export const cancelOrder = async (orderId) => {
    const response = await api.patch(
        `/orders/${orderId}/cancel`
    );

    return response.data;
};

// ==========================================
// SELLER ORDER SERVICES
// ==========================================

// Get seller's orders
export const getSellerOrders = async () => {
    const response = await api.get("/orders/seller-orders");
    return response.data;
};

// Update seller order status
export const updateSellerOrderStatus = async (
    orderId,
    status,
    note = ""
) => {
    const response = await api.patch(
        `/orders/${orderId}/status`,
        {
            status,
            note
        }
    );

    return response.data;
};
