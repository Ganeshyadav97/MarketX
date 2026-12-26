
import api from "./api";

export const getProducts = async (params = {}) => {
    const response = await api.get("/products", { params });
    return response.data;
};

// Fetch only the logged-in seller's products
export const getMyProducts = async (params = {}) => {
    const response = await api.get("/products/my-products", { params });
    return response.data;
};

export const getProductById = async (productId) => {
    const response = await api.get(`/products/${productId}`);
    return response.data;
};

export const createProduct = async (productData) => {
    const response = await api.post("/products", productData);
    return response.data;
};

export const updateProduct = async (productId, productData) => {
    const response = await api.put(`/products/${productId}`, productData);
    return response.data;
};

export const deleteProduct = async (productId) => {
    const response = await api.delete(`/products/${productId}`);
    return response.data;
};

export const updateProductStock = async (productId, stock) => {
    const response = await api.patch(
        `/products/${productId}/stock`,
        { stock }
    );
    return response.data;
};

export const getFeaturedProducts = async () => {
    const response = await api.get("/products/featured");
    return response.data;
};

export const getSellerProductById = async (productId) => {
    const response = await api.get(`/products/seller/${productId}`);
    return response.data;
};
