
import { useState, useEffect } from "react";
import { getCategories } from "../../services/category.service";

const ProductFilters = ({ filters, setFilters }) => {
    const [categories, setCategories] = useState([]);

    const [loadingCategories, setLoadingCategories] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await getCategories();
                setCategories(response.categories || []);
            } catch (error) {
                console.error("Failed to fetch categories:", error);
            } finally {
                setLoadingCategories(false);
            }
        };

        fetchCategories();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFilters((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const clearFilters = () => {
        setFilters({
            category: "",
            minPrice: "",
            maxPrice: "",
            sort: ""
        });
    };

    return (
        <div className="rounded-xl bg-white p-5 shadow-sm">

            <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800">
                    Filters
                </h2>

                <button
                    type="button"
                    onClick={clearFilters}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                    Clear All
                </button>
            </div>

            {/* Category */}
            <div className="mb-5">
                <label className="mb-2 block font-medium text-gray-700">
                    Category
                </label>

                <select
                    name="category"
                    value={filters.category}
                    onChange={handleChange}
                    disabled={loadingCategories}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                >
                    <option value="">
                        {loadingCategories ? "Loading categories..." : "All Categories"}
                    </option>

                    {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                            {category.name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Minimum Price */}
            <div className="mb-5">
                <label className="mb-2 block font-medium text-gray-700">
                    Minimum Price
                </label>

                <input
                    type="number"
                    name="minPrice"
                    value={filters.minPrice}
                    onChange={handleChange}
                    placeholder="Minimum price"
                    min="0"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                />
            </div>

            {/* Maximum Price */}
            <div className="mb-5">
                <label className="mb-2 block font-medium text-gray-700">
                    Maximum Price
                </label>

                <input
                    type="number"
                    name="maxPrice"
                    value={filters.maxPrice}
                    onChange={handleChange}
                    placeholder="Maximum price"
                    min="0"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                />
            </div>

            {/* Sorting */}
            <div>
                <label className="mb-2 block font-medium text-gray-700">
                    Sort By
                </label>

                <select
                    name="sort"
                    value={filters.sort}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                >
                    <option value="">Newest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                </select>
            </div>

        </div>
    );
};

export default ProductFilters;
