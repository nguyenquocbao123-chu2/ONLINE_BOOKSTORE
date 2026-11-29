
import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    Navigate
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import Payment from "./pages/Payment";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/home";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import AdminOrders from "./pages/AdminOrders";
import BookDetail from "./pages/BookDetail";
import AdminBooks from "./pages/AdminBooks";
import AdminAuthors from "./pages/AdminAuthors";
import AdminCategories from "./pages/AdminCategories";
import "./App.css";
import AdminInventory from "./pages/AdminInventory";
import AdminRevenue from "./pages/AdminRevenue";
import AdminDashboard from "./pages/AdminDashboard";
function canManage(user) {
    return Boolean(
        user && (
            user.is_superuser ||
            user.role === "ADMIN" ||
            user.role === "STAFF"
        )
    );
}

function AdminRoute({ children }) {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!canManage(user)) {
        return <Navigate to="/" replace />;
    }

    return children;
}

function Navbar() {
    const { user, logout } = useAuth();

    return (
        <header className="header">
            <Link to="/" className="logo">
                BOOKSTORE
            </Link>

            <nav>
                <Link to="/">Trang chủ</Link>

                {user ? (
                    <>
                        <Link to="/cart">Giỏ hàng</Link>

                        <Link to="/my-orders">
                            Đơn hàng của tôi
                        </Link>

                        {canManage(user) && (
                            <Link to="/admin/dashboard">
                                Quản trị hệ thống
                            </Link>
                        )}

                        <span>Xin chào, {user.username}</span>

                        <button onClick={logout}>
                            Đăng xuất
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Đăng nhập</Link>
                        <Link to="/register">Đăng ký</Link>
                    </>
                )}
            </nav>
        </header>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/my-orders" element={<MyOrders />} />
                <Route path="/books/:id" element={<BookDetail />} />
                <Route path="/payment/:orderId" element={<Payment />} />

                <Route
                    path="/admin/dashboard"
                    element={
                        <AdminRoute>
                            <AdminDashboard />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <Navigate to="/admin/dashboard" replace />
                    }
                />

                <Route
                    path="/admin/orders"
                    element={
                        <AdminRoute>
                            <AdminOrders />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/books"
                    element={
                        <AdminRoute>
                            <AdminBooks />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/authors"
                    element={
                        <AdminRoute>
                            <AdminAuthors />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/categories"
                    element={
                        <AdminRoute>
                            <AdminCategories />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/inventory"
                    element={
                        <AdminRoute>
                            <AdminInventory />
                        </AdminRoute>
                    }
                />

                <Route
                    path="/admin/revenue"
                    element={
                        <AdminRoute>
                            <AdminRevenue />
                        </AdminRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
