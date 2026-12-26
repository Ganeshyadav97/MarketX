
import api from "./api";

export const createPaymentOrder = async (orderId) => {
    const response = await api.post("/payments/create-order", { orderId });
    return response.data;
};

export const verifyPayment = async (paymentDetails) => {
    const response = await api.post("/payments/verify", paymentDetails);
    return response.data;
};
