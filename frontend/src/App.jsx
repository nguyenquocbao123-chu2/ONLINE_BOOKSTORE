
import {
    BrowserRouter,
    Routes,
    Route,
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
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import "./styles/layout.css";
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

function App() {
    return (
        <BrowserRouter>
            <div className="store-app">

                <Navbar />

                <div className="store-content">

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

                </div>

                <Footer />

            </div>
        </BrowserRouter>
    );
}

export default App;
