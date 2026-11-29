import CancelOrderModal from "../components/CancelOrderModal";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import api from "../services/api";
import "../App.css";

const STATUS_LABELS = {
    PENDING: "Chờ xác nhận",
    CONFIRMED: "Đã xác nhận",
    SHIPPING: "Đang giao hàng",
    COMPLETED: "Hoàn thành",
    CANCELLED: "Đã hủy",
};

const NEXT_STATUS = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["SHIPPING", "CANCELLED"],
    SHIPPING: ["COMPLETED"],
    COMPLETED: [],
    CANCELLED: [],
};

function getAllowedStatuses(order) {

    const statuses = NEXT_STATUS[order.status] || [];

    if (!order.payment) {
        return [];
    }

    if (
        order.payment.method !== "COD" &&
        order.payment.status !== "SUCCESS"
    ) {
        return statuses.filter(
            status => status === "CANCELLED"
        );
    }

    return statuses;
}

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("ALL");
    const [updating, setUpdating] = useState(null);
    const [cancelOrderId, setCancelOrderId] = useState(null);

    const formatPrice = (price) =>
        Number(price).toLocaleString("vi-VN") + " đ";

    const fetchOrders = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("orders/manage/");
            setOrders(response.data);
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Không thể tải danh sách đơn hàng."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const updateStatus = async (
        orderId,
        newStatus,
        cancelReason = ""
    ) => {

        if (!newStatus || updating !== null) return;

        // Mở hộp thoại khi chọn hủy đơn

        if (
            newStatus === "CANCELLED" &&
            !cancelReason.trim()
        ) {

            setCancelOrderId(orderId);

            return;
        }

        // Xác nhận các trạng thái khác

        if (newStatus !== "CANCELLED") {

            if (!window.confirm(
                `Chuyển đơn hàng #${orderId} sang "${STATUS_LABELS[newStatus]}"?`
            )) return;
        }

        setUpdating(orderId);

        const toastId = toast.loading(
            newStatus === "CANCELLED"
                ? "Đang hủy đơn hàng..."
                : "Đang cập nhật đơn hàng..."
        );

        try {

            const payload = {
                status: newStatus
            };

            if (newStatus === "CANCELLED") {

                payload.cancel_reason =
                    cancelReason.trim();
            }

            await api.patch(
                `orders/${orderId}/status/`,
                payload
            );

            toast.success(
                newStatus === "CANCELLED"
                    ? "Đã hủy đơn hàng thành công!"
                    : "Cập nhật trạng thái thành công.",
                {
                    id: toastId
                }
            );

            setCancelOrderId(null);

            await fetchOrders();

        } catch (err) {

            const data = err.response?.data;

            const message =
                data?.cancel_reason?.[0] ||
                data?.error ||
                data?.detail ||
                "Không thể cập nhật đơn hàng.";

            toast.error(message, {
                id: toastId
            });

        } finally {

            setUpdating(null);

        }
    };

    const filteredOrders = orders.filter(
        (order) => filter === "ALL" || order.status === filter
    );

    return (
        <div className="admin-orders-page">

            {cancelOrderId !== null && (

                <CancelOrderModal
                    key={cancelOrderId}
                    orderId={cancelOrderId}
                    submitting={updating === cancelOrderId}
                    onClose={() => setCancelOrderId(null)}
                    onConfirm={reason =>
                        updateStatus(
                            cancelOrderId,
                            "CANCELLED",
                            reason
                        )
                    }
                />

            )}

            <h1>Quản lý đơn hàng</h1>

            <div className="admin-stat-grid">
                <div className="admin-stat">
                    <p>Tổng đơn hàng</p>
                    <h2>{orders.length}</h2>
                </div>

                <div className="admin-stat">
                    <p>Chờ xác nhận</p>
                    <h2>
                        {orders.filter(o => o.status === "PENDING").length}
                    </h2>
                </div>

                <div className="admin-stat">
                    <p>Đang giao hàng</p>
                    <h2>
                        {orders.filter(o => o.status === "SHIPPING").length}
                    </h2>
                </div>

                <div className="admin-stat">
                    <p>Hoàn thành</p>
                    <h2>
                        {orders.filter(o => o.status === "COMPLETED").length}
                    </h2>
                </div>
            </div>

            <div className="admin-toolbar">
                <select
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                >
                    <option value="ALL">Tất cả trạng thái</option>

                    {Object.entries(STATUS_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>
                            {label}
                        </option>
                    ))}
                </select>

                <button onClick={fetchOrders}>
                    Làm mới
                </button>
            </div>

            {loading ? (
                <p>Đang tải đơn hàng...</p>
            ) : error ? (
                <p className="admin-error">{error}</p>
            ) : filteredOrders.length === 0 ? (
                <p>Không có đơn hàng.</p>
            ) : (
                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Mã đơn</th>
                                <th>Khách hàng</th>
                                <th>Sản phẩm</th>
                                <th>Địa chỉ</th>
                                <th>Số điện thoại</th>
                                <th>Tổng tiền</th>
                                <th>Thanh toán</th>
                                <th>Ngày đặt</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredOrders.map(order => (
                                <tr key={order.id}>
                                    <td>#{order.id}</td>
                                    <td>{order.username}</td>

                                    <td>
                                        {order.items.map(item => (
                                            <div key={item.id}>
                                                {item.book_title} x {item.quantity}
                                            </div>
                                        ))}
                                    </td>

                                    <td>{order.shipping_address}</td>
                                    <td>{order.phone}</td>
                                    <td>{formatPrice(order.total_amount)}</td>
                                    <td>
                                        {order.payment ? (
                                            <div className="admin-payment-info">
                                                <strong>
                                                    {order.payment.method}
                                                </strong>

                                                <span
                                                    className={
                                                        `payment-status ${order.payment.status}`
                                                    }
                                                >
                                                    {order.payment.status_display}
                                                </span>

                                                {order.payment.transaction_ref && (
                                                    <small>
                                                        {order.payment.transaction_ref}
                                                    </small>
                                                )}
                                            </div>
                                        ) : (
                                            <span>Chưa có dữ liệu</span>
                                        )}
                                    </td>

                                    <td>
                                        {new Date(order.created_at)
                                            .toLocaleString("vi-VN")}
                                    </td>

                                    <td>

                                        <span className={`admin-status ${order.status}`}>
                                            {STATUS_LABELS[order.status]}
                                        </span>

                                        {order.status === "CANCELLED" && (

                                            <div className="admin-cancel-reason">

                                                <strong>Lý do hủy:</strong>

                                                <p>
                                                    {order.cancel_reason ||
                                                        "Chưa có thông tin lý do hủy."}
                                                </p>

                                            </div>

                                        )}

                                    </td>

                                    <td>
                                        {getAllowedStatuses(order).length > 0 ? (
                                            <select
                                                value=""
                                                disabled={updating !== null}
                                                onChange={e =>
                                                    updateStatus(order.id, e.target.value)
                                                }
                                            >
                                                <option value="">
                                                    Cập nhật
                                                </option>

                                                {getAllowedStatuses(order).map(s => (
                                                    <option key={s} value={s}>
                                                        {STATUS_LABELS[s]}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span>
                                                {["COMPLETED", "CANCELLED"].includes(order.status)
                                                    ? "Đã kết thúc"
                                                    : "Không thể cập nhật"}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default AdminOrders;
