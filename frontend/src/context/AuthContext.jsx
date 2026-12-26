
import {
    createContext,
    useState,
    useEffect,
    useRef
} from "react";

import {
    logoutUser,
    refreshAccessToken,
    getUserProfile
} from "../services/auth.service";

import { setAuthTokenHandlers } from "../services/api";

export const AuthContext = createContext();

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    const initialized = useRef(false);

    // Store the latest access token
    const tokenRef = useRef(null);

    // Update token in both ref and state
    const updateAccessToken = (token) => {
        tokenRef.current = token;
        setAccessToken(token);
    };

    // Connect Axios with AuthContext
    useEffect(() => {
        setAuthTokenHandlers(
            () => tokenRef.current,
            updateAccessToken
        );
    }, []);

    // Login
    const login = (userData, token) => {
        setUser(userData);
        updateAccessToken(token);
        setIsAuthenticated(true);
    };

    // Logout
    const logout = async () => {
        try {
            if (tokenRef.current) {
                await logoutUser(tokenRef.current);
            }
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            setUser(null);
            updateAccessToken(null);
            setIsAuthenticated(false);
        }
    };

    // Restore session after browser refresh
    useEffect(() => {
        if (initialized.current) return;

        initialized.current = true;

        const restoreSession = async () => {
            try {
                const response = await refreshAccessToken();

                const token = response.accessToken;

                const profileResponse = await getUserProfile(token);

                login(profileResponse.user, token);

            } catch (error) {
                setUser(null);
                updateAccessToken(null);
                setIsAuthenticated(false);

            } finally {
                setLoading(false);
            }
        };

        restoreSession();
    }, []);

    const value = {
        user,
        accessToken,
        isAuthenticated,
        loading,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;
