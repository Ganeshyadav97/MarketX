
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    getMyStore,
    createStore,
    updateMyStore
} from "../../services/store.service";

const initialForm = {
    storeName: "",
    description: "",
    logo: "",
    address: ""
};

const Store = () => {
    const [formData, setFormData] = useState(initialForm);
    const [storeExists, setStoreExists] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        const fetchStore = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getMyStore();

                const store =
                    response.store ||
                    response.data?.store ||
                    response.data;

                if (store?._id) {
                    setStoreExists(true);

                    setFormData({
                        storeName: store.storeName || "",
                        description: store.description || "",
                        logo: store.logo || "",
                        address: store.address || ""
                    });
                } else {
                    setStoreExists(false);
                }
            } catch (err) {
                if (err.response?.status === 404) {
                    setStoreExists(false);
                } else {
                    setError(
                        err.response?.data?.message ||
                        "Failed to fetch store details."
                    );
                }
            } finally {
                setLoading(false);
            }
        };

        fetchStore();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            if (storeExists) {
                const response = await updateMyStore(formData);

                setMessage(
                    response.message || "Store updated successfully."
                );
            } else {
                const response = await createStore(formData);

                setStoreExists(true);

                setMessage(
                    response.message || "Store created successfully."
                );
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to save store details."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="py-20 text-center text-gray-600">
                Loading store details...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-6 py-12">
            <div className="mx-auto max-w-3xl">

                <div className="mb-8">
                    <Link
                        to="/seller/dashboard"
                        className="mb-4 inline-block font-medium text-blue-600 hover:underline"
                    >
                        ← Back to Dashboard
                    </Link>

                    <h1 className="text-3xl font-bold text-gray-900">
                        Store Management
                    </h1>

                    <p className="mt-2 text-gray-600">
                        Create your store or update your store information.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="rounded-xl bg-white p-6 shadow-sm md:p-8"
                >
                    <h2 className="mb-6 text-xl font-bold text-gray-800">
                        {storeExists ? "Update Your Store" : "Create Your Store"}
                    </h2>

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

                    <div className="space-y-5">

                        {/* Store Name */}
                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Store Name
                            </label>

                            <input
                                type="text"
                                name="storeName"
                                value={formData.storeName}
                                onChange={handleChange}
                                required
                                placeholder="Enter your store name"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Store Description
                            </label>

                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={4}
                                placeholder="Describe your store"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        {/* Logo URL */}
                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Store Logo URL
                            </label>

                            <input
                                type="url"
                                name="logo"
                                value={formData.logo}
                                onChange={handleChange}
                                placeholder="Enter your logo image URL"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                            />

                            {formData.logo && (
                                <div className="mt-4">
                                    <p className="mb-2 text-sm text-gray-500">
                                        Logo Preview
                                    </p>

                                    <img
                                        src={formData.logo}
                                        alt="Store logo preview"
                                        className="h-24 w-24 rounded-lg border object-cover"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Address */}
                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Store Address
                            </label>

                            <textarea
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                required
                                rows={3}
                                placeholder="Enter your store address"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="mt-8 w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving
                            ? "Saving..."
                            : storeExists
                                ? "Update Store"
                                : "Create Store"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Store;
