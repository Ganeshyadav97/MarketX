
import api from "./api";

// Register user
export const registerUser = async (userData) => {
    const response = await api.post("/users/register", {
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        password: userData.password
    });

    return response.data;
};

// Login user
export const loginUser = async (credentials) => {
    const response = await api.post("/users/login", credentials);

    return response.data;
};

// Get authenticated user profile
export const getUserProfile = async (accessToken) => {
    const response = await api.get("/users/me", {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });

    return response.data;
};

// Refresh access token
export const refreshAccessToken = async () => {
    const response = await api.post("/users/refreshtoken");

    return response.data;
};

// Logout user
export const logoutUser = async (accessToken) => {
    const response = await api.post(
        "/users/logout",
        {},
        {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        }
    );

    return response.data;
};
