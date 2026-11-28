import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/home";
import "./App.css";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";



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
                        <Link to="/my-orders">Đơn hàng của tôi</Link>
                        <span>Xin chào, {user.username}</span>
                        <button onClick={logout}>Đăng xuất</button>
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
            </Routes>
        </BrowserRouter>
    );
}

export default App;