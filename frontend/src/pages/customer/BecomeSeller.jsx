
import { useState, useEffect } from "react";
import {
    applyAsSeller,
    getSellerApplication
} from "../../services/seller.service";

const BecomeSeller = () => {
    const [formData, setFormData] = useState({
        businessName: "",
        businessAddress: "",
        businessEmail: "",
        documents: [""]
    });

    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchApplication = async () => {
            try {
                const response = await getSellerApplication();
                setApplication(response.seller);
            } catch (err) {
                if (err.response?.status !== 404) {
                    setError(
                        err.response?.data?.message ||
                        "Failed to fetch application status."
                    );
                }
            } finally {
                setLoading(false);
            }
        };

        fetchApplication();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleDocumentChange = (index, value) => {
        setFormData((prev) => {
            const documents = [...prev.documents];
            documents[index] = value;

            return { ...prev, documents };
        });
    };

    const addDocumentField = () => {
        setFormData((prev) => ({
            ...prev,
            documents: [...prev.documents, ""]
        }));
    };

    const removeDocumentField = (index) => {
        setFormData((prev) => ({
            ...prev,
            documents: prev.documents.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSubmitting(true);
        setError("");

        const sellerData = {
            ...formData,
            documents: formData.documents
                .map((document) => document.trim())
                .filter(Boolean)
        };

        if (sellerData.documents.length === 0) {
            setError("Please provide at least one document URL.");
            setSubmitting(false);
            return;
        }

        try {
            const response = await applyAsSeller(sellerData);
            setApplication(response.newSeller);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to submit seller application."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case "PENDING":
                return "bg-yellow-100 text-yellow-700";

            case "APPROVED":
                return "bg-green-100 text-green-700";

            case "REJECTED":
                return "bg-red-100 text-red-700";

            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    if (loading) {
        return (
            <div className="py-20 text-center text-gray-600">
                Loading application status...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-10">
            <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow-md sm:p-8">

                <h1 className="mb-2 text-2xl font-bold text-gray-900">
                    Become a Seller
                </h1>

                <p className="mb-6 text-sm text-gray-600">
                    Apply to start selling your products on MarketX.
                </p>

                {error && (
                    <div className="mb-5 rounded-lg bg-red-100 p-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {application ? (
                    <div className="rounded-lg border border-gray-200 p-5">
                        <h2 className="mb-4 text-lg font-semibold">
                            Your Seller Application
                        </h2>

                        <div className="space-y-3 text-sm text-gray-700">
                            <p>
                                <strong>Business Name:</strong>{" "}
                                {application.businessName}
                            </p>

                            <p>
                                <strong>Business Address:</strong>{" "}
                                {application.businessAddress}
                            </p>

                            <p>
                                <strong>Business Email:</strong>{" "}
                                {application.businessEmail}
                            </p>

                            <p>
                                <strong>Application Status:</strong>{" "}
                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(application.status)}`}
                                >
                                    {application.status}
                                </span>
                            </p>
                        </div>

                        {application.status === "PENDING" && (
                            <p className="mt-5 text-sm text-yellow-700">
                                Your application is awaiting admin review.
                            </p>
                        )}

                        {application.status === "APPROVED" && (
                            <p className="mt-5 text-sm text-green-700">
                                Congratulations! Your seller application has
                                been approved. Please log in again to access
                                your seller account.
                            </p>
                        )}

                        {application.status === "REJECTED" && (
                            <p className="mt-5 text-sm text-red-700">
                                Your seller application was rejected.
                            </p>
                        )}
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Business Name
                            </label>

                            <input
                                type="text"
                                name="businessName"
                                value={formData.businessName}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                                placeholder="Enter your business name"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Business Address
                            </label>

                            <textarea
                                name="businessAddress"
                                value={formData.businessAddress}
                                onChange={handleChange}
                                required
                                rows="3"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                                placeholder="Enter your business address"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Business Email
                            </label>

                            <input
                                type="email"
                                name="businessEmail"
                                value={formData.businessEmail}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                                placeholder="Enter your business email"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Document URLs
                            </label>

                            {formData.documents.map((document, index) => (
                                <div key={index} className="mb-3 flex gap-2">
                                    <input
                                        type="url"
                                        value={document}
                                        onChange={(e) =>
                                            handleDocumentChange(
                                                index,
                                                e.target.value
                                            )
                                        }
                                        required={index === 0}
                                        className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                                        placeholder="https://example.com/document"
                                    />

                                    {formData.documents.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeDocumentField(index)
                                            }
                                            className="rounded-lg bg-red-100 px-3 text-red-600"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                            ))}

                            <button
                                type="button"
                                onClick={addDocumentField}
                                className="text-sm font-medium text-blue-600 hover:underline"
                            >
                                + Add another document
                            </button>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {submitting
                                ? "Submitting..."
                                : "Submit Application"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default BecomeSeller;
