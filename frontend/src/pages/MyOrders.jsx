
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import "../App.css";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const statusLabels = {
        PENDING: "Chờ xác nhận",
        CONFIRMED: "Đã xác nhận",
        SHIPPING: "Đang giao hàng",
        COMPLETED: "Hoàn thành",
        CANCELLED: "Đã hủy"
    };

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await api.get("orders/my-orders/");
            setOrders(response.data);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Không thể tải lịch sử đơn hàng."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    if (loading) {
        return <p className="orders-message">Đang tải đơn hàng...</p>;
    }

    if (error) {
        return <p className="orders-message">{error}</p>;
    }

    return (
        <div className="my-orders-page">
            <h1>Lịch sử đơn hàng</h1>

            {orders.length === 0 ? (
                <div className="empty-orders">
                    <p>Bạn chưa có đơn hàng nào.</p>
                    <Link to="/">Tiếp tục mua sách</Link>
                </div>
            ) : (
                orders.map((order) => (
                    <div className="order-card" key={order.id}>
                        <div className="order-header">
                            <div>
                                <h2>Đơn hàng #{order.id}</h2>
                                <p>
                                    Ngày đặt:{" "}
                                    {new Date(order.created_at).toLocaleString(
                                        "vi-VN"
                                    )}
                                </p>
                            </div>

                            <span className={`order-status ${order.status?.toLowerCase()}`}>
                                {statusLabels[order.status] || order.status}
                            </span>
                        </div>

                        <div className="order-info">
                            <p>
                                <strong>Địa chỉ:</strong>{" "}
                                {order.shipping_address}
                            </p>
                            <p>
                                <strong>Số điện thoại:</strong> {order.phone}
                            </p>
                            {order.note && (
                                <p>
                                    <strong>Ghi chú:</strong> {order.note}
                                </p>
                            )}
                        </div>

                        <div className="order-items">
                            <h3>Sản phẩm</h3>

                            {order.items.map((item) => (
                                <div className="order-item" key={item.id}>
                                    <div className="order-product-info">
                                        <Link
                                            to={`/books/${item.book}`}
                                            className="order-product-title"
                                        >
                                            {item.book_title}
                                        </Link>

                                        <p className="order-product-quantity">
                                            Số lượng: {item.quantity}
                                        </p>

                                        <div className="order-product-actions">
                                            <Link
                                                to={`/books/${item.book}`}
                                                className="order-view-detail"
                                            >
                                                Xem chi tiết
                                            </Link>

                                            {order.status === "COMPLETED" && (
                                                <Link
                                                    to={`/books/${item.book}#reviews`}
                                                    className="order-review-button"
                                                >
                                                    ★ Đánh giá sản phẩm
                                                </Link>
                                            )}
                                        </div>
                                    </div>

                                    <span className="order-product-price">
                                        {Number(item.subtotal).toLocaleString("vi-VN")} đ
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="order-total">
                            Tổng tiền:{" "}
                            {Number(order.total_amount).toLocaleString("vi-VN")} đ
                        </div>
                    </div>
                ))
            )}

            <button className="refresh-orders" onClick={fetchOrders}>
                Làm mới danh sách
            </button>
        </div>
    );
}

export default MyOrders;
