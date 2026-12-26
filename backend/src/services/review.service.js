
import Review from "../models/review.model.js";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";

// CREATE REVIEW
export const createReviewService = async (userId, productId, data) => {

    // Check whether the product exists
    const product = await Product.findById(productId);

    if (!product) {
        throw new Error("Product not found");
    }

    // Find a delivered order belonging to this customer
    const order = await Order.findOne({
        userId,
        orderStatus: "DELIVERED",
        "items.productId": productId
    });

    if (!order) {
        throw new Error("You can review only products you have received");
    }

    // Check whether the customer already reviewed this product
    const existingReview = await Review.findOne({
        userId,
        productId
    });

    if (existingReview) {
        throw new Error("You have already reviewed this product");
    }

    // Create review
    const review = await Review.create({
        userId,
        productId,
        orderId: order._id,
        rating: data.rating,
        comment: data.comment
    });

    return review;
};


// GET PRODUCT REVIEWS
export const getProductReviewsService = async (productId) => {

    const product = await Product.findById(productId);

    if (!product) {
        throw new Error("Product not found");
    }

    const reviews = await Review.find({ productId })
        .populate("userId", "name")
        .sort({ createdAt: -1 });

    const totalReviews = reviews.length;

    const averageRating = totalReviews
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews
        : 0;

    return {
        totalReviews,
        averageRating: Number(averageRating.toFixed(1)),
        reviews
    };
};


// UPDATE REVIEW
export const updateReviewService = async (userId, reviewId, data) => {

    const review = await Review.findById(reviewId);

    if (!review) {
        throw new Error("Review not found");
    }

    // Check ownership
    if (review.userId.toString() !== userId.toString()) {
        throw new Error("You are not authorized to update this review");
    }

    review.rating = data.rating ?? review.rating;
    review.comment = data.comment ?? review.comment;

    await review.save();

    return review;
};


// DELETE REVIEW
export const deleteReviewService = async (userId, reviewId) => {

    const review = await Review.findById(reviewId);

    if (!review) {
        throw new Error("Review not found");
    }

    // Check ownership
    if (review.userId.toString() !== userId.toString()) {
        throw new Error("You are not authorized to delete this review");
    }

    await Review.findByIdAndDelete(reviewId);

    return {
        message: "Review deleted successfully"
    };
};
