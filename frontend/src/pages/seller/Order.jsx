
import { useEffect, useState } from "react";
import {
    getSellerOrders,
    updateSellerOrderStatus
} from "../../services/order.service";

const statusTransitions = {
    PLACED: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PROCESSING", "CANCELLED"],
    PROCESSING: ["SHIPPED", "CANCELLED"],
    SHIPPED: ["OUT_FOR_DELIVERY", "CANCELLED"],
    OUT_FOR_DELIVERY: ["DELIVERED", "CANCELLED"],
    DELIVERED: [],
    CANCELLED: []
};

const statusStyles = {
    PLACED: "bg-yellow-100 text-yellow-700",
    CONFIRMED: "bg-blue-100 text-blue-700",
    PROCESSING: "bg-indigo-100 text-indigo-700",
    SHIPPED: "bg-purple-100 text-purple-700",
    OUT_FOR_DELIVERY: "bg-orange-100 text-orange-700",
    DELIVERED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700"
};

const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(price || 0);
};

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingOrder, setUpdatingOrder] = useState(null);
    const [selectedStatuses, setSelectedStatuses] = useState({});
    const [notes, setNotes] = useState({});

    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getSellerOrders();

            if (response.success) {
                setOrders(response.data || []);
            } else {
                setError(response.message || "Unable to fetch orders");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load seller orders"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleStatusChange = (orderId, status) => {
        setSelectedStatuses((prev) => ({
            ...prev,
            [orderId]: status
        }));
    };

    const handleNoteChange = (orderId, note) => {
        setNotes((prev) => ({
            ...prev,
            [orderId]: note
        }));
    };

    const handleUpdateStatus = async (orderId) => {
        const status = selectedStatuses[orderId];

        if (!status) {
            alert("Please select a status");
            return;
        }

        try {
            setUpdatingOrder(orderId);

            const response = await updateSellerOrderStatus(
                orderId,
                status,
                notes[orderId] || ""
            );

            if (response.success) {
                alert("Order status updated successfully");

                setSelectedStatuses((prev) => ({
                    ...prev,
                    [orderId]: ""
                }));

                setNotes((prev) => ({
                    ...prev,
                    [orderId]: ""
                }));

                await fetchOrders();
            } else {
                alert(response.message || "Failed to update order status");
            }
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Failed to update order status"
            );
        } finally {
            setUpdatingOrder(null);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

            {/* Header */}
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Order Management
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage orders containing your store products.
                    </p>
                </div>

                <button
                    onClick={fetchOrders}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                    Refresh Orders
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Summary */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-200 bg-white p-5">
                    <p className="text-sm text-gray-500">Total Orders</p>

                    <h2 className="mt-2 text-3xl font-bold text-gray-900">
                        {orders.length}
                    </h2>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5">
                    <p className="text-sm text-gray-500">Pending Orders</p>

                    <h2 className="mt-2 text-3xl font-bold text-yellow-600">
                        {
                            orders.filter((order) =>
                                ["PLACED", "CONFIRMED"].includes(
                                    order.fulfillment?.status
                                )
                            ).length
                        }
                    </h2>
                </div>
            </div>

            {/* Empty State */}
            {orders.length === 0 && !error && (
                <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
                    <h2 className="text-lg font-semibold text-gray-800">
                        No orders found
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Orders containing your products will appear here.
                    </p>
                </div>
            )}

            {/* Order List */}
            <div className="space-y-6">
                {orders.map((order) => {

                    // Seller-specific fulfillment status
                    const currentStatus = order.fulfillment?.status;

                    const availableStatuses =
                        statusTransitions[currentStatus] || [];

                    const customer = order.userId || {};
                    const shipping = order.shippingAddress || {};

                    return (
                        <div
                            key={order._id}
                            className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                        >

                            {/* Order Header */}
                            <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
                                <div>
                                    <p className="text-xs text-gray-500">
                                        Order ID
                                    </p>

                                    <p className="mt-1 break-all font-semibold text-gray-900">
                                        {order._id}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Placed on {formatDate(order.createdAt)}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                            statusStyles[currentStatus] ||
                                            "bg-gray-100 text-gray-700"
                                        }`}
                                    >
                                        {currentStatus || "N/A"}
                                    </span>

                                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                                        Payment: {order.paymentStatus}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-2">

                                {/* Products */}
                                <div>
                                    <h3 className="mb-4 font-semibold text-gray-900">
                                        Your Products
                                    </h3>

                                    <div className="space-y-3">
                                        {order.items?.map((item, index) => (
                                            <div
                                                key={item._id || index}
                                                className="rounded-lg border border-gray-100 bg-gray-50 p-4"
                                            >
                                                <p className="font-medium text-gray-900">
                                                    {item.productName}
                                                </p>

                                                <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm text-gray-500">
                                                    <span>
                                                        Quantity: {item.quantity}
                                                    </span>

                                                    <span>
                                                        Price: {formatPrice(item.price)}
                                                    </span>
                                                </div>

                                                <p className="mt-2 text-sm font-semibold text-gray-900">
                                                    Item Total: {formatPrice(item.itemTotal)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Customer Details */}
                                <div>
                                    <h3 className="mb-4 font-semibold text-gray-900">
                                        Customer Details
                                    </h3>

                                    <div className="space-y-2 rounded-lg border border-gray-100 p-4 text-sm">
                                        <p>
                                            <span className="text-gray-500">
                                                Name:{" "}
                                            </span>

                                            <span className="font-medium text-gray-900">
                                                {shipping.fullName || "N/A"}
                                            </span>
                                        </p>

                                        <p>
                                            <span className="text-gray-500">
                                                Email:{" "}
                                            </span>

                                            <span className="font-medium text-gray-900">
                                                {customer.email || "N/A"}
                                            </span>
                                        </p>

                                        <p>
                                            <span className="text-gray-500">
                                                Phone:{" "}
                                            </span>

                                            <span className="font-medium text-gray-900">
                                                {shipping.phone || "N/A"}
                                            </span>
                                        </p>

                                        <div className="pt-2">
                                            <p className="mb-1 text-gray-500">
                                                Shipping Address:
                                            </p>

                                            <p className="leading-6 text-gray-800">
                                                {[
                                                    shipping.addressLine,
                                                    shipping.city,
                                                    shipping.state,
                                                    shipping.postalCode,
                                                    shipping.country
                                                ]
                                                    .filter(Boolean)
                                                    .join(", ") || "N/A"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Order Amount */}
                                    <div className="mt-4 rounded-lg bg-gray-50 p-4">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">
                                                Order Total
                                            </span>

                                            <span className="font-bold text-gray-900">
                                                {formatPrice(order.totalAmount)}
                                            </span>
                                        </div>

                                        <p className="mt-2 text-xs text-gray-500">
                                            This is the full order total and may include products from other sellers.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Update Seller Fulfillment Status */}
                            <div className="border-t border-gray-100 bg-gray-50 p-5">
                                <h3 className="mb-3 font-semibold text-gray-900">
                                    Update Your Fulfillment Status
                                </h3>

                                {availableStatuses.length > 0 ? (
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                        <select
                                            value={selectedStatuses[order._id] || ""}
                                            onChange={(e) =>
                                                handleStatusChange(
                                                    order._id,
                                                    e.target.value
                                                )
                                            }
                                            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-black"
                                        >
                                            <option value="">
                                                Select new status
                                            </option>

                                            {availableStatuses.map((status) => (
                                                <option
                                                    key={status}
                                                    value={status}
                                                >
                                                    {status.replaceAll("_", " ")}
                                                </option>
                                            ))}
                                        </select>

                                        <input
                                            type="text"
                                            value={notes[order._id] || ""}
                                            onChange={(e) =>
                                                handleNoteChange(
                                                    order._id,
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Add a note (optional)"
                                            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-black"
                                        />

                                        <button
                                            onClick={() =>
                                                handleUpdateStatus(order._id)
                                            }
                                            disabled={
                                                updatingOrder === order._id ||
                                                !selectedStatuses[order._id]
                                            }
                                            className="rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {updatingOrder === order._id
                                                ? "Updating..."
                                                : "Update Status"}
                                        </button>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500">
                                        {!currentStatus
                                            ? "Fulfillment information is unavailable."
                                            : "This fulfillment has reached its final status."}
                                    </p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Orders;
