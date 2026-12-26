
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getCategories } from "../../services/category.service";
import {
    getProducts,
    getFeaturedProducts
} from "../../services/product.service";

import ProductGrid from "../../components/product/ProductGrid";

const Home = () => {
    const [categories, setCategories] = useState([]);
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [latestProducts, setLatestProducts] = useState([]);

    const [loadingCategories, setLoadingCategories] = useState(true);
    const [loadingFeatured, setLoadingFeatured] = useState(true);
    const [loadingProducts, setLoadingProducts] = useState(true);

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

        const fetchFeaturedProducts = async () => {
            try {
                const response = await getFeaturedProducts();
                setFeaturedProducts(response.products || []);
            } catch (error) {
                console.error("Failed to fetch featured products:", error);
            } finally {
                setLoadingFeatured(false);
            }
        };

        const fetchLatestProducts = async () => {
            try {
                const response = await getProducts({
                    page: 1,
                    limit: 4
                });

                setLatestProducts(response.products || []);
            } catch (error) {
                console.error("Failed to fetch latest products:", error);
            } finally {
                setLoadingProducts(false);
            }
        };

        fetchCategories();
        fetchFeaturedProducts();
        fetchLatestProducts();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50">

            {/* Hero Section */}
            <section className="bg-gradient-to-r from-blue-700 to-indigo-600 px-6 py-20 text-white">
                <div className="mx-auto max-w-7xl">
                    <div className="max-w-2xl">
                        <p className="mb-4 font-semibold uppercase tracking-wider text-blue-200">
                            Welcome to MarketX
                        </p>

                        <h1 className="mb-6 text-4xl font-bold leading-tight md:text-6xl">
                            Discover Products You'll Love
                        </h1>

                        <p className="mb-8 text-lg text-blue-100">
                            Explore amazing products at great prices.
                            Shop smarter with MarketX.
                        </p>

                        <Link
                            to="/products"
                            className="inline-block rounded-lg bg-white px-7 py-3 font-semibold text-blue-700 transition hover:bg-gray-100"
                        >
                            Shop Now
                        </Link>
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="mx-auto max-w-7xl px-6 py-14">
                <h2 className="mb-8 text-2xl font-bold text-gray-900">
                    Shop by Category
                </h2>

                {loadingCategories ? (
                    <p className="text-gray-500">
                        Loading categories...
                    </p>
                ) : categories.length === 0 ? (
                    <p className="text-gray-500">
                        No categories available.
                    </p>
                ) : (
                    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-6">
                        {categories.map((category) => (
                            <Link
                                to={`/products?category=${category._id}`}
                                key={category._id}
                                className="rounded-xl bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                            >
                                <h3 className="font-semibold text-gray-700">
                                    {category.name}
                                </h3>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            {/* Featured Products */}
            <section className="mx-auto max-w-7xl px-6 py-10">
                <div className="mb-8 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">
                        Featured Products
                    </h2>

                    <Link
                        to="/products"
                        className="font-semibold text-blue-600 hover:text-blue-700"
                    >
                        View All →
                    </Link>
                </div>

                {loadingFeatured ? (
                    <p className="py-10 text-center text-gray-500">
                        Loading featured products...
                    </p>
                ) : featuredProducts.length === 0 ? (
                    <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                        <p className="text-gray-500">
                            No featured products available.
                        </p>
                    </div>
                ) : (
                    <ProductGrid products={featuredProducts} />
                )}
            </section>

            {/* Latest Products */}
            <section className="mx-auto max-w-7xl px-6 py-10 pb-16">
                <div className="mb-8 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">
                        Latest Products
                    </h2>

                    <Link
                        to="/products"
                        className="font-semibold text-blue-600 hover:text-blue-700"
                    >
                        View All →
                    </Link>
                </div>

                {loadingProducts ? (
                    <p className="py-10 text-center text-gray-500">
                        Loading latest products...
                    </p>
                ) : (
                    <ProductGrid products={latestProducts} />
                )}
            </section>

        </div>
    );
};

export default Home;
