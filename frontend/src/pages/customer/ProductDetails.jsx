
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { getProductById } from "../../services/product.service";
import { addToCart } from "../../services/cart.service";
import { addToWishlist } from "../../services/wishlist.service";

const ProductDetails = () => {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Cart states
    const [addingToCart, setAddingToCart] = useState(false);
    const [cartMessage, setCartMessage] = useState("");
    const [cartError, setCartError] = useState("");

    // Wishlist states
    const [addingToWishlist, setAddingToWishlist] = useState(false);
    const [wishlistMessage, setWishlistMessage] = useState("");
    const [wishlistError, setWishlistError] = useState("");

    // Fetch product details
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getProductById(id);

                setProduct(response.product);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to fetch product details"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    // Add product to cart
    const handleAddToCart = async () => {
        try {
            setAddingToCart(true);
            setCartMessage("");
            setCartError("");

            const response = await addToCart(product._id, 1);

            setCartMessage(
                response.message ||
                "Product added to cart successfully"
            );
        } catch (err) {
            setCartError(
                err.response?.data?.message ||
                "Failed to add product to cart"
            );
        } finally {
            setAddingToCart(false);
        }
    };

    // Add product to wishlist
    const handleAddToWishlist = async () => {
        try {
            setAddingToWishlist(true);
            setWishlistMessage("");
            setWishlistError("");

            const response = await addToWishlist(product._id);

            setWishlistMessage(
                response.message ||
                "Product added to wishlist successfully"
            );
        } catch (err) {
            setWishlistError(
                err.response?.data?.message ||
                "Failed to add product to wishlist"
            );
        } finally {
            setAddingToWishlist(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="py-20 text-center text-gray-600">
                Loading product details...
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="py-20 text-center">
                <p className="text-red-600">{error}</p>

                <Link
                    to="/products"
                    className="mt-4 inline-block text-blue-600 hover:underline"
                >
                    Back to Products
                </Link>
            </div>
        );
    }

    // Product not found
    if (!product) {
        return (
            <div className="py-20 text-center">
                <p className="text-gray-600">
                    Product not found.
                </p>

                <Link
                    to="/products"
                    className="mt-4 inline-block text-blue-600 hover:underline"
                >
                    Back to Products
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-6 py-12">
            <div className="mx-auto max-w-7xl">

                {/* Back to Products */}
                <Link
                    to="/products"
                    className="mb-8 inline-block font-medium text-blue-600 hover:underline"
                >
                    ← Back to Products
                </Link>

                <div className="grid grid-cols-1 gap-10 rounded-xl bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">

                    {/* Product Image */}
                    <div className="flex min-h-80 items-center justify-center rounded-xl bg-gray-100">
                        {product.images?.[0] ? (
                            <img
                                src={product.images[0]}
                                alt={product.name}
                                className="max-h-96 w-full rounded-xl object-contain"
                            />
                        ) : (
                            <p className="text-gray-400">
                                No image available
                            </p>
                        )}
                    </div>

                    {/* Product Information */}
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {product.name}
                        </h1>

                        <p className="mt-5 text-3xl font-bold text-blue-600">
                            ₹{product.price}
                        </p>

                        <p className="mt-6 leading-7 text-gray-600">
                            {product.description}
                        </p>

                        {/* Additional Details */}
                        <div className="mt-6 space-y-3 border-t pt-6">
                            <p className="text-gray-700">
                                <span className="font-semibold">
                                    Category:
                                </span>{" "}
                                {product.category?.name || "N/A"}
                            </p>

                            <p className="text-gray-700">
                                <span className="font-semibold">
                                    SKU:
                                </span>{" "}
                                {product.SKU || "N/A"}
                            </p>

                            <p className="text-gray-700">
                                <span className="font-semibold">
                                    Availability:
                                </span>{" "}
                                {product.stock > 0
                                    ? `${product.stock} available`
                                    : "Out of stock"}
                            </p>
                        </div>

                        {/* Add to Cart Feedback */}
                        {cartMessage && (
                            <p className="mt-4 text-sm text-green-600">
                                {cartMessage}
                            </p>
                        )}

                        {cartError && (
                            <p className="mt-4 text-sm text-red-600">
                                {cartError}
                            </p>
                        )}

                        {/* Add to Cart Button */}
                        <button
                            type="button"
                            onClick={handleAddToCart}
                            disabled={
                                product.stock <= 0 || addingToCart
                            }
                            className="mt-8 w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                        >
                            {addingToCart
                                ? "Adding..."
                                : product.stock > 0
                                    ? "Add to Cart"
                                    : "Out of Stock"}
                        </button>

                        {/* Add to Wishlist Feedback */}
                        {wishlistMessage && (
                            <p className="mt-3 text-sm text-green-600">
                                {wishlistMessage}
                            </p>
                        )}

                        {wishlistError && (
                            <p className="mt-3 text-sm text-red-600">
                                {wishlistError}
                            </p>
                        )}

                        {/* Add to Wishlist Button */}
                        <button
                            type="button"
                            onClick={handleAddToWishlist}
                            disabled={addingToWishlist}
                            className="mt-3 w-full rounded-lg border border-blue-600 px-6 py-3 font-semibold text-blue-600 transition hover:bg-blue-50 disabled:opacity-50"
                        >
                            {addingToWishlist
                                ? "Adding..."
                                : "Add to Wishlist"}
                        </button>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;
