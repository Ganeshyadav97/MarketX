
import {
    createReviewService,
    getProductReviewsService,
    updateReviewService,
    deleteReviewService
} from "../services/review.service.js";


// CREATE REVIEW
export const createReviewController = async (req, res) => {
    try {
        const review = await createReviewService(
            req.user.id,
            req.params.productId,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Review submitted successfully",
            review
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// GET PRODUCT REVIEWS
export const getProductReviewsController = async (req, res) => {
    try {
        const result = await getProductReviewsService(
            req.params.productId
        );

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE REVIEW
export const updateReviewController = async (req, res) => {
    try {
        const review = await updateReviewService(
            req.user.id,
            req.params.reviewId,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Review updated successfully",
            review
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE REVIEW
export const deleteReviewController = async (req, res) => {
    try {
        const result = await deleteReviewService(
            req.user.id,
            req.params.reviewId
        );

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
