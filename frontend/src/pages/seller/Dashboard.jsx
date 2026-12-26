
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getMyStore } from "../../services/store.service";

const Dashboard = () => {
    const [store, setStore] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchStore = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getMyStore();

                setStore(
                    response.store ||
                    response.data?.store ||
                    response.data ||
                    null
                );
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to fetch store details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchStore();
    }, []);

    if (loading) {
        return (
            <div className="py-20 text-center text-gray-600">
                Loading seller dashboard...
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-8 text-center">
                <p className="text-red-600">{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-6 py-10">
            <div className="mx-auto max-w-7xl">

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Seller Dashboard
                    </h1>

                    <p className="mt-2 text-gray-600">
                        Manage your store, products and orders.
                    </p>
                </div>

                {!store ? (
                    <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                        <h2 className="text-2xl font-bold text-gray-800">
                            Create Your Store
                        </h2>

                        <p className="mt-3 text-gray-600">
                            You haven't created a store yet.
                            Create your store to start selling on MarketX.
                        </p>

                        <Link
                            to="/seller/store"
                            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                        >
                            Create Store
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Store Information */}
                        <div className="rounded-xl bg-white p-6 shadow-sm">
                            <h2 className="text-xl font-bold text-gray-900">
                                Store Overview
                            </h2>

                            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
                                {store.logo && (
                                    <img
                                        src={store.logo}
                                        alt={store.storeName || store.name || "Store"}
                                        className="h-20 w-20 rounded-lg object-cover"
                                    />
                                )}

                                <div>
                                    <h3 className="text-2xl font-semibold text-gray-800">
                                        {store.storeName || store.name}
                                    </h3>

                                    <p className="mt-2 text-gray-600">
                                        {store.description || "No description added."}
                                    </p>

                                    <p className="mt-2 text-sm text-gray-500">
                                        {store.address || "No address added."}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Dashboard Sections */}
                        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">

                            <Link
                                to="/seller/products"
                                className="rounded-xl bg-white p-6 shadow-sm transition hover:shadow-md"
                            >
                                <h3 className="text-xl font-bold text-gray-800">
                                    My Products
                                </h3>

                                <p className="mt-3 text-gray-600">
                                    Add, view, edit and manage your products.
                                </p>

                                <span className="mt-5 inline-block font-semibold text-blue-600">
                                    Manage Products →
                                </span>
                            </Link>

                            <Link
                                to="/seller/orders"
                                className="rounded-xl bg-white p-6 shadow-sm transition hover:shadow-md"
                            >
                                <h3 className="text-xl font-bold text-gray-800">
                                    My Orders
                                </h3>

                                <p className="mt-3 text-gray-600">
                                    View customer orders and manage fulfillment.
                                </p>

                                <span className="mt-5 inline-block font-semibold text-blue-600">
                                    Manage Orders →
                                </span>
                            </Link>

                            <Link
                                to="/seller/store"
                                className="rounded-xl bg-white p-6 shadow-sm transition hover:shadow-md"
                            >
                                <h3 className="text-xl font-bold text-gray-800">
                                    Store Settings
                                </h3>

                                <p className="mt-3 text-gray-600">
                                    Update your store information.
                                </p>

                                <span className="mt-5 inline-block font-semibold text-blue-600">
                                    Edit Store →
                                </span>
                            </Link>

                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
