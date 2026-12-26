
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    getMyProducts,
    createProduct
} from "../../services/product.service";

import { getCategories } from "../../services/category.service";
import { getMyStore } from "../../services/store.service";

const initialForm = {
    name: "",
    description: "",
    price: "",
    category: "",
    images: "",
    stock: "",
    SKU: ""
};

const SellerProducts = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState(initialForm);

    const [storeId, setStoreId] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Fetch store, categories and seller products
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                storeResponse,
                categoryResponse,
                productResponse
            ] = await Promise.all([
                getMyStore(),
                getCategories(),
                getMyProducts({ page: 1, limit: 100 })
            ]);

            const store =
                storeResponse.store ||
                storeResponse.data?.store ||
                storeResponse.data;

            if (!store?._id) {
                throw new Error("Please create your store first.");
            }

            setStoreId(store._id);

            const categoryList =
                categoryResponse.categories ||
                categoryResponse.data?.categories ||
                categoryResponse.data ||
                [];

            setCategories(
                Array.isArray(categoryList) ? categoryList : []
            );

            const productList = productResponse.products || [];

            setProducts(productList);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load products."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Reset form
    const resetForm = () => {
        setFormData(initialForm);
    };

    // Create Product
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const productData = {
                name: formData.name,
                description: formData.description,
                price: Number(formData.price),
                category: formData.category,
                images: formData.images
                    .split(",")
                    .map((image) => image.trim())
                    .filter(Boolean),
                stock: Number(formData.stock),
                SKU: formData.SKU,
                storeId
            };

            const response = await createProduct(productData);

            setMessage(
                response.message || "Product created successfully."
            );

            resetForm();
            await fetchData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to create product."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="py-20 text-center text-gray-600">
                Loading products...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-6 py-10">
            <div className="mx-auto max-w-7xl">

                {/* Page Header */}
                <div className="mb-8">
                    <Link
                        to="/seller/dashboard"
                        className="mb-4 inline-block text-blue-600 hover:underline"
                    >
                        ← Back to Dashboard
                    </Link>

                    <h1 className="text-3xl font-bold text-gray-900">
                        My Products
                    </h1>

                    <p className="mt-2 text-gray-600">
                        Add and view your products.
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">
                        {error}
                    </div>
                )}

                {/* Success Message */}
                {message && (
                    <div className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
                        {message}
                    </div>
                )}

                {/* Add Product Form */}
                <div className="mb-10 rounded-xl bg-white p-6 shadow-sm">

                    <h2 className="mb-6 text-xl font-bold text-gray-800">
                        Add New Product
                    </h2>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        {/* Product Name */}
                        <div>
                            <label className="mb-2 block font-medium">
                                Product Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border px-4 py-3"
                                placeholder="Enter product name"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="mb-2 block font-medium">
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                required
                                rows={4}
                                className="w-full rounded-lg border px-4 py-3"
                                placeholder="Enter product description"
                            />
                        </div>

                        {/* Price and Stock */}
                        <div className="grid gap-5 sm:grid-cols-2">

                            <div>
                                <label className="mb-2 block font-medium">
                                    Price (₹)
                                </label>

                                <input
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    min="0"
                                    step="0.01"
                                    required
                                    className="w-full rounded-lg border px-4 py-3"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block font-medium">
                                    Stock
                                </label>

                                <input
                                    type="number"
                                    name="stock"
                                    value={formData.stock}
                                    onChange={handleChange}
                                    min="0"
                                    step="1"
                                    required
                                    className="w-full rounded-lg border px-4 py-3"
                                />
                            </div>

                        </div>

                        {/* Category */}
                        <div>
                            <label className="mb-2 block font-medium">
                                Category
                            </label>

                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border px-4 py-3"
                            >
                                <option value="">
                                    Select Category
                                </option>

                                {categories.map((category) => (
                                    <option
                                        key={category._id}
                                        value={category._id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Product Images */}
                        <div>
                            <label className="mb-2 block font-medium">
                                Product Image URLs
                            </label>

                            <textarea
                                name="images"
                                value={formData.images}
                                onChange={handleChange}
                                rows={3}
                                className="w-full rounded-lg border px-4 py-3"
                                placeholder="Enter image URLs separated by commas"
                            />

                            <p className="mt-1 text-sm text-gray-500">
                                Separate multiple image URLs with commas.
                            </p>
                        </div>

                        {/* SKU */}
                        <div>
                            <label className="mb-2 block font-medium">
                                SKU
                            </label>

                            <input
                                type="text"
                                name="SKU"
                                value={formData.SKU}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border px-4 py-3"
                                placeholder="Enter product SKU"
                            />
                        </div>

                        {/* Submit */}
                        <div>
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {saving ? "Saving..." : "Add Product"}
                            </button>
                        </div>

                    </form>
                </div>

                {/* Product List */}
                <div>

                    <h2 className="mb-5 text-xl font-bold text-gray-900">
                        Your Products ({products.length})
                    </h2>

                    {products.length === 0 ? (
                        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                            <p className="text-gray-600">
                                You haven't added any products yet.
                            </p>
                        </div>
                    ) : (

                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                            {products.map((product) => (

                                <div
                                    key={product._id}
                                    className="overflow-hidden rounded-xl bg-white shadow-sm transition-shadow hover:shadow-md"
                                >

                                    {/* Product Image */}
                                    <Link
                                        to={`/seller/product/${product._id}`}
                                        className="block"
                                    >
                                        {product.images?.[0] ? (
                                            <img
                                                src={product.images[0]}
                                                alt={product.name}
                                                className="h-48 w-full object-cover transition-opacity hover:opacity-80"
                                            />
                                        ) : (
                                            <div className="flex h-48 items-center justify-center bg-gray-100 text-gray-400">
                                                No Image
                                            </div>
                                        )}
                                    </Link>

                                    {/* Product Information */}
                                    <div className="p-5">

                                        <Link
                                            to={`/seller/product/${product._id}`}
                                            className="inline-block"
                                        >
                                            <h3 className="text-lg font-bold text-gray-900 hover:text-blue-600">
                                                {product.name}
                                            </h3>
                                        </Link>

                                        <p className="mt-2 text-xl font-bold text-blue-600">
                                            ₹{product.price}
                                        </p>

                                        <p className="mt-2 text-sm text-gray-500">
                                            Category: {product.category?.name || "N/A"}
                                        </p>

                                        <p className="mt-1 text-sm text-gray-500">
                                            SKU: {product.SKU || "N/A"}
                                        </p>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Available Stock: {product.stock}
                                        </p>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Status: {product.status || "N/A"}
                                        </p>

                                        <Link to={`/seller/product/${product._id}`}
                                        className="inline-block">
                                            <p className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-800">
                                                View Product Details →
                                            </p>
                                        </Link>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

            </div>
        </div>
    );
};

export default SellerProducts;
