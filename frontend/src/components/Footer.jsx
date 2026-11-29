
import { Link } from "react-router-dom";

import {
    BookOpen,
    ShieldCheck,
    PackageCheck,
    CreditCard
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Footer() {

    const { user } = useAuth();

    return (

        <footer className="store-footer">

            <div className="store-container footer-grid">

                <div className="footer-brand">

                    <Link to="/" className="footer-logo">

                        <BookOpen size={30} />

                        BOOKSTORE

                    </Link>

                    <p>
                        Không gian khám phá tri thức
                        và kết nối những người yêu sách.
                    </p>

                    <p>
                        Hệ thống quản lý nhà sách trực tuyến
                        được xây dựng bằng Django và ReactJS.
                    </p>

                </div>

                <div className="footer-column">

                    <h3>Khám phá</h3>

                    <Link to="/">Trang chủ</Link>

                    <Link to="/#books">Danh mục sách</Link>

                    <Link to={user ? "/cart" : "/login"}>
                        Giỏ hàng
                    </Link>

                </div>

                <div className="footer-column">

                    <h3>Tài khoản</h3>

                    {user ? (

                        <Link to="/my-orders">
                            Đơn hàng của tôi
                        </Link>

                    ) : (

                        <>

                            <Link to="/login">
                                Đăng nhập
                            </Link>

                            <Link to="/register">
                                Đăng ký
                            </Link>

                        </>

                    )}

                </div>

                <div className="footer-column">

                    <h3>Tiện ích hệ thống</h3>

                    <span>
                        <ShieldCheck size={18} />
                        Xác thực tài khoản JWT
                    </span>

                    <span>
                        <PackageCheck size={18} />
                        Theo dõi đơn hàng
                    </span>

                    <span>
                        <CreditCard size={18} />
                        Thanh toán giả lập
                    </span>

                </div>

            </div>

            <div className="footer-bottom">

                © {new Date().getFullYear()} BOOKSTORE
                — Dự án HTTT03

            </div>

        </footer>
    );
}

export default Footer;
