import {
    Package,
    RefreshCw,
    AlertCircle
} from "lucide-react";
import "../styles/shopping.css";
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
            <div className="shopping-heading">
                <Package size={30} />
                <h1>Lịch sử đơn hàng</h1>
                <span>{orders.length} đơn hàng</span>
            </div>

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

                        {order.status === "CANCELLED" && (

                            <div className="customer-cancel-reason">

                                <div className="customer-cancel-icon">

                                    <AlertCircle size={24} />

                                </div>

                                <div className="customer-cancel-content">

                                    <h3>Đơn hàng đã bị hủy</h3>

                                    <p>
                                        <strong>Lý do hủy: </strong>

                                        {order.cancel_reason ||
                                            "Nhà sách chưa cung cấp lý do hủy."}
                                    </p>

                                    {order.payment?.status === "REFUNDED" && (

                                        <p className="customer-refund-message">

                                            Đơn hàng đã được hoàn tiền
                                            trong hệ thống thanh toán giả lập.

                                        </p>

                                    )}

                                </div>

                            </div>

                        )}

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

                        {order.payment && (

                            <div className="order-payment-info">

                                <h3>Thông tin thanh toán</h3>

                                <p>
                                    <strong>Phương thức: </strong>
                                    {order.payment.method_display}
                                </p>

                                <p>
                                    <strong>Trạng thái: </strong>

                                    <span
                                        className={
                                            `payment-status ${order.payment.status}`
                                        }
                                    >
                                        {order.payment.status_display}
                                    </span>
                                </p>

                                {order.payment.transaction_ref && (

                                    <p>
                                        <strong>Mã giao dịch: </strong>
                                        {order.payment.transaction_ref}
                                    </p>

                                )}

                                {order.payment.paid_at && (

                                    <p>
                                        <strong>Thời gian thanh toán: </strong>

                                        {new Date(order.payment.paid_at)
                                            .toLocaleString("vi-VN")}
                                    </p>

                                )}

                                {order.status === "PENDING" &&
                                    order.payment.method !== "COD" &&
                                    ["PENDING", "FAILED"].includes(
                                        order.payment.status
                                    ) && (

                                        <Link
                                            to={`/payment/${order.id}`}
                                            className="order-pay-button"
                                        >
                                            {order.payment.status === "FAILED"
                                                ? "Thanh toán lại"
                                                : "Thanh toán ngay"}
                                        </Link>

                                    )}

                            </div>

                        )}

                        <div className="order-total">
                            Tổng tiền:{" "}
                            {Number(order.total_amount).toLocaleString("vi-VN")} đ
                        </div>
                    </div>
                ))
            )}

            <button
                className="refresh-orders"
                onClick={fetchOrders}
            >
                <RefreshCw size={18} />
                Làm mới danh sách
            </button>
        </div>
    );
}

export default MyOrders;
