
import api from "./api";

// ADMIN DASHBOARD

export const getAdminDashboardStats = async () => {
    const response = await api.get("/admin/dashboard/stats");
    return response.data;
};


// USER MANAGEMENT

export const getAllUsers = async (params = {}) => {
    const response = await api.get("/admin/users", { params });
    return response.data;
};

export const getUserById = async (userId) => {
    const response = await api.get(`/admin/users/${userId}`);
    return response.data;
};

export const updateUserStatus = async (userId, isActive) => {
    const response = await api.patch(
        `/admin/users/${userId}/status`,
        { isActive }
    );
    return response.data;
};


// SELLER MANAGEMENT

export const getPendingSellers = async () => {
    const response = await api.get("/admin/sellers/pending");
    return response.data;
};

export const approveSeller = async (sellerId) => {
    const response = await api.patch(
        `/admin/sellers/${sellerId}/approve`
    );
    return response.data;
};

export const rejectSeller = async (sellerId) => {
    const response = await api.patch(
        `/admin/sellers/${sellerId}/reject`
    );
    return response.data;
};


// PRODUCT MANAGEMENT

export const getAllAdminProducts = async (params = {}) => {
    const response = await api.get("/admin/products", { params });
    return response.data;
};

export const updateAdminProductStatus = async (productId, status) => {
    const response = await api.patch(
        `/admin/products/${productId}/status`,
        { status }
    );
    return response.data;
};

export const deleteAdminProduct = async (productId) => {
    const response = await api.delete(`/admin/products/${productId}`);
    return response.data;
};


// ORDER MANAGEMENT

export const getAllAdminOrders = async (params = {}) => {
    const response = await api.get("/orders/admin-orders", { params });
    return response.data;
};

export const getAdminOrderById = async (orderId) => {
    const response = await api.get(`/admin/orders/${orderId}`);
    return response.data;
};
export const updateAdminProductFeatured = async (
    productId,
    isFeatured
) => {
    const response = await api.patch(
        `/admin/products/${productId}/featured`,
        { isFeatured }
    );

    return response.data;
};
