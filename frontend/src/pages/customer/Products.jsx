
import { useState, useEffect } from "react";
import ProductGrid from "../../components/product/ProductGrid";
import ProductFilter from "../../components/product/ProductFilter";
import { getProducts } from "../../services/product.service";

const LIMIT = 12;

const Products = () => {
    const [products, setProducts] = useState([]);

    const [filters, setFilters] = useState({
        category: "",
        minPrice: "",
        maxPrice: "",
        sort: ""
    });

    const [search, setSearch] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");
    const [page, setPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [hasNextPage, setHasNextPage] = useState(false);

    // Fetch products whenever filters, search or page changes
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError("");

                const params = {
                    page,
                    limit: LIMIT
                };

                if (appliedSearch) {
                    params.search = appliedSearch;
                }

                if (filters.category) {
                    params.category = filters.category;
                }

                if (filters.minPrice !== "") {
                    params.minPrice = filters.minPrice;
                }

                if (filters.maxPrice !== "") {
                    params.maxPrice = filters.maxPrice;
                }

                if (filters.sort) {
                    params.sort = filters.sort;
                }

                const response = await getProducts(params);

                const fetchedProducts = response.products || [];

                setProducts(fetchedProducts);

                setHasNextPage(
                    response.pagination.currentPage <
                    response.pagination.totalPages
                );

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to fetch products"
                );

                setProducts([]);
                setHasNextPage(false);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [filters, appliedSearch, page]);

    // Search submission
    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        setAppliedSearch(search.trim());
    };

    // Update filters and reset pagination
    const handleFiltersChange = (updater) => {
        setFilters((prev) => {
            const updated =
                typeof updater === "function" ? updater(prev) : updater;

            return updated;
        });

        setPage(1);
    };

    return (
        <div className="min-h-screen bg-gray-50">

            {/* Page Heading */}
            <section className="border-b bg-white px-6 py-8">
                <div className="mx-auto max-w-7xl">
                    <h1 className="text-3xl font-bold text-gray-900">
                        All Products
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Explore products available on MarketX.
                    </p>
                </div>
            </section>

            <div className="mx-auto max-w-7xl px-6 py-10">

                {/* Search */}
                <form onSubmit={handleSearch} className="mb-8 flex gap-2">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search products..."
                        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                    />

                    <button
                        type="submit"
                        className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                    >
                        Search
                    </button>
                </form>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">

                    {/* Filters */}
                    <aside>
                        <ProductFilter
                            filters={filters}
                            setFilters={handleFiltersChange}
                        />
                    </aside>

                    {/* Products */}
                    <main className="lg:col-span-3">

                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-xl font-semibold text-gray-800">
                                Browse Products
                            </h2>

                            <span className="text-sm text-gray-500">
                                Page {page}
                            </span>
                        </div>

                        {loading ? (
                            <div className="py-16 text-center">
                                <p className="text-gray-600">
                                    Loading products...
                                </p>
                            </div>
                        ) : error ? (
                            <div className="rounded-lg bg-red-50 p-5 text-center text-red-600">
                                {error}
                            </div>
                        ) : (
                            <ProductGrid products={products} />
                        )}

                        {/* Pagination */}
                        {!loading && !error && (
                            <div className="mt-8 flex items-center justify-center gap-4">

                                <button
                                    onClick={() =>
                                        setPage((prev) => Math.max(1, prev - 1))
                                    }
                                    disabled={page === 1}
                                    className="rounded-lg border bg-white px-5 py-2 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Previous
                                </button>

                                <span className="font-medium">
                                    {page}
                                </span>

                                <button
                                    onClick={() => setPage((prev) => prev + 1)}
                                    disabled={!hasNextPage}
                                    className="rounded-lg border bg-white px-5 py-2 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Next
                                </button>

                            </div>
                        )}

                    </main>
                </div>
            </div>
        </div>
    );
};

export default Products;
