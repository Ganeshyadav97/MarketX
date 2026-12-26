
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { checkoutOrder } from "../../services/order.service";
import {
    createPaymentOrder,
    verifyPayment
} from "../../services/payment.service";

import loadRazorpay from "../../utils/loadRazorpay";

const Checkout = () => {
    const navigate = useNavigate();

    const [shippingAddress, setShippingAddress] = useState({
        fullName: "",
        phone: "",
        addressLine: "",
        city: "",
        state: "",
        postalCode: "",
        country: "India"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setShippingAddress((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            // Step 1: Create order in MarketX
            const orderResponse = await checkoutOrder(shippingAddress);

            const order =
                orderResponse.order ||
                orderResponse.data?.order ||
                orderResponse.data;

            if (!order?._id) {
                throw new Error("Order ID was not returned by the server.");
            }

            // Step 2: Load Razorpay SDK
            const isLoaded = await loadRazorpay();

            if (!isLoaded) {
                throw new Error("Unable to load Razorpay Checkout.");
            }

            // Step 3: Create Razorpay payment order
            const paymentResponse = await createPaymentOrder(order._id);

            const payment =
                paymentResponse.data || paymentResponse;

            if (!payment.razorpayOrderId || !payment.razorpayKeyId) {
                throw new Error("Invalid payment details received from server.");
            }

            // Step 4: Configure Razorpay Checkout
            const options = {
                key: payment.razorpayKeyId,
                amount: payment.amount,
                currency: payment.currency,
                name: "MarketX",
                description: "Order Payment",
                order_id: payment.razorpayOrderId,

                handler: async (razorpayResponse) => {
                    try {
                        // Step 5: Verify payment on backend
                        const verificationResponse = await verifyPayment({
                            razorpay_order_id:
                                razorpayResponse.razorpay_order_id,

                            razorpay_payment_id:
                                razorpayResponse.razorpay_payment_id,

                            razorpay_signature:
                                razorpayResponse.razorpay_signature
                        });

                        if (verificationResponse.success) {
                            navigate("/orders", {
                                state: {
                                    order,
                                    payment: verificationResponse.data
                                }
                            });
                        } else {
                            setError("Payment verification failed.");
                        }
                    } catch (err) {
                        setError(
                            err.response?.data?.message ||
                            "Payment verification failed."
                        );
                    } finally {
                        setLoading(false);
                    }
                },

                modal: {
                    ondismiss: () => {
                        setLoading(false);
                    }
                },

                theme: {
                    color: "#2563eb"
                }
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", (response) => {
                setError(
                    response.error?.description ||
                    "Payment failed. Please try again."
                );

                setLoading(false);
            });

            // Step 6: Open Razorpay Checkout
            razorpay.open();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to process checkout."
            );

            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 px-6 py-12">
            <div className="mx-auto max-w-3xl">

                <h1 className="mb-8 text-3xl font-bold text-gray-900">
                    Checkout
                </h1>

                <form
                    onSubmit={handleSubmit}
                    className="rounded-xl bg-white p-6 shadow-sm md:p-8"
                >
                    <h2 className="mb-6 text-xl font-bold text-gray-800">
                        Delivery Address
                    </h2>

                    {error && (
                        <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">
                            {error}
                        </div>
                    )}

                    <div className="space-y-5">

                        {/* Full Name */}
                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Full Name
                            </label>

                            <input
                                type="text"
                                name="fullName"
                                value={shippingAddress.fullName}
                                onChange={handleChange}
                                required
                                placeholder="Enter your full name"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Phone Number
                            </label>

                            <input
                                type="tel"
                                name="phone"
                                value={shippingAddress.phone}
                                onChange={handleChange}
                                required
                                pattern="[0-9]{10}"
                                maxLength={10}
                                placeholder="Enter 10-digit phone number"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        {/* Address */}
                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Address
                            </label>

                            <textarea
                                name="addressLine"
                                value={shippingAddress.addressLine}
                                onChange={handleChange}
                                required
                                rows={3}
                                placeholder="House number, street, area"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        {/* City and State */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block font-medium text-gray-700">
                                    City
                                </label>

                                <input
                                    type="text"
                                    name="city"
                                    value={shippingAddress.city}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter city"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block font-medium text-gray-700">
                                    State
                                </label>

                                <input
                                    type="text"
                                    name="state"
                                    value={shippingAddress.state}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter state"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* Postal Code and Country */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block font-medium text-gray-700">
                                    Postal Code
                                </label>

                                <input
                                    type="text"
                                    name="postalCode"
                                    value={shippingAddress.postalCode}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter postal code"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block font-medium text-gray-700">
                                    Country
                                </label>

                                <input
                                    type="text"
                                    name="country"
                                    value={shippingAddress.country}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                                />
                            </div>
                        </div>

                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-8 w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Processing Payment..." : "Place Order & Pay"}
                    </button>

                    <Link
                        to="/cart"
                        className="mt-4 block text-center font-medium text-blue-600 hover:underline"
                    >
                        Back to Cart
                    </Link>

                </form>
            </div>
        </div>
    );
};

export default Checkout;
