
import { useEffect, useState } from "react";

import {
    Link,
    NavLink,
    useLocation,
    useNavigate
} from "react-router-dom";

import {
    BookOpen,
    ShoppingCart,
    UserRound,
    Package,
    LayoutDashboard,
    LogOut,
    Menu,
    X,
    Search,
    Home
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Navbar() {

    const { user, logout } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [menuOpen, setMenuOpen] = useState(false);
    const [keyword, setKeyword] = useState("");

    const canManage = Boolean(
        user && (
            user.is_superuser ||
            ["ADMIN", "STAFF"].includes(user.role)
        )
    );

    useEffect(() => {

        setMenuOpen(false);

    }, [location.pathname, location.search]);

    useEffect(() => {

        if (location.hash !== "#books") return;

        const frame = requestAnimationFrame(() => {

            document
                .getElementById("books")
                ?.scrollIntoView();

        });

        return () => cancelAnimationFrame(frame);

    }, [location.pathname, location.hash]);

    const handleLogout = () => {

        logout();

        setMenuOpen(false);

        navigate("/");
    };

    const handleSearch = event => {

        event.preventDefault();

        const query = keyword.trim();

        navigate(
            query
                ? `/?search=${encodeURIComponent(query)}`
                : "/"
        );

        setMenuOpen(false);
    };

    return (

        <header className="store-header">

            {/* TOP BAR */}

            <div className="store-topbar">

                <div className="store-container">

                    <span>
                        Khơi nguồn tri thức, kết nối đam mê
                    </span>

                    <span>
                        Nhà sách trực tuyến
                    </span>

                </div>

            </div>

            {/* MAIN HEADER */}

            <div className="store-container store-header-main">

                <Link to="/" className="store-logo">

                    <div className="store-logo-icon">

                        <BookOpen size={28} />

                    </div>

                    <div>

                        <strong>BOOKSTORE</strong>

                        <small>ONLINE BOOKSHOP</small>

                    </div>

                </Link>

                {/* SEARCH */}

                <form
                    className="store-search"
                    onSubmit={handleSearch}
                    role="search"
                >

                    <input
                        type="search"
                        aria-label="Tìm kiếm sách"
                        placeholder="Tìm sách, tác giả, ISBN..."
                        value={keyword}
                        onChange={event =>
                            setKeyword(event.target.value)
                        }
                    />

                    <button
                        type="submit"
                        aria-label="Tìm kiếm"
                    >

                        <Search size={21} />

                    </button>

                </form>

                {/* ACCOUNT AND CART */}

                <div className="store-header-actions">

                    {user ? (

                        <div className="store-account">

                            <UserRound size={23} />

                            <div>

                                <small>Xin chào</small>

                                <strong>{user.username}</strong>

                            </div>

                        </div>

                    ) : (

                        <Link
                            to="/login"
                            className="store-account"
                        >

                            <UserRound size={23} />

                            <div>

                                <small>Tài khoản</small>

                                <strong>Đăng nhập</strong>

                            </div>

                        </Link>

                    )}

                    <Link
                        to={user ? "/cart" : "/login"}
                        className="store-cart-link"
                        aria-label="Giỏ hàng"
                    >

                        <ShoppingCart size={25} />

                        <span>Giỏ hàng</span>

                    </Link>

                    <button
                        type="button"
                        className="store-menu-toggle"
                        aria-label={
                            menuOpen
                                ? "Đóng menu"
                                : "Mở menu"
                        }
                        aria-expanded={menuOpen}
                        aria-controls="store-navigation"
                        onClick={() =>
                            setMenuOpen(old => !old)
                        }
                    >

                        {menuOpen
                            ? <X size={25} />
                            : <Menu size={25} />
                        }

                    </button>

                </div>

            </div>

            {/* NAVIGATION */}

            <div className="store-navigation-wrapper">

                <nav
                    id="store-navigation"
                    aria-label="Điều hướng chính"
                    className={
                        `store-container store-navigation ${
                            menuOpen ? "is-open" : ""
                        }`
                    }
                >

                    <NavLink to="/" end>

                        <Home size={18} />

                        Trang chủ

                    </NavLink>

                    <Link to="/#books">

                        <BookOpen size={18} />

                        Khám phá sách

                    </Link>

                    {user ? (

                        <>

                            <NavLink to="/my-orders">

                                <Package size={18} />

                                Đơn hàng của tôi

                            </NavLink>

                            {canManage && (

                                <NavLink to="/admin/dashboard">

                                    <LayoutDashboard size={18} />

                                    Quản trị hệ thống

                                </NavLink>

                            )}

                            <button
                                className="store-logout"
                                onClick={handleLogout}
                            >

                                <LogOut size={18} />

                                Đăng xuất

                            </button>

                        </>

                    ) : (

                        <>

                            <NavLink to="/login">

                                Đăng nhập

                            </NavLink>

                            <NavLink to="/register">

                                Đăng ký

                            </NavLink>

                        </>

                    )}

                </nav>

            </div>

        </header>
    );
}

export default Navbar;
