
import { useEffect, useState } from "react";

import {
    getAllAdminOrders,
    getAdminOrderById
} from "../../services/admin.service";

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [pagination, setPagination] = useState({
        totalOrders: 0,
        currentPage: 1,
        totalPages: 0,
        limit: 10
    });

    const [orderStatus, setOrderStatus] = useState("");
    const [paymentStatus, setPaymentStatus] = useState("");
    const [userId, setUserId] = useState("");

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchOrders = async (page = 1) => {
        try {
            setLoading(true);
            setError("");

            const params = {
                page,
                limit: 10
            };

            if (orderStatus) params.orderStatus = orderStatus;
            if (paymentStatus) params.paymentStatus = paymentStatus;
            if (userId.trim()) params.userId = userId.trim();

            const response = await getAllAdminOrders(params);

            setOrders(response.orders || []);
            setPagination(response.pagination || {
                totalOrders: 0,
                currentPage: 1,
                totalPages: 0,
                limit: 10
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch orders"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders(1);
    }, [orderStatus, paymentStatus, userId]);

    const handleViewOrder = async (orderId) => {
        try {
            setDetailsLoading(true);
            setError("");

            const response = await getAdminOrderById(orderId);
            setSelectedOrder(response.order);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch order details"
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const formatPrice = (price) =>
        `₹${Number(price || 0).toLocaleString("en-IN")}`;

    const getCustomerName = (user) => {
        if (!user) return "—";

        return `${user.firstName || ""} ${user.lastName || ""}`.trim() || "—";
    };

    return (
        <div className="space-y-6">

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    Order Management
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Monitor and view all customer orders.
                </p>
            </div>

            {/* Total Orders */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Total Orders</p>
                <h2 className="mt-2 text-2xl font-bold text-gray-800">
                    {pagination.totalOrders}
                </h2>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:grid-cols-3">

                <select
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none"
                >
                    <option value="">All Order Statuses</option>
                    <option value="PENDING">Pending</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="PROCESSING">Processing</option>
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="CANCELLED">Cancelled</option>
                </select>

                <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none"
                >
                    <option value="">All Payment Statuses</option>
                    <option value="PENDING">Pending</option>
                    <option value="PAID">Paid</option>
                    <option value="FAILED">Failed</option>
                    <option value="REFUNDED">Refunded</option>
                </select>

                <input
                    type="text"
                    placeholder="Filter by customer ID"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
                />

            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {/* Orders Table */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                <div className="border-b border-gray-200 px-5 py-4">
                    <h2 className="font-semibold text-gray-800">
                        All Orders
                    </h2>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-gray-500">
                        Loading orders...
                    </div>
                ) : orders.length === 0 ? (
                    <div className="p-10 text-center text-gray-500">
                        No orders found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-4">Order ID</th>
                                    <th className="px-5 py-4">Customer</th>
                                    <th className="px-5 py-4">Order Status</th>
                                    <th className="px-5 py-4">Payment</th>
                                    <th className="px-5 py-4">Amount</th>
                                    <th className="px-5 py-4">Date</th>
                                    <th className="px-5 py-4">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {orders.map((order) => (
                                    <tr key={order._id} className="hover:bg-gray-50">

                                        <td className="px-5 py-4 font-medium text-gray-800">
                                            {order._id}
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="font-medium text-gray-800">
                                                {getCustomerName(order.userId)}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {order.userId?.email || "—"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            {order.orderStatus || "—"}
                                        </td>

                                        <td className="px-5 py-4">
                                            {order.paymentStatus || "—"}
                                        </td>

                                        <td className="px-5 py-4 font-medium text-gray-800">
                                            {formatPrice(order.totalAmount)}
                                        </td>

                                        <td className="px-5 py-4 text-gray-600">
                                            {formatDate(order.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <button
                                                onClick={() => handleViewOrder(order._id)}
                                                className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
                                            >
                                                View Details
                                            </button>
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
                                onClick={() => fetchOrders(pagination.currentPage - 1)}
                                className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <button
                                disabled={pagination.currentPage >= pagination.totalPages}
                                onClick={() => fetchOrders(pagination.currentPage + 1)}
                                className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>

                    </div>
                )}

            </div>

            {/* Order Details Modal */}
            {(selectedOrder || detailsLoading) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">

                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-800">
                                Order Details
                            </h2>

                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="text-xl text-gray-500 hover:text-gray-800"
                            >
                                ×
                            </button>
                        </div>

                        {detailsLoading ? (
                            <p className="py-8 text-center text-gray-500">
                                Loading order details...
                            </p>
                        ) : selectedOrder && (
                            <div className="space-y-4 text-sm">

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <p className="text-gray-500">Order ID</p>
                                        <p className="break-all font-medium">
                                            {selectedOrder._id}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-gray-500">Order Status</p>
                                        <p className="font-medium">
                                            {selectedOrder.orderStatus || "—"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-gray-500">Payment Status</p>
                                        <p className="font-medium">
                                            {selectedOrder.paymentStatus || "—"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-gray-500">Total Amount</p>
                                        <p className="font-medium">
                                            {formatPrice(selectedOrder.totalAmount)}
                                        </p>
                                    </div>
                                </div>

                                <div className="border-t pt-4">
                                    <h3 className="mb-2 font-semibold">
                                        Customer
                                    </h3>
                                    <p>{getCustomerName(selectedOrder.userId)}</p>
                                    <p className="text-gray-500">
                                        {selectedOrder.userId?.email || "—"}
                                    </p>
                                </div>

                                <div className="border-t pt-4">
                                    <h3 className="mb-2 font-semibold">
                                        Order Items
                                    </h3>

                                    {(selectedOrder.items || []).length === 0 ? (
                                        <p className="text-gray-500">
                                            No item details available.
                                        </p>
                                    ) : (
                                        <div className="space-y-3">
                                            {selectedOrder.items.map((item, index) => (
                                                <div
                                                    key={item._id || index}
                                                    className="flex justify-between gap-4 border-b pb-3"
                                                >
                                                    <div>
                                                        <p className="font-medium">
                                                            {item.product?.name ||
                                                                item.productId?.name ||
                                                                item.name ||
                                                                "Product"}
                                                        </p>
                                                        <p className="text-gray-500">
                                                            Quantity: {item.quantity || 0}
                                                        </p>
                                                    </div>

                                                    <p className="font-medium">
                                                        {formatPrice(item.price)}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                            </div>
                        )}

                    </div>
                </div>
            )}

        </div>
    );
};

export default Orders;
