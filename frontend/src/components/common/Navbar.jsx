
import { Link, NavLink } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

const Navbar = () => {
    const { user, isAuthenticated, logout } = useContext(AuthContext);

    const navLinkClass = ({ isActive }) =>
        `transition hover:text-blue-600 ${
            isActive ? "text-blue-600 font-semibold" : "text-gray-700"
        }`;

    return (
        <header className="sticky top-0 z-50 border-b bg-white shadow-sm">
            <nav className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4">

                {/* Logo */}
                <Link to="/" className="text-2xl font-bold text-blue-600">
                    MarketX
                </Link>

                {/* Search */}
                <form className="hidden flex-1 md:flex">
                    <input
                        type="text"
                        placeholder="Search for products..."
                        className="w-full rounded-l-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
                    />
                    <button
                        type="submit"
                        className="rounded-r-lg bg-blue-600 px-5 text-white hover:bg-blue-700"
                    >
                        Search
                    </button>
                </form>

                {/* Navigation */}
                <div className="flex items-center gap-5 text-sm">
                    <NavLink to="/" className={navLinkClass}>
                        Home
                    </NavLink>

                    <NavLink to="/products" className={navLinkClass}>
                        Products
                    </NavLink>

                    {isAuthenticated ? (
                        <>
                            <NavLink to="/cart" className={navLinkClass}>
                                Cart
                            </NavLink>

                            <NavLink to="/wishlist" className={navLinkClass}>
                                Wishlist
                            </NavLink>

                            {user?.role === "CUSTOMER" && (
                                <NavLink
                                    to="/become-seller"
                                    className={navLinkClass}
                                >
                                    Become a Seller
                                </NavLink>
                            )}

                            <span className="hidden font-medium text-gray-700 sm:inline">
                                {user?.firstName}
                            </span>

                            <button
                                onClick={logout}
                                className="rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link
                            to="/login"
                            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                        >
                            Login
                        </Link>
                    )}
                </div>
            </nav>
        </header>
    );
};

export default Navbar;
