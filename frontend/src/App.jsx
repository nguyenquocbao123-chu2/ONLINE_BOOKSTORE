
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
import AdminInventory from "./pages/AdminInventory";
import AdminRevenue from "./pages/AdminRevenue";
import AdminDashboard from "./pages/AdminDashboard";
import StoreLayout from "./layouts/StoreLayout";
import AdminLayout from "./layouts/AdminLayout";

import "./App.css";
import "./styles/layout.css";
import "./styles/home.css";
import "./styles/shopping.css";
import "./styles/admin.css";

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
            <Routes>
                <Route element={<StoreLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/my-orders" element={<MyOrders />} />
                    <Route path="/books/:id" element={<BookDetail />} />
                    <Route path="/payment/:orderId" element={<Payment />} />
                </Route>

                <Route
                    path="/admin"
                    element={
                        <AdminRoute>
                            <AdminLayout />
                        </AdminRoute>
                    }
                >
                    <Route
                        index
                        element={<Navigate to="dashboard" replace />}
                    />

                    <Route
                        path="dashboard"
                        element={<AdminDashboard />}
                    />

                    <Route
                        path="orders"
                        element={<AdminOrders />}
                    />

                    <Route
                        path="books"
                        element={<AdminBooks />}
                    />

                    <Route
                        path="authors"
                        element={<AdminAuthors />}
                    />

                    <Route
                        path="categories"
                        element={<AdminCategories />}
                    />

                    <Route
                        path="inventory"
                        element={<AdminInventory />}
                    />

                    <Route
                        path="revenue"
                        element={<AdminRevenue />}
                    />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
