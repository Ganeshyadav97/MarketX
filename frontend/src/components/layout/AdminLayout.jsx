
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

const AdminLayout = () => {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login", { replace: true });
    };

    const navItems = [
        {
            name: "Dashboard",
            path: "/admin/dashboard",
            icon: "📊"
        },
        {
            name: "Users",
            path: "/admin/users",
            icon: "👥"
        },
        {
            name: "Sellers",
            path: "/admin/sellers",
            icon: "🏪"
        },
        {
            name: "Products",
            path: "/admin/products",
            icon: "📦"
        },
        {
            name: "Categories",
            path: "/admin/categories",
            icon: "📂"
        },
        {
            name: "Orders",
            path: "/admin/orders",
            icon: "🛒"
        }
    ];

    return (
        <div className="min-h-screen bg-gray-100 md:flex">
            <aside className="w-full bg-gray-900 text-white md:min-h-screen md:w-64 md:fixed md:left-0 md:top-0">
                <div className="border-b border-gray-700 px-6 py-5">
                    <h1 className="text-2xl font-bold">MarketX</h1>
                    <p className="mt-1 text-sm text-gray-400">
                        Admin Panel
                    </p>
                </div>

                <nav className="space-y-2 p-4">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/admin/dashboard"}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                                    isActive
                                        ? "bg-blue-600 text-white"
                                        : "text-gray-300 hover:bg-gray-800 hover:text-white"
                                }`
                            }
                        >
                            <span>{item.icon}</span>
                            <span>{item.name}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="border-t border-gray-700 px-6 py-4">
                    <p className="text-xs text-gray-400">
                        MarketX Administration
                    </p>
                </div>

                {/* Logout Button */}
                <div className="px-4 pb-6">
                    <button
                        onClick={handleLogout}
                        className="w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                        🚪 Logout
                    </button>
                </div>
            </aside>

            <div className="flex min-h-screen flex-1 flex-col md:ml-64">
                <header className="flex items-center justify-between border-b bg-white px-6 py-4 shadow-sm">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">
                            Admin Panel
                        </h2>
                        <p className="text-sm text-gray-500">
                            Manage your marketplace
                        </p>
                    </div>

                    <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700">
                        Administrator
                    </span>
                </header>

                <main className="flex-1 p-4 md:p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
