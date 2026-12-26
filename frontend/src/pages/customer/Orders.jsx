
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    getMyOrders,
    cancelOrder
} from "../../services/order.service";

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancellingId, setCancellingId] = useState(null);
    const [message, setMessage] = useState("");

    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getMyOrders();
            setOrders(response.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch your orders."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleCancelOrder = async (orderId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this order?"
        );

        if (!confirmed) return;

        try {
            setCancellingId(orderId);
            setError("");
            setMessage("");

            const response = await cancelOrder(orderId);

            setMessage(
                response.message || "Order cancelled successfully."
            );

            await fetchOrders();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to cancel order."
            );
        } finally {
            setCancellingId(null);
        }
    };

    const canCancel = (order) => {
        return (
            ["PLACED", "CONFIRMED"].includes(order.orderStatus) &&
            ["PENDING", "FAILED"].includes(order.paymentStatus)
        );
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case "DELIVERED":
                return "bg-green-100 text-green-700";

            case "CANCELLED":
                return "bg-red-100 text-red-700";

            case "SHIPPED":
            case "OUT_FOR_DELIVERY":
                return "bg-blue-100 text-blue-700";

            case "CONFIRMED":
            case "PROCESSING":
                return "bg-yellow-100 text-yellow-700";

            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    if (loading) {
        return (
            <div className="py-20 text-center text-gray-600">
                Loading your orders...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-6 py-12">
            <div className="mx-auto max-w-6xl">

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            My Orders
                        </h1>

                        <p className="mt-2 text-gray-600">
                            View and manage your purchases.
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                    >
                        Continue Shopping
                    </Link>
                </div>

                {message && (
                    <div className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">
                        {error}
                    </div>
                )}

                {orders.length === 0 ? (
                    <div className="rounded-xl bg-white p-12 text-center shadow-sm">
                        <h2 className="text-xl font-bold text-gray-800">
                            No Orders Yet
                        </h2>

                        <p className="mt-3 text-gray-500">
                            You haven't placed any orders yet.
                        </p>

                        <Link
                            to="/products"
                            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                        >
                            Explore Products
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <div
                                key={order._id}
                                className="rounded-xl bg-white p-6 shadow-sm"
                            >
                                {/* Order Header */}
                                <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Order ID
                                        </p>

                                        <p className="font-semibold text-gray-900">
                                            #{order._id}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Order Status
                                        </p>

                                        <span
                                            className={`mt-1 inline-block rounded-full px-3 py-1 text-sm font-semibold ${getStatusStyle(order.orderStatus)}`}
                                        >
                                            {order.orderStatus}
                                        </span>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Payment Status
                                        </p>

                                        <span className="mt-1 inline-block rounded-full bg-gray-100 px-3 py-1 text-sm font-semibold text-gray-700">
                                            {order.paymentStatus}
                                        </span>
                                    </div>
                                </div>

                                {/* Order Items */}
                                <div className="py-5">
                                    <h3 className="mb-4 font-bold text-gray-800">
                                        Ordered Items
                                    </h3>

                                    <div className="space-y-3">
                                        {order.items?.map((item, index) => (
                                            <div
                                                key={item._id || index}
                                                className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-4"
                                            >
                                                <div>
                                                    <p className="font-semibold text-gray-800">
                                                        {item.productName}
                                                    </p>

                                                    <p className="mt-1 text-sm text-gray-500">
                                                        Quantity: {item.quantity}
                                                    </p>
                                                </div>

                                                <p className="font-semibold text-gray-900">
                                                    ₹{(
                                                        item.price * item.quantity
                                                    ).toFixed(2)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Shipping Address */}
                                <div className="border-t py-5">
                                    <h3 className="mb-3 font-bold text-gray-800">
                                        Delivery Address
                                    </h3>

                                    <p className="text-sm leading-6 text-gray-600">
                                        {order.shippingAddress?.fullName}
                                        <br />
                                        {order.shippingAddress?.addressLine}
                                        <br />
                                        {order.shippingAddress?.city},{" "}
                                        {order.shippingAddress?.state} -{" "}
                                        {order.shippingAddress?.postalCode}
                                        <br />
                                        {order.shippingAddress?.country}
                                        <br />
                                        Phone: {order.shippingAddress?.phone}
                                    </p>
                                </div>

                                {/* Order Summary */}
                                <div className="border-t pt-5">
                                    <div className="ml-auto max-w-sm space-y-2">
                                        <div className="flex justify-between text-sm text-gray-600">
                                            <span>Subtotal</span>
                                            <span>₹{order.subtotal}</span>
                                        </div>

                                        <div className="flex justify-between text-sm text-gray-600">
                                            <span>Shipping Fee</span>
                                            <span>₹{order.shippingFee}</span>
                                        </div>

                                        <div className="flex justify-between text-sm text-gray-600">
                                            <span>Discount</span>
                                            <span>₹{order.discount}</span>
                                        </div>

                                        <div className="flex justify-between border-t pt-3 text-lg font-bold text-gray-900">
                                            <span>Total Amount</span>
                                            <span>₹{order.totalAmount}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                {canCancel(order) && (
                                    <div className="mt-6 border-t pt-5">
                                        <button
                                            type="button"
                                            onClick={() => handleCancelOrder(order._id)}
                                            disabled={cancellingId === order._id}
                                            className="rounded-lg border border-red-500 px-5 py-2.5 font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                        >
                                            {cancellingId === order._id
                                                ? "Cancelling..."
                                                : "Cancel Order"}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Orders;
