
import { useEffect, useState } from "react";

import {
    getAllAdminProducts,
    updateAdminProductStatus,
    deleteAdminProduct,
    updateAdminProductFeatured
} from "../../services/admin.service";

const Products = () => {
    const [products, setProducts] = useState([]);

    const [pagination, setPagination] = useState({
        totalProducts: 0,
        currentPage: 1,
        totalPages: 0,
        limit: 10
    });

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [processingId, setProcessingId] = useState(null);

    // Fetch products
    const fetchProducts = async (page = 1) => {
        try {
            setLoading(true);
            setError("");

            const params = {
                page,
                limit: 10
            };

            if (search.trim()) {
                params.search = search.trim();
            }

            if (status) {
                params.status = status;
            }

            const response = await getAllAdminProducts(params);

            setProducts(response.products || []);
            setPagination(response.pagination || {
                totalProducts: 0,
                currentPage: 1,
                totalPages: 0,
                limit: 10
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch products"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts(1);
    }, [search, status]);

    // Update product status
    const handleStatusChange = async (productId, newStatus) => {
        try {
            setProcessingId(productId);
            setError("");

            await updateAdminProductStatus(productId, newStatus);

            setProducts((previous) =>
                previous.map((product) =>
                    product._id === productId
                        ? { ...product, status: newStatus }
                        : product
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update product status"
            );
        } finally {
            setProcessingId(null);
        }
    };

    // Feature or unfeature product
    const handleFeaturedChange = async (productId, isFeatured) => {
        try {
            setProcessingId(productId);
            setError("");

            await updateAdminProductFeatured(
                productId,
                isFeatured
            );

            setProducts((previous) =>
                previous.map((product) =>
                    product._id === productId
                        ? { ...product, isFeatured }
                        : product
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update featured status"
            );
        } finally {
            setProcessingId(null);
        }
    };

    // Delete product
    const handleDelete = async (productId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) return;

        try {
            setProcessingId(productId);
            setError("");

            await deleteAdminProduct(productId);

            const remainingProducts = products.filter(
                (product) => product._id !== productId
            );

            setProducts(remainingProducts);

            setPagination((previous) => ({
                ...previous,
                totalProducts: Math.max(
                    0,
                    previous.totalProducts - 1
                )
            }));

            if (
                remainingProducts.length === 0 &&
                pagination.currentPage > 1
            ) {
                await fetchProducts(pagination.currentPage - 1);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to delete product"
            );
        } finally {
            setProcessingId(null);
        }
    };

    const formatPrice = (price) => {
        return `₹${Number(price || 0).toLocaleString("en-IN")}`;
    };

    return (
        <div className="space-y-6">

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    Product Management
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Manage marketplace products and featured products.
                </p>
            </div>

            {/* Total Products */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">
                    Total Products
                </p>

                <h2 className="mt-2 text-2xl font-bold text-gray-800">
                    {pagination.totalProducts}
                </h2>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:grid-cols-2">

                <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
                />

                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
                >
                    <option value="">All Statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                </select>

            </div>

            {/* Error */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {/* Products Table */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                <div className="border-b border-gray-200 px-5 py-4">
                    <h2 className="font-semibold text-gray-800">
                        All Products
                    </h2>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-gray-500">
                        Loading products...
                    </div>
                ) : products.length === 0 ? (
                    <div className="p-10 text-center text-gray-500">
                        No products found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">

                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-4">Product</th>
                                    <th className="px-5 py-4">Category</th>
                                    <th className="px-5 py-4">Seller</th>
                                    <th className="px-5 py-4">Price</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Featured</th>
                                    <th className="px-5 py-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {products.map((product) => (
                                    <tr
                                        key={product._id}
                                        className="hover:bg-gray-50"
                                    >

                                        {/* Product */}
                                        <td className="px-5 py-4">
                                            <p className="font-medium text-gray-800">
                                                {product.name}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                ID: {product._id}
                                            </p>
                                        </td>

                                        {/* Category */}
                                        <td className="px-5 py-4 text-gray-600">
                                            {product.category?.name || "—"}
                                        </td>

                                        {/* Seller */}
                                        <td className="px-5 py-4 text-gray-600">
                                            {product.sellerId?.storeName ||
                                                product.sellerId?.businessName ||
                                                product.sellerId?.email ||
                                                "—"}
                                        </td>

                                        {/* Price */}
                                        <td className="px-5 py-4 font-medium text-gray-800">
                                            {formatPrice(product.price)}
                                        </td>

                                        {/* Status */}
                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    product.status === "ACTIVE"
                                                        ? "bg-green-50 text-green-700"
                                                        : "bg-gray-100 text-gray-600"
                                                }`}
                                            >
                                                {product.status}
                                            </span>
                                        </td>

                                        {/* Featured Status */}
                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    product.isFeatured
                                                        ? "bg-purple-50 text-purple-700"
                                                        : "bg-gray-100 text-gray-500"
                                                }`}
                                            >
                                                {product.isFeatured
                                                    ? "Featured"
                                                    : "Not Featured"}
                                            </span>
                                        </td>

                                        {/* Actions */}
                                        <td className="px-5 py-4">
                                            <div className="flex flex-wrap gap-2">

                                                {/* Feature / Unfeature */}
                                                <button
                                                    onClick={() =>
                                                        handleFeaturedChange(
                                                            product._id,
                                                            !product.isFeatured
                                                        )
                                                    }
                                                    disabled={
                                                        processingId === product._id
                                                    }
                                                    className={`rounded-lg px-3 py-2 text-xs font-medium text-white disabled:opacity-50 ${
                                                        product.isFeatured
                                                            ? "bg-gray-600 hover:bg-gray-700"
                                                            : "bg-purple-600 hover:bg-purple-700"
                                                    }`}
                                                >
                                                    {processingId === product._id
                                                        ? "Updating..."
                                                        : product.isFeatured
                                                            ? "Unfeature"
                                                            : "Feature"}
                                                </button>

                                                {/* Product Status */}
                                                <select
                                                    value={product.status}
                                                    disabled={
                                                        processingId === product._id
                                                    }
                                                    onChange={(e) =>
                                                        handleStatusChange(
                                                            product._id,
                                                            e.target.value
                                                        )
                                                    }
                                                    className="rounded-lg border border-gray-300 px-2 py-2 text-xs outline-none"
                                                >
                                                    <option value="ACTIVE">
                                                        Active
                                                    </option>

                                                    <option value="INACTIVE">
                                                        Inactive
                                                    </option>
                                                </select>

                                                {/* Delete */}
                                                <button
                                                    onClick={() =>
                                                        handleDelete(product._id)
                                                    }
                                                    disabled={
                                                        processingId === product._id
                                                    }
                                                    className="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                                                >
                                                    Delete
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && pagination.totalPages > 0 && (
                    <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row">

                        <p className="text-sm text-gray-500">
                            Page {pagination.currentPage} of {pagination.totalPages}
                        </p>

                        <div className="flex gap-2">

                            <button
                                disabled={pagination.currentPage <= 1}
                                onClick={() =>
                                    fetchProducts(pagination.currentPage - 1)
                                }
                                className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <button
                                disabled={
                                    pagination.currentPage >= pagination.totalPages
                                }
                                onClick={() =>
                                    fetchProducts(pagination.currentPage + 1)
                                }
                                className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
                            >
                                Next
                            </button>

                        </div>
                    </div>
                )}

            </div>

        </div>
    );
};

export default Products;
