
import api from "./api";

// Submit seller application
export const applyAsSeller = async (sellerData) => {
    const response = await api.post("/sellers/apply", sellerData);
    return response.data;
};

// Get logged-in customer's seller application
export const getSellerApplication = async () => {
    const response = await api.get("/sellers/application");
    return response.data;
};
