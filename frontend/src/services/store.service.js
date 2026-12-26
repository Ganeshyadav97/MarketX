
import api from "./api";

// Get logged-in seller's store
export const getMyStore = async () => {
    const response = await api.get("/stores/me");
    return response.data;
};

// Create seller store
export const createStore = async (storeData) => {
    const response = await api.post("/stores", storeData);
    return response.data;
};

// Update seller store
export const updateMyStore = async (storeData) => {
    const response = await api.patch("/stores/me", storeData);
    return response.data;
};
