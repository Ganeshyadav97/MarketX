
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    getCart,
    updateCartItem,
    removeCartItem,
    clearCart
} from "../../services/cart.service";

const Cart = () => {
    const [cartItems, setCartItems] = useState([]);
    const [subtotal, setSubtotal] = useState(0);
    const [totalItems, setTotalItems] = useState(0);

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");

    // Fetch cart details
    const fetchCart = async () => {
        try {
            setError("");

            const response = await getCart();

            setCartItems(response.items || []);
            setSubtotal(response.subtotal || 0);
            setTotalItems(response.totalItems || 0);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch your cart"
            );
        }
    };

    // Load cart when component mounts
    useEffect(() => {
        const loadCart = async () => {
            try {
                setLoading(true);
                await fetchCart();
            } finally {
                setLoading(false);
            }
        };

        loadCart();
    }, []);

    // Update product quantity
    const handleQuantityChange = async (productId, quantity) => {
        if (quantity < 1) return;

        try {
            setUpdating(true);
            setError("");

            await updateCartItem(productId, quantity);

            await fetchCart();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update quantity"
            );
        } finally {
            setUpdating(false);
        }
    };

    // Remove individual product
    const handleRemoveItem = async (productId) => {
        try {
            setUpdating(true);
            setError("");

            await removeCartItem(productId);

            await fetchCart();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to remove product"
            );
        } finally {
            setUpdating(false);
        }
    };

    // Clear entire cart
    const handleClearCart = async () => {
        try {
            setUpdating(true);
            setError("");

            await clearCart();

            await fetchCart();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to clear cart"
            );
        } finally {
            setUpdating(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="py-20 text-center text-gray-600">
                Loading your cart...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-6 py-12">
            <div className="mx-auto max-w-7xl">

                {/* Page Header */}
                <div className="mb-8 flex items-center justify-between">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Shopping Cart
                    </h1>

                    {cartItems.length > 0 && (
                        <button
                            type="button"
                            onClick={handleClearCart}
                            disabled={updating}
                            className="font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                        >
                            Clear Cart
                        </button>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-600">
                        {error}
                    </div>
                )}

                {/* Empty Cart */}
                {cartItems.length === 0 ? (
                    <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Your Cart is Empty
                        </h2>

                        <p className="mt-3 text-gray-500">
                            You haven't added any products to your cart yet.
                        </p>

                        <Link
                            to="/products"
                            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                        >
                            Continue Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

                        {/* Cart Items */}
                        <div className="space-y-5 lg:col-span-2">

                            {cartItems.map((item) => {
                                const product = item.productId;

                                if (!product) return null;

                                return (
                                    <div
                                        key={product._id}
                                        className="flex flex-col gap-5 rounded-xl bg-white p-5 shadow-sm sm:flex-row"
                                    >
                                        {/* Product Image */}
                                        <div className="flex h-32 w-full items-center justify-center rounded-lg bg-gray-100 sm:w-36">
                                            {product.images?.[0] ? (
                                                <img
                                                    src={product.images[0]}
                                                    alt={product.name}
                                                    className="h-full w-full rounded-lg object-contain"
                                                />
                                            ) : (
                                                <span className="text-sm text-gray-400">
                                                    No image available
                                                </span>
                                            )}
                                        </div>

                                        {/* Product Information */}
                                        <div className="flex-1">
                                            <Link
                                                to={`/products/${product._id}`}
                                                className="text-lg font-semibold text-gray-800 hover:text-blue-600"
                                            >
                                                {product.name}
                                            </Link>

                                            <p className="mt-2 text-lg font-bold text-blue-600">
                                                ₹{item.price}
                                            </p>

                                            {/* Quantity Controls */}
                                            <div className="mt-4 flex items-center gap-3">
                                                <span className="text-sm text-gray-600">
                                                    Quantity:
                                                </span>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            product._id,
                                                            item.quantity - 1
                                                        )
                                                    }
                                                    disabled={
                                                        updating ||
                                                        item.quantity <= 1
                                                    }
                                                    className="rounded border px-3 py-1 disabled:opacity-40"
                                                >
                                                    -
                                                </button>

                                                <span className="font-semibold">
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            product._id,
                                                            item.quantity + 1
                                                        )
                                                    }
                                                    disabled={
                                                        updating ||
                                                        item.quantity >= product.stock
                                                    }
                                                    className="rounded border px-3 py-1 disabled:opacity-40"
                                                >
                                                    +
                                                </button>
                                            </div>

                                            {/* Item Total */}
                                            <p className="mt-3 font-semibold text-gray-700">
                                                Item Total: ₹
                                                {item.price * item.quantity}
                                            </p>

                                            {/* Remove Product */}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemoveItem(product._id)
                                                }
                                                disabled={updating}
                                                className="mt-3 text-sm font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}

                        </div>

                        {/* Order Summary */}
                        <aside className="h-fit rounded-xl bg-white p-6 shadow-sm">
                            <h2 className="text-xl font-bold text-gray-900">
                                Order Summary
                            </h2>

                            <div className="mt-6 space-y-4">
                                <div className="flex justify-between text-gray-600">
                                    <span>Total Items</span>
                                    <span>{totalItems}</span>
                                </div>

                                <div className="flex justify-between border-t pt-4 text-lg font-bold text-gray-900">
                                    <span>Subtotal</span>
                                    <span>₹{subtotal}</span>
                                </div>
                            </div>

                            {/* Checkout */}
                            <Link
                                to="/checkout"
                                className="mt-6 block w-full rounded-lg bg-blue-600 py-3 text-center font-semibold text-white hover:bg-blue-700"
                            >
                                Proceed to Checkout
                            </Link>

                            <Link
                                to="/products"
                                className="mt-4 block text-center font-medium text-blue-600 hover:underline"
                            >
                                Continue Shopping
                            </Link>
                        </aside>

                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;
