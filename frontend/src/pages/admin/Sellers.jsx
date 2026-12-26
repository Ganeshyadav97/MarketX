
import { useEffect, useState } from "react";

import {
    getPendingSellers,
    approveSeller,
    rejectSeller
} from "../../services/admin.service";

const Sellers = () => {
    const [sellers, setSellers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [processingId, setProcessingId] = useState(null);

    const fetchSellers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getPendingSellers();
            setSellers(response.sellers || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch pending sellers"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSellers();
    }, []);

    const handleAction = async (sellerId, action) => {
        try {
            setProcessingId(sellerId);
            setError("");

            if (action === "approve") {
                await approveSeller(sellerId);
            } else {
                await rejectSeller(sellerId);
            }

            setSellers((previous) =>
                previous.filter((seller) => seller._id !== sellerId)
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                `Failed to ${action} seller`
            );
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Seller Management
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Review and manage seller applications.
                    </p>
                </div>

                <button
                    onClick={fetchSellers}
                    disabled={loading}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                    Refresh
                </button>
            </div>

            {/* Pending count */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">
                    Pending Applications
                </p>
                <h2 className="mt-2 text-2xl font-bold text-gray-800">
                    {sellers.length}
                </h2>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {/* Seller Applications */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">

                <div className="border-b border-gray-200 px-5 py-4">
                    <h2 className="font-semibold text-gray-800">
                        Pending Seller Applications
                    </h2>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-gray-500">
                        Loading seller applications...
                    </div>
                ) : sellers.length === 0 ? (
                    <div className="p-10 text-center">
                        <p className="font-medium text-gray-700">
                            No pending applications
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            All seller applications have been reviewed.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {sellers.map((seller) => {
                            const sellerId = seller._id;
                            const store = seller.storeId || seller.store || {};

                            return (
                                <div
                                    key={sellerId}
                                    className="flex flex-col gap-5 p-5 lg:flex-row lg:items-center lg:justify-between"
                                >
                                    <div className="space-y-2">
                                        <h3 className="font-semibold text-gray-800">
                                            {store.storeName ||
                                                seller.storeName ||
                                                seller.businessName ||
                                                "Seller Application"}
                                        </h3>

                                        <p className="text-sm text-gray-600">
                                            Seller ID: {sellerId}
                                        </p>

                                        <p className="text-sm text-gray-600">
                                            Email: {seller.businessEmail ||
                                                seller.email ||
                                                seller.userId?.email ||
                                                "—"}
                                        </p>

                                        <p className="text-sm text-gray-600">
                                            Status: {seller.status}
                                        </p>
                                    </div>

                                    <div className="flex gap-3">
                                        <button
                                            onClick={() =>
                                                handleAction(sellerId, "approve")
                                            }
                                            disabled={processingId === sellerId}
                                            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                                        >
                                            {processingId === sellerId
                                                ? "Processing..."
                                                : "Approve"}
                                        </button>

                                        <button
                                            onClick={() =>
                                                handleAction(sellerId, "reject")
                                            }
                                            disabled={processingId === sellerId}
                                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                                        >
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Sellers;
