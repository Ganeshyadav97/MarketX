
import bcrypt from "bcryptjs";
import User from "../models/userSchema.js";
import jwt from "jsonwebtoken";
import {
    generateAccessToken,
    generateRefreshToken,
    hashToken
} from "../utils/token.js";
export const registerUserService = async (userData) => {
    const { firstName, lastName, email, password,role} = userData;
    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        throw new Error("Email already registered");
    }
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    // Create user
    const user = await User.create({
        firstName,
        lastName,
        email,
        password: hashedPassword,
        role
    });

    return user;
};
export const loginUserService = async (email, password) => {
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
        throw new Error("Invalid email or password");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        throw new Error("Invalid email or password");
    }

    if (!user.isActive) {
        throw new Error(
            "Your account has been deactivated by the administrator. Please contact support."
        );
    }

    return user;
};
export const getUserProfileService = async (userId) => {
    const user = await User.findById(userId).select("-password");
    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }
    return user;
};


export const refreshTokenService = async (refreshToken) => {

    // 1. Verify refresh token
    let decoded;

    try {
        decoded = jwt.verify(
            refreshToken,
            process.env.JWT_REFRESH_SECRET
        );
    } catch (error) {
        throw new Error("Invalid or expired refresh token");
    }

    // 2. Check token type
    if (decoded.type !== "refresh") {
        throw new Error("Invalid refresh token");
    }

    // 3. Find user and stored refresh token hash
    const user = await User.findById(decoded.id)
        .select("+refreshToken");

    if (!user || !user.refreshToken) {
        throw new Error("Refresh token not found");
    }

    // 4. Hash received refresh token
    const hashedToken = hashToken(refreshToken);

    // 5. Compare hashes
    if (hashedToken !== user.refreshToken) {
        throw new Error("Invalid refresh token");
    }

    // 6. Generate new tokens
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    const newHashedToken = hashToken(newRefreshToken);

    // 7. Atomically replace old refresh token hash
    const updatedUser = await User.findOneAndUpdate(
        {
            _id: decoded.id,
            refreshToken: hashedToken
        },
        {
            $set: {
                refreshToken: newHashedToken
            }
        },
        {
            new: true
        }
    );

    // 8. If another request already rotated the token
    if (!updatedUser) {
        throw new Error("Refresh token already used");
    }
    // 9. Return new tokens
    return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
    };
};

export const logoutUserService = async (userId) => {

    const user = await User.findById(userId);

    if (!user) {
        throw new Error("User not found");
    }

    // Invalidate refresh token
    user.refreshToken = null;

    await user.save();

    return true;
};