
import { useEffect, useState } from "react";
import { getAdminDashboardStats } from "../../services/admin.service";

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalSellers: 0,
        pendingSellers: 0,
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getAdminDashboardStats();

                setStats(response.stats);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load dashboard statistics"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const statCards = [
        {
            title: "Total Users",
            value: stats.totalUsers,
            icon: "👥",
            color: "bg-blue-100 text-blue-600"
        },
        {
            title: "Total Sellers",
            value: stats.totalSellers,
            icon: "🏪",
            color: "bg-purple-100 text-purple-600"
        },
        {
            title: "Pending Sellers",
            value: stats.pendingSellers,
            icon: "⏳",
            color: "bg-yellow-100 text-yellow-600"
        },
        {
            title: "Total Products",
            value: stats.totalProducts,
            icon: "📦",
            color: "bg-green-100 text-green-600"
        },
        {
            title: "Total Orders",
            value: stats.totalOrders,
            icon: "🛒",
            color: "bg-indigo-100 text-indigo-600"
        },
        {
            title: "Total Revenue",
            value: `₹${Number(stats.totalRevenue).toLocaleString("en-IN")}`,
            icon: "💰",
            color: "bg-emerald-100 text-emerald-600"
        }
    ];

    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <p className="text-gray-500">
                    Loading dashboard...
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    Dashboard Overview
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Monitor your MarketX marketplace.
                </p>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {statCards.map((card) => (
                    <div
                        key={card.title}
                        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">
                                    {card.title}
                                </p>

                                <h2 className="mt-3 text-2xl font-bold text-gray-800">
                                    {card.value}
                                </h2>
                            </div>

                            <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${card.color}`}>
                                {card.icon}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Marketplace Summary */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-800">
                    Marketplace Summary
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    Your MarketX administration dashboard provides an overview
                    of customers, sellers, products, orders and revenue.
                </p>
            </div>

        </div>
    );
};

export default Dashboard;
