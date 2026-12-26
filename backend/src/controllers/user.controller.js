
import { loginUserService,registerUserService,getUserProfileService,refreshTokenService,logoutUserService} from "../services/user.service.js";
import {
    generateAccessToken,
    generateRefreshToken,
    hashToken
} from "../utils/token.js";
import User from "../models/userSchema.js";
import jwt from "jsonwebtoken";
export const registerUser = async (req, res) => {
    try {
        const user = await registerUserService(req.body);
        res.status(201).json({
            success: true,
            message: "User registered successfully",
            user
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await loginUserService(email, password);

        // Generate tokens
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        // Hash refresh token
        const hashedRefreshToken = hashToken(refreshToken);

        // Store hash in MongoDB
        user.refreshToken = hashedRefreshToken;
        await user.save();

        // Store actual refresh token in HttpOnly cookie
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            accessToken,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.message
        });
    }
};
export const getProfile = async (req, res) => {
    try {
        const user = await getUserProfileService(req.user.id);
        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message
        });
    }
};
export const refreshTokenController = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is required"
      });
    }

    const tokens = await refreshTokenService(refreshToken);

    res.cookie("refreshToken", tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      accessToken: tokens.accessToken
    });

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message
    });
  }
};
export const logoutUserController = async (req, res) => {
  try {
    const userId = req.user.id;
    // Remove refresh token hash from MongoDB
    await logoutUserService(userId);
    // Clear refresh token cookie from browser
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};