
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api.js";
import "../App.css";

function Checkout() {
    const navigate = useNavigate();

    const [cart, setCart] = useState(null);
    const [shippingAddress, setShippingAddress] = useState("");
    const [phone, setPhone] = useState("");
    const [note, setNote] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchCart = async () => {
            try {
                const response = await api.get("cart/");
                setCart(response.data);
            } catch (error) {
                alert("Không thể tải giỏ hàng. Vui lòng đăng nhập.");
                navigate("/login");
            }
        };

        fetchCart();
    }, [navigate]);

    const handleCheckout = async (e) => {
        e.preventDefault();

        if (!shippingAddress.trim() || !phone.trim()) {
            alert("Vui lòng nhập địa chỉ và số điện thoại.");
            return;
        }

        if (!cart?.items?.length) {
            alert("Giỏ hàng đang trống.");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("orders/create/", {
                shipping_address: shippingAddress,
                phone: phone,
                note: note
            });

            alert(response.data.message || "Đặt hàng thành công!");

            navigate("/my-orders");
        } catch (error) {
            alert(
                error.response?.data?.error ||
                "Đặt hàng thất bại. Vui lòng thử lại."
            );
        } finally {
            setLoading(false);
        }
    };

    if (!cart) {
        return <p>Đang tải giỏ hàng...</p>;
    }

    return (
        <div className="checkout-page">
            <h1>Thanh toán đơn hàng</h1>

            {cart.items.length === 0 ? (
                <div>
                    <p>Giỏ hàng của bạn đang trống.</p>
                    <Link to="/">Tiếp tục mua sách</Link>
                </div>
            ) : (
                <>
                    <div className="checkout-products">
                        <h2>Sản phẩm đặt mua</h2>

                        {cart.items.map((item) => (
                            <div key={item.id} className="checkout-item">
                                <span>
                                    {item.book_title} x {item.quantity}
                                </span>
                                <span>
                                    {Number(item.subtotal).toLocaleString("vi-VN")} đ
                                </span>
                            </div>
                        ))}

                        <h3>
                            Tổng tiền:{" "}
                            {Number(cart.total_amount).toLocaleString("vi-VN")} đ
                        </h3>
                    </div>

                    <form onSubmit={handleCheckout} className="checkout-form">
                        <h2>Thông tin nhận hàng</h2>

                        <label>Địa chỉ giao hàng</label>
                        <textarea
                            value={shippingAddress}
                            onChange={(e) =>
                                setShippingAddress(e.target.value)
                            }
                            placeholder="Nhập địa chỉ nhận hàng"
                            required
                        />

                        <label>Số điện thoại</label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="Nhập số điện thoại"
                            required
                        />

                        <label>Ghi chú</label>
                        <textarea
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Ghi chú cho đơn hàng (nếu có)"
                        />

                        <p>Phương thức thanh toán: Thanh toán khi nhận hàng (COD)</p>

                        <button type="submit" disabled={loading}>
                            {loading ? "Đang đặt hàng..." : "Xác nhận đặt hàng"}
                        </button>
                    </form>
                </>
            )}
        </div>
    );
}

export default Checkout;
