
import jwt from "jsonwebtoken";
import crypto from "crypto";

// Generate access token
export const generateAccessToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role,
            type: "access"
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "15m"
        }
    );
};

// Generate refresh token
export const generateRefreshToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role,
            type: "refresh"
        },
        process.env.JWT_REFRESH_SECRET,
        {
            expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d"
        }
    );
};

// Hash refresh token using SHA-256
export const hashToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};
