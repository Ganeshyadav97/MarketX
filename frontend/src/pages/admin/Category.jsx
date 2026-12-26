
import { useEffect, useState } from "react";
import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory
} from "../../services/category.service";

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState({
        name: "",
        description: ""
    });
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const response = await getCategories();
            setCategories(response.categories || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to fetch categories"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const resetForm = () => {
        setFormData({ name: "", description: "" });
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        try {
            setSaving(true);

            if (editingId) {
                await updateCategory(editingId, formData);
                setSuccess("Category updated successfully");
            } else {
                await createCategory(formData);
                setSuccess("Category created successfully");
            }

            resetForm();
            await fetchCategories();
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to save category"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (category) => {
        setEditingId(category._id);
        setFormData({
            name: category.name || "",
            description: category.description || ""
        });

        setError("");
        setSuccess("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this category?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await deleteCategory(id);

            setSuccess("Category deleted successfully");
            await fetchCategories();

            if (editingId === id) {
                resetForm();
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to delete category"
            );
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    Category Management
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Create and manage marketplace product categories.
                </p>
            </div>

            {error && (
                <div className="rounded-lg bg-red-100 p-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {success && (
                <div className="rounded-lg bg-green-100 p-3 text-sm text-green-700">
                    {success}
                </div>
            )}

            {/* Add / Edit Category */}
            <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-xl bg-white p-6 shadow-sm"
            >
                <h2 className="text-lg font-semibold text-gray-800">
                    {editingId ? "Edit Category" : "Add New Category"}
                </h2>

                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Category Name
                    </label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Example: Electronics"
                        required
                        className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Description
                    </label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Enter category description"
                        rows="3"
                        className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
                    />
                </div>

                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {saving
                            ? "Saving..."
                            : editingId
                                ? "Update Category"
                                : "Add Category"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="rounded-lg border border-gray-300 px-5 py-2 text-gray-700 hover:bg-gray-100"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            {/* Category List */}
            <div className="rounded-xl bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-gray-800">
                    All Categories ({categories.length})
                </h2>

                {loading ? (
                    <p className="text-gray-500">Loading categories...</p>
                ) : categories.length === 0 ? (
                    <p className="text-gray-500">
                        No categories found. Add your first category.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b bg-gray-50 text-gray-600">
                                    <th className="px-4 py-3">Name</th>
                                    <th className="px-4 py-3">Description</th>
                                    <th className="px-4 py-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {categories.map((category) => (
                                    <tr
                                        key={category._id}
                                        className="border-b last:border-0"
                                    >
                                        <td className="px-4 py-3 font-medium text-gray-800">
                                            {category.name}
                                        </td>

                                        <td className="px-4 py-3 text-gray-600">
                                            {category.description || "-"}
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() =>
                                                        handleEdit(category)
                                                    }
                                                    className="font-medium text-blue-600 hover:text-blue-800"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        handleDelete(category._id)
                                                    }
                                                    className="font-medium text-red-600 hover:text-red-800"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Categories;
