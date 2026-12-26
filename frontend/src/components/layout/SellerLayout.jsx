
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

const SellerLayout = () => {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login", { replace: true });
    };

    const navigation = [
        {
            name: "Dashboard",
            path: "/seller/dashboard",
            icon: "📊"
        },
        {
            name: "My Store",
            path: "/seller/store",
            icon: "🏪"
        },
        {
            name: "Products",
            path: "/seller/products",
            icon: "📦"
        },
        {
            name: "Order Management",
            path: "/seller/orders",
            icon: "🛒"
        }
    ];

    return (
        <div className="flex min-h-screen bg-gray-50">

            {/* Sidebar */}
            <aside className="flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white">

                {/* Logo */}
                <div className="border-b border-gray-200 px-6 py-5">
                    <h1 className="text-2xl font-bold text-gray-900">
                        MarketX
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Seller Panel
                    </p>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-2 p-4">
                    <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Seller Menu
                    </p>

                    {navigation.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                                    isActive
                                        ? "bg-black text-white"
                                        : "text-gray-600 hover:bg-gray-100"
                                }`
                            }
                        >
                            <span>{item.icon}</span>
                            <span>{item.name}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* Footer */}
                <div className="border-t border-gray-200 p-4">
                    <p className="mb-4 text-center text-xs text-gray-400">
                        MarketX Seller Portal
                    </p>

                    {/* Logout Button */}
                    <button
                        onClick={handleLogout}
                        className="w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                        🚪 Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="min-w-0 flex-1">
                <Outlet />
            </main>

        </div>
    );
};

export default SellerLayout;
