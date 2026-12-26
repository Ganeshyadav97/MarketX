
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json"
    },
    withCredentials: true
});

let getAccessToken = () => null;
let setAccessToken = () => {};

export const setAuthTokenHandlers = (getToken, setToken) => {
    getAccessToken = getToken;
    setAccessToken = setToken;
};

// Shared refresh request
let refreshPromise = null;

// Request Interceptor
api.interceptors.request.use(
    (config) => {
        const token = getAccessToken();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor
api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (!originalRequest) {
            return Promise.reject(error);
        }

        if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !originalRequest.url?.includes("/users/refreshtoken") &&
            !originalRequest.url?.includes("/users/login") &&
            !originalRequest.url?.includes("/users/register")
        ) {
            originalRequest._retry = true;

            try {
                // Create only one refresh request
                if (!refreshPromise) {
                    refreshPromise = axios.post(
                        `${import.meta.env.VITE_API_URL}/users/refreshtoken`,
                        {},
                        { withCredentials: true }
                    )
                    .then((response) => {
                        const newToken = response.data.accessToken;

                        setAccessToken(newToken);

                        return newToken;
                    })
                    .finally(() => {
                        refreshPromise = null;
                    });
                }

                // Wait for the shared refresh request
                const newToken = await refreshPromise;

                // Retry original request
                originalRequest.headers.Authorization =
                    `Bearer ${newToken}`;

                return api(originalRequest);

            } catch (refreshError) {
                setAccessToken(null);

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
