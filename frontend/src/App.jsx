
import { BrowserRouter, Routes, Route } from "react-router-dom";

import AuthProvider from "./context/AuthContext";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Customer pages
import Home from "./pages/customer/Home";
import Products from "./pages/customer/Products";
import ProductDetails from "./pages/customer/ProductDetails";
import Cart from "./pages/customer/Cart";
import Wishlist from "./pages/customer/Wishlist";
import Checkout from "./pages/customer/Checkout";
import CustomerOrders from "./pages/customer/Orders";
import BecomeSeller from "./pages/customer/BecomeSeller";

// Seller pages
import SellerStore from "./pages/seller/Store";
import SellerDashboard from "./pages/seller/Dashboard";
import SellerProducts from "./pages/seller/Product";
import SellerOrders from "./pages/seller/Order";
import ProductDetail from "./pages/seller/ProductDetail";
// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import Users from "./pages/admin/Users";
import Sellers from "./pages/admin/Sellers";
import AdminProducts from "./pages/admin/Products";
import AdminOrders from "./pages/admin/Orders";
import Categories from "./pages/admin/Category";

// Layouts and routes
import CustomerLayout from "./components/layout/CustomerLayout";
import SellerLayout from "./components/layout/SellerLayout";
import AdminLayout from "./components/layout/AdminLayout";

import ProtectedRoute from "./routes/ProtectedRoute";

const App = () => {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>

                    {/* Public Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Protected Customer Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["CUSTOMER"]} />}>
                        <Route element={<CustomerLayout />}>

                            <Route path="/" element={<Home />} />
                            <Route path="/products" element={<Products />} />
                            <Route
                                path="/products/:id"
                                element={<ProductDetails />}
                            />
                            <Route path="/cart" element={<Cart />} />
                            <Route path="/wishlist" element={<Wishlist />} />
                            <Route path="/checkout" element={<Checkout />} />
                            <Route
                                path="/orders"
                                element={<CustomerOrders />}
                            />
                            <Route
                                path="/become-seller"
                                element={<BecomeSeller />}
                            />

                        </Route>
                    </Route>

                    {/* Protected Seller Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["SELLER"]} />}>
                        <Route element={<SellerLayout />}>

                            <Route
                                path="/seller/dashboard"
                                element={<SellerDashboard />}
                            />
                            <Route
                                path="/seller/store"
                                element={<SellerStore />}
                            />
                            <Route
                                path="/seller/products"
                                element={<SellerProducts />}
                            />
                            <Route
                                path="/seller/orders"
                                element={<SellerOrders />}
                            />
                            <Route
                            path="/seller/product/:id"
                            element={<ProductDetail />}/>
                        </Route>
                    </Route>

                    {/* Protected Admin Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
                        <Route element={<AdminLayout />}>

                            <Route
                                path="/admin/dashboard"
                                element={<AdminDashboard />}
                            />
                            <Route path="/admin/users" element={<Users />} />
                            <Route path="/admin/sellers" element={<Sellers />} />
                            <Route path="/admin/products" element={<AdminProducts />} />
                            <Route path="/admin/orders" element={<AdminOrders />} />
                            <Route path="/admin/categories" element={<Categories />} />
                        </Route>
                    </Route>

                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
};

export default App;
