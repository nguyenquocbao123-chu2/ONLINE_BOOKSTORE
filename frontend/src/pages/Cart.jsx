import LoadingSpinner from "../components/LoadingSpinner";
import ErrorState from "../components/ErrorState";
import toast from "react-hot-toast";
import {
    ShoppingCart,
    ShoppingBag,
    Trash2,
    Minus,
    Plus,
    ArrowRight,
    BookOpen
} from "lucide-react";

import "../styles/shopping.css";    
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "../App.css";

function Cart() {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadCart = async () => {
        try {
            const response = await api.get("cart/");
            setCart(response.data);
            setError("");
        } catch (err) {
            console.error(err);
            setError("Không thể tải giỏ hàng. Vui lòng đăng nhập.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCart();
    }, []);

    const updateQuantity = async (itemId, quantity) => {

        if (quantity < 1) return;

        try {

            const response = await api.patch(
                `cart/items/${itemId}/`,
                { quantity }
            );

            setCart(response.data);

        } catch (err) {

            toast.error(
                err.response?.data?.error ||
                "Không thể cập nhật số lượng."
            );

        }
    };

    const removeItem = async (itemId) => {

        if (!window.confirm(
            "Bạn có chắc muốn xóa sách này?"
        )) return;

        try {

            await api.delete(
                `cart/items/${itemId}/remove/`
            );

            toast.success("Đã xóa sản phẩm khỏi giỏ hàng.");

            await loadCart();

        } catch (err) {

            toast.error("Không thể xóa sản phẩm.");

        }
    };

    if (loading) {
        return (
            <div className="cart-page">
                <LoadingSpinner
                    message="Đang tải giỏ hàng..."
                />
            </div>
        );
    }

    if (error) {
        return (
            <div className="cart-page">
                <ErrorState
                    message={error}
                    onRetry={loadCart}
                />
            </div>
        );
    }

    const items = cart?.items || [];

    return (
        <main className="cart-page">

            <div className="shopping-breadcrumb">
                <Link to="/">Trang chủ</Link>
                <span>/</span>
                <span>Giỏ hàng</span>
            </div>

            <div className="shopping-heading">
                <ShoppingCart size={30} />
                <h1>Giỏ hàng của bạn</h1>
                <span>{items.length} đầu sách</span>
            </div>

            {items.length === 0 ? (

                <div className="empty-cart">

                    <ShoppingBag size={70} />

                    <h2>Giỏ hàng đang trống</h2>

                    <p>
                        Hãy khám phá và chọn những
                        cuốn sách yêu thích.
                    </p>

                    <Link to="/" className="shop-primary">
                        Khám phá sách
                        <ArrowRight size={18} />
                    </Link>

                </div>

            ) : (

                <div className="shopping-layout">

                    <div className="cart-list">

                        <h2 className="shopping-card-heading">
                            Sản phẩm trong giỏ
                        </h2>

                        {items.map(item => (

                            <div
                                className="cart-item"
                                key={item.id}
                            >

                                <div className="cart-book-icon">
                                    <BookOpen size={32} />
                                </div>

                                <div className="cart-item-info">

                                    <Link
                                        to={`/books/${item.book}`}
                                    >
                                        {item.book_title}
                                    </Link>

                                    <p>
                                        {Number(item.book_price)
                                            .toLocaleString("vi-VN")} đ
                                    </p>

                                </div>

                                <div className="cart-quantity">

                                    <button
                                        aria-label="Giảm số lượng"
                                        disabled={item.quantity <= 1}
                                        onClick={() =>
                                            updateQuantity(
                                                item.id,
                                                item.quantity - 1
                                            )
                                        }
                                    >
                                        <Minus size={16} />
                                    </button>

                                    <span>{item.quantity}</span>

                                    <button
                                        aria-label="Tăng số lượng"
                                        onClick={() =>
                                            updateQuantity(
                                                item.id,
                                                item.quantity + 1
                                            )
                                        }
                                    >
                                        <Plus size={16} />
                                    </button>

                                </div>

                                <strong className="cart-item-price">
                                    {Number(item.subtotal)
                                        .toLocaleString("vi-VN")} đ
                                </strong>

                                <button
                                    className="remove-button"
                                    aria-label={`Xóa ${item.book_title}`}
                                    onClick={() =>
                                        removeItem(item.id)
                                    }
                                >
                                    <Trash2 size={19} />
                                </button>

                            </div>

                        ))}

                    </div>

                    <aside className="cart-total">

                        <h2>Tóm tắt đơn hàng</h2>

                        <div className="shopping-summary-row">

                            <span>Số lượng sách</span>

                            <strong>
                                {items.reduce(
                                    (total, item) =>
                                        total + item.quantity,
                                    0
                                )}
                            </strong>

                        </div>

                        <div className="shopping-summary-row">

                            <span>Tạm tính</span>

                            <strong>
                                {Number(cart.total_amount)
                                    .toLocaleString("vi-VN")} đ
                            </strong>

                        </div>

                        <div className="shopping-summary-total">

                            <span>Tổng thanh toán</span>

                            <strong>
                                {Number(cart.total_amount)
                                    .toLocaleString("vi-VN")} đ
                            </strong>

                        </div>

                        <Link
                            to="/checkout"
                            className="shop-primary"
                        >
                            Tiến hành thanh toán
                            <ArrowRight size={18} />
                        </Link>

                        <Link
                            to="/"
                            className="shop-secondary"
                        >
                            Tiếp tục mua sắm
                        </Link>

                    </aside>

                </div>

            )}

        </main>
    );
}

export default Cart;
