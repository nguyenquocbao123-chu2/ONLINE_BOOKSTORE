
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
            alert(err.response?.data?.error || "Không thể cập nhật số lượng.");
        }
    };

    const removeItem = async (itemId) => {
        if (!window.confirm("Bạn có chắc muốn xóa sách này?")) return;

        try {
            await api.delete(`cart/items/${itemId}/remove/`);
            await loadCart();
        } catch (err) {
            alert("Không thể xóa sản phẩm.");
        }
    };

    if (loading) {
        return <div className="cart-page">Đang tải giỏ hàng...</div>;
    }

    if (error) {
        return <div className="cart-page error">{error}</div>;
    }

    const items = cart?.items || [];

    return (
        <div className="cart-page">
            <h1>Giỏ hàng của bạn</h1>

            {items.length === 0 ? (
                <div className="empty-cart">
                    <h2>Giỏ hàng đang trống</h2>
                    <p>Hãy khám phá và chọn những cuốn sách yêu thích.</p>
                    <Link to="/" className="hero-button">
                        Tiếp tục mua sắm
                    </Link>
                </div>
            ) : (
                <>
                    <div className="cart-list">
                        {items.map((item) => (
                            <div className="cart-item" key={item.id}>
                                <div className="cart-item-info">
                                    <h3>{item.book_title}</h3>
                                    <p>
                                        {Number(item.book_price).toLocaleString("vi-VN")} đ
                                    </p>
                                </div>

                                <div className="cart-quantity">
                                    <button
                                        onClick={() =>
                                            updateQuantity(item.id, item.quantity - 1)
                                        }
                                        disabled={item.quantity <= 1}
                                    >
                                        -
                                    </button>

                                    <span>{item.quantity}</span>

                                    <button
                                        onClick={() =>
                                            updateQuantity(item.id, item.quantity + 1)
                                        }
                                    >
                                        +
                                    </button>
                                </div>

                                <strong>
                                    {Number(item.subtotal).toLocaleString("vi-VN")} đ
                                </strong>

                                <button
                                    className="remove-button"
                                    onClick={() => removeItem(item.id)}
                                >
                                    Xóa
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="cart-total">
                        <h2>
                            Tổng tiền:{" "}
                            {Number(cart.total_amount).toLocaleString("vi-VN")} đ
                        </h2>

                        <Link to="/checkout" className="checkout-button">
                            Tiến hành thanh toán
                        </Link>

                        <Link to="/" className="hero-button">
                            Tiếp tục mua sắm
                        </Link>
                    </div>
                </>
            )}
        </div>
    );
}

export default Cart;
