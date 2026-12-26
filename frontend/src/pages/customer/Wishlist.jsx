
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    getWishlist,
    removeFromWishlist
} from "../../services/wishlist.service";

const Wishlist = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [removingId, setRemovingId] = useState(null);

    // Fetch wishlist
    const fetchWishlist = async () => {
        try {
            setError("");

            const response = await getWishlist();
            setProducts(response.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch wishlist"
            );
        }
    };

    useEffect(() => {
        const loadWishlist = async () => {
            try {
                await fetchWishlist();
            } finally {
                setLoading(false);
            }
        };

        loadWishlist();
    }, []);

    // Remove product from wishlist
    const handleRemove = async (productId) => {
        try {
            setRemovingId(productId);
            setError("");

            await removeFromWishlist(productId);

            setProducts((prev) =>
                prev.filter((product) => product._id !== productId)
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to remove product"
            );
        } finally {
            setRemovingId(null);
        }
    };

    if (loading) {
        return (
            <div className="py-20 text-center text-gray-600">
                Loading wishlist...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-6 py-12">
            <div className="mx-auto max-w-7xl">

                <h1 className="mb-8 text-3xl font-bold text-gray-900">
                    My Wishlist
                </h1>

                {error && (
                    <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-600">
                        {error}
                    </div>
                )}

                {products.length === 0 ? (
                    <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Your Wishlist is Empty
                        </h2>

                        <p className="mt-3 text-gray-500">
                            Save products you love to find them easily later.
                        </p>

                        <Link
                            to="/products"
                            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                        >
                            Explore Products
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                        {products.map((product) => (
                            <div
                                key={product._id}
                                className="overflow-hidden rounded-xl bg-white shadow-sm"
                            >
                                {/* Product Image */}
                                <Link to={`/products/${product._id}`}>
                                    <div className="flex h-52 items-center justify-center bg-gray-100">
                                        {product.images?.[0] ? (
                                            <img
                                                src={product.images[0]}
                                                alt={product.name}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-gray-400">
                                                No image available
                                            </span>
                                        )}
                                    </div>
                                </Link>

                                {/* Product Details */}
                                <div className="p-4">
                                    <Link
                                        to={`/products/${product._id}`}
                                        className="text-lg font-semibold text-gray-800 hover:text-blue-600"
                                    >
                                        {product.name}
                                    </Link>

                                    <p className="mt-2 text-xl font-bold text-blue-600">
                                        ₹{product.price}
                                    </p>

                                    <p className="mt-1 text-sm text-gray-500">
                                        {product.stock > 0
                                            ? "In Stock"
                                            : "Out of Stock"}
                                    </p>

                                    <div className="mt-4 flex gap-2">
                                        <Link
                                            to={`/products/${product._id}`}
                                            className="flex-1 rounded-lg bg-blue-600 py-2 text-center font-medium text-white hover:bg-blue-700"
                                        >
                                            View Product
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() => handleRemove(product._id)}
                                            disabled={removingId === product._id}
                                            className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                                        >
                                            {removingId === product._id
                                                ? "Removing..."
                                                : "Remove"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                    </div>
                )}
            </div>
        </div>
    );
};

export default Wishlist;
