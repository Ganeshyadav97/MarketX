
import { useEffect, useState } from "react";
import {
    getAllUsers,
    updateUserStatus
} from "../../services/admin.service";

const Users = () => {
    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState({
        totalUsers: 0,
        currentPage: 1,
        totalPages: 0,
        limit: 10
    });

    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");
    const [status, setStatus] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingUser, setUpdatingUser] = useState(null);

    const fetchUsers = async (page = 1) => {
        try {
            setLoading(true);
            setError("");

            const params = {
                page,
                limit: 10
            };

            if (search.trim()) params.search = search.trim();
            if (role) params.role = role;
            if (status) params.isActive = status;

            const response = await getAllUsers(params);

            setUsers(response.users || []);
            setPagination(response.pagination);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to fetch users"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers(1);
    }, [search, role, status]);

    const handleStatusChange = async (user) => {
        const newStatus = !user.isActive;

        try {
            setUpdatingUser(user._id);
            setError("");

            await updateUserStatus(user._id, newStatus);

            setUsers((previousUsers) =>
                previousUsers.map((item) =>
                    item._id === user._id
                        ? { ...item, isActive: newStatus }
                        : item
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update user status"
            );
        } finally {
            setUpdatingUser(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div className="space-y-6">

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    User Management
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    View and manage MarketX user accounts.
                </p>
            </div>

            {/* Total Users */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">
                    Total Users
                </p>
                <h2 className="mt-2 text-2xl font-bold text-gray-800">
                    {pagination.totalUsers}
                </h2>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:grid-cols-3">

                <input
                    type="text"
                    placeholder="Search name or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
                />

                <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
                >
                    <option value="">All Roles</option>
                    <option value="CUSTOMER">Customer</option>
                    <option value="SELLER">Seller</option>
                    <option value="ADMIN">Admin</option>
                </select>

                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
                >
                    <option value="">All Statuses</option>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                </select>

            </div>

            {/* Error */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {/* Users Table */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                <div className="border-b border-gray-200 px-5 py-4">
                    <h2 className="font-semibold text-gray-800">
                        All Users
                    </h2>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-gray-500">
                        Loading users...
                    </div>
                ) : users.length === 0 ? (
                    <div className="p-10 text-center text-gray-500">
                        No users found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-4">User</th>
                                    <th className="px-5 py-4">Role</th>
                                    <th className="px-5 py-4">Joined</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {users.map((user) => (
                                    <tr key={user._id} className="hover:bg-gray-50">

                                        <td className="px-5 py-4">
                                            <p className="font-medium text-gray-800">
                                                {user.firstName} {user.lastName}
                                            </p>
                                            <p className="mt-1 text-gray-500">
                                                {user.email}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                                                {user.role}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-gray-600">
                                            {formatDate(user.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    user.isActive
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}
                                            >
                                                {user.isActive ? "Active" : "Inactive"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <button
                                                onClick={() => handleStatusChange(user)}
                                                disabled={updatingUser === user._id}
                                                className={`rounded-lg px-3 py-2 text-xs font-medium text-white disabled:opacity-50 ${
                                                    user.isActive
                                                        ? "bg-red-600 hover:bg-red-700"
                                                        : "bg-green-600 hover:bg-green-700"
                                                }`}
                                            >
                                                {updatingUser === user._id
                                                    ? "Updating..."
                                                    : user.isActive
                                                        ? "Deactivate"
                                                        : "Activate"}
                                            </button>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && pagination.totalPages > 0 && (
                    <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row">
                        <p className="text-sm text-gray-500">
                            Page {pagination.currentPage} of {pagination.totalPages}
                            {" · "}
                            {pagination.totalUsers} users
                        </p>

                        <div className="flex gap-2">
                            <button
                                disabled={pagination.currentPage <= 1}
                                onClick={() => fetchUsers(pagination.currentPage - 1)}
                                className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <button
                                disabled={pagination.currentPage >= pagination.totalPages}
                                onClick={() => fetchUsers(pagination.currentPage + 1)}
                                className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default Users;
