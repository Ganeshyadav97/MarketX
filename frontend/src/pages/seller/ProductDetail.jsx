
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

import {
    getSellerProductById,
    updateProduct,
    updateProductStock,
    deleteProduct
} from "../../services/product.service";

import { getCategories } from "../../services/category.service";

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [editing, setEditing] = useState(false);
    const [updatingStock, setUpdatingStock] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        category: "",
        images: "",
        stock: "",
        SKU: ""
    });

    const [stock, setStock] = useState("");

    // Fetch product details
    const fetchProduct = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getSellerProductById(id);
            const fetchedProduct = response.product;

            setProduct(fetchedProduct);
            setStock(fetchedProduct.stock);

            setFormData({
                name: fetchedProduct.name || "",
                description: fetchedProduct.description || "",
                price: fetchedProduct.price ?? "",
                category:
                    fetchedProduct.category?._id ||
                    fetchedProduct.category ||
                    "",
                images: fetchedProduct.images?.join(", ") || "",
                stock: fetchedProduct.stock ?? "",
                SKU: fetchedProduct.SKU || ""
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch product details."
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch categories
    const fetchCategories = async () => {
        try {
            const response = await getCategories();

            const categoryList =
                response.categories ||
                response.data?.categories ||
                response.data ||
                [];

            setCategories(
                Array.isArray(categoryList) ? categoryList : []
            );
        } catch (err) {
            console.error("Failed to fetch categories:", err);
        }
    };

    useEffect(() => {
        fetchProduct();
        fetchCategories();
    }, [id]);

    // Handle edit form changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Update product
    const handleUpdateProduct = async (e) => {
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
                SKU: formData.SKU
            };

            const response = await updateProduct(id, productData);

            setMessage(
                response.message || "Product updated successfully."
            );

            setEditing(false);
            await fetchProduct();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update product."
            );
        } finally {
            setSaving(false);
        }
    };

    // Update stock
    const handleStockUpdate = async () => {
        try {
            const updatedStock = Number(stock);

            if (!Number.isInteger(updatedStock) || updatedStock < 0) {
                setError("Stock must be a non-negative whole number.");
                return;
            }

            setSaving(true);
            setError("");
            setMessage("");

            const response = await updateProductStock(id, updatedStock);

            setMessage(
                response.message || "Stock updated successfully."
            );

            setUpdatingStock(false);
            await fetchProduct();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update stock."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete product
    const handleDelete = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) return;

        try {
            setDeleting(true);
            setError("");

            await deleteProduct(id);

            navigate("/seller/products", {
                replace: true,
                state: {
                    message: "Product deleted successfully."
                }
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to delete product."
            );
        } finally {
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="py-20 text-center text-gray-600">
                Loading product details...
            </div>
        );
    }

    if (error && !product) {
        return (
            <div className="min-h-screen p-10 text-center">
                <p className="text-red-600">{error}</p>

                <Link
                    to="/seller/products"
                    className="mt-4 inline-block text-blue-600 hover:underline"
                >
                    Back to My Products
                </Link>
            </div>
        );
    }

    if (!product) return null;

    return (
        <div className="min-h-screen bg-gray-50 px-6 py-10">
            <div className="mx-auto max-w-5xl">

                {/* Back Button */}
                <Link
                    to="/seller/products"
                    className="mb-6 inline-block text-blue-600 hover:underline"
                >
                    ← Back to My Products
                </Link>

                {/* Messages */}
                {error && (
                    <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
                        {message}
                    </div>
                )}

                {/* Product Details */}
                <div className="overflow-hidden rounded-xl bg-white shadow-sm">

                    <div className="grid gap-8 p-6 md:grid-cols-2">

                        {/* Product Image */}
                        <div>
                            {product.images?.length > 0 ? (
                                <img
                                    src={product.images[0]}
                                    alt={product.name}
                                    className="h-80 w-full rounded-lg object-cover"
                                />
                            ) : (
                                <div className="flex h-80 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                                    No Image Available
                                </div>
                            )}

                            {/* Additional Images */}
                            {product.images?.length > 1 && (
                                <div className="mt-4 grid grid-cols-4 gap-3">
                                    {product.images.slice(1).map((image, index) => (
                                        <img
                                            key={index}
                                            src={image}
                                            alt={`${product.name} ${index + 2}`}
                                            className="h-20 w-full rounded-lg object-cover"
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Product Information */}
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">
                                {product.name}
                            </h1>

                            <p className="mt-4 text-2xl font-bold text-blue-600">
                                ₹{product.price}
                            </p>

                            <div className="mt-6 space-y-4">

                                <div>
                                    <h3 className="font-semibold text-gray-800">
                                        Description
                                    </h3>
                                    <p className="mt-1 text-gray-600 whitespace-pre-line">
                                        {product.description || "No description available"}
                                    </p>
                                </div>

                                <div>
                                    <h3 className="font-semibold text-gray-800">
                                        Category
                                    </h3>
                                    <p className="mt-1 text-gray-600">
                                        {product.category?.name || "N/A"}
                                    </p>
                                </div>

                                <div>
                                    <h3 className="font-semibold text-gray-800">
                                        SKU
                                    </h3>
                                    <p className="mt-1 text-gray-600">
                                        {product.SKU || "N/A"}
                                    </p>
                                </div>

                                <div>
                                    <h3 className="font-semibold text-gray-800">
                                        Available Stock
                                    </h3>
                                    <p className="mt-1 text-gray-600">
                                        {product.stock}
                                    </p>
                                </div>

                                <div>
                                    <h3 className="font-semibold text-gray-800">
                                        Product Status
                                    </h3>
                                    <p className="mt-1 text-gray-600">
                                        {product.status || "N/A"}
                                    </p>
                                </div>

                                <div>
                                    <h3 className="font-semibold text-gray-800">
                                        Created At
                                    </h3>
                                    <p className="mt-1 text-gray-600">
                                        {product.createdAt
                                            ? new Date(product.createdAt).toLocaleDateString()
                                            : "N/A"}
                                    </p>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>

                {/* Management Actions */}
                <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">

                    <h2 className="mb-5 text-xl font-bold text-gray-900">
                        Manage Product
                    </h2>

                    <div className="flex flex-wrap gap-3">

                        <button
                            type="button"
                            onClick={() => {
                                setEditing(!editing);
                                setUpdatingStock(false);
                                setError("");
                                setMessage("");
                            }}
                            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                        >
                            {editing ? "Cancel Edit" : "Edit Product"}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setUpdatingStock(!updatingStock);
                                setEditing(false);
                                setStock(product.stock);
                                setError("");
                                setMessage("");
                            }}
                            className="rounded-lg bg-gray-800 px-5 py-3 font-semibold text-white hover:bg-gray-900"
                        >
                            Update Stock
                        </button>

                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={deleting}
                            className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                            {deleting ? "Deleting..." : "Delete Product"}
                        </button>

                    </div>

                    {/* Edit Product Form */}
                    {editing && (
                        <form
                            onSubmit={handleUpdateProduct}
                            className="mt-8 space-y-5 border-t pt-6"
                        >
                            <h3 className="text-lg font-bold text-gray-800">
                                Edit Product Information
                            </h3>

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
                                />
                            </div>

                            <div>
                                <label className="mb-2 block font-medium">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows={4}
                                    required
                                    className="w-full rounded-lg border px-4 py-3"
                                />
                            </div>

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
                            </div>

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
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </form>
                    )}

                    {/* Update Stock Form */}
                    {updatingStock && (
                        <div className="mt-8 border-t pt-6">

                            <h3 className="mb-4 text-lg font-bold text-gray-800">
                                Update Available Stock
                            </h3>

                            <div className="flex flex-wrap gap-3">

                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={stock}
                                    onChange={(e) => setStock(e.target.value)}
                                    className="w-full max-w-xs rounded-lg border px-4 py-3"
                                    placeholder="Enter new stock"
                                />

                                <button
                                    type="button"
                                    onClick={handleStockUpdate}
                                    disabled={saving}
                                    className="rounded-lg bg-gray-800 px-6 py-3 font-semibold text-white hover:bg-gray-900 disabled:opacity-50"
                                >
                                    {saving ? "Updating..." : "Save Stock"}
                                </button>

                            </div>
                        </div>
                    )}

                </div>

            </div>
        </div>
    );
};

export default ProductDetail;
