import { CreditCard } from "lucide-react";
import "../styles/shopping.css";
import { useEffect, useState } from "react";

import {
    useParams,
    useNavigate,
    Link
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../App.css";

function Payment() {

    const { orderId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [payment, setPayment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");

    const formatPrice = value =>
        Number(value).toLocaleString("vi-VN") + " đ";

    // =========================
    // 1. LẤY THÔNG TIN THANH TOÁN
    // =========================

    useEffect(() => {

        if (!user) {
            navigate("/login", { replace: true });
            return;
        }

        const controller = new AbortController();

        setLoading(true);
        setPayment(null);
        setError("");

        api.get(`payments/${orderId}/`, {
            signal: controller.signal
        })

            .then(response => {
                if (!controller.signal.aborted) {
                    setPayment(response.data);
                }
            })

            .catch(err => {

                if (controller.signal.aborted) return;

                if (err.response?.status === 401) {
                    setError(
                        "Phiên đăng nhập đã hết hạn."
                    );
                } else if (err.response?.status === 404) {
                    setError(
                        "Không tìm thấy thông tin thanh toán."
                    );
                } else {
                    setError(
                        "Không thể tải thông tin thanh toán."
                    );
                }

            })

            .finally(() => {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            });

        return () => controller.abort();

    }, [orderId, user, navigate]);

    // =========================
    // 2. XỬ LÝ THANH TOÁN
    // =========================

    const handlePayment = async result => {

        if (processing || !payment) return;

        if (
            payment.method === "COD" ||
            !["PENDING", "FAILED"].includes(payment.status)
        ) {
            return;
        }

        setProcessing(true);
        setError("");

        try {

            const response = await api.post(
                `payments/${orderId}/simulate/`,
                {
                    result: result
                }
            );

            setPayment(response.data.payment);

        } catch (err) {

            setError(
                err.response?.data?.error ||
                err.response?.data?.detail ||
                "Không thể xử lý thanh toán."
            );

        } finally {

            setProcessing(false);

        }

    };

    // =========================
    // 3. LOADING VÀ LỖI
    // =========================

    if (loading) {
        return (
            <div className="payment-page">
                <p>Đang tải thông tin thanh toán...</p>
            </div>
        );
    }

    if (!payment) {
        return (
            <div className="payment-page">
                <div className="payment-card">

                    <h2>Không thể thanh toán</h2>

                    <p className="payment-error">
                        {error}
                    </p>

                    <Link
                        to="/my-orders"
                        className="payment-return"
                    >
                        Quay lại đơn hàng
                    </Link>

                </div>
            </div>
        );
    }

    const canPay =
        payment.method !== "COD" &&
        ["PENDING", "FAILED"].includes(payment.status);

    // =========================
    // 4. GIAO DIỆN
    // =========================

    return (

        <main className="payment-page">

            <div className="payment-card">

                <div className="payment-header">

                    <div className="payment-logo">
                        <CreditCard size={38} />
                    </div>

                    <h1>BOOKSTORE PAY</h1>

                    <p>Cổng thanh toán giả lập</p>

                </div>

                <div className="payment-notice">
                    Giao dịch thử nghiệm phục vụ đồ án.
                    Không sử dụng tiền thật.
                </div>

                <div className="payment-information">

                    <div className="payment-row">
                        <span>Mã đơn hàng</span>
                        <strong>#{orderId}</strong>
                    </div>

                    <div className="payment-row">
                        <span>Phương thức</span>
                        <strong>
                            {payment.method_display}
                        </strong>
                    </div>

                    <div className="payment-row">
                        <span>Trạng thái</span>

                        <span
                            className={
                                `payment-status ${payment.status}`
                            }
                        >
                            {payment.status_display}
                        </span>
                    </div>

                    <div className="payment-row payment-amount">
                        <span>Số tiền thanh toán</span>
                        <strong>
                            {formatPrice(payment.amount)}
                        </strong>
                    </div>

                    {payment.transaction_ref && (
                        <div className="payment-row">
                            <span>Mã giao dịch</span>
                            <strong>
                                {payment.transaction_ref}
                            </strong>
                        </div>
                    )}

                    {payment.paid_at && (
                        <div className="payment-row">
                            <span>Thời gian thanh toán</span>
                            <strong>
                                {new Date(payment.paid_at)
                                    .toLocaleString("vi-VN")}
                            </strong>
                        </div>
                    )}

                </div>

                {error && (
                    <div className="payment-error">
                        {error}
                    </div>
                )}

                {payment.status === "SUCCESS" && (

                    <div className="payment-result success">

                        <div className="payment-result-icon">
                            ✓
                        </div>

                        <h2>Thanh toán thành công!</h2>

                        <p>
                            Đơn hàng của bạn đang chờ xác nhận.
                        </p>

                    </div>

                )}

                {payment.status === "FAILED" && (

                    <div className="payment-result failed">

                        <h2>Thanh toán thất bại</h2>

                        <p>
                            Bạn có thể thử lại mà không cần
                            tạo đơn hàng mới.
                        </p>

                    </div>

                )}

                {payment.status === "REFUNDED" && (
                    <p className="payment-notice">
                        Đơn hàng đã được hoàn tiền giả lập.
                    </p>
                )}

                {payment.method === "COD" && (
                    <p className="payment-notice">
                        Bạn sẽ thanh toán khi nhận hàng.
                    </p>
                )}

                {canPay && (

                    <div className="payment-actions">

                        <button
                            type="button"
                            className="payment-success-button"
                            disabled={processing}
                            onClick={() =>
                                handlePayment("SUCCESS")
                            }
                        >
                            {processing
                                ? "Đang xử lý..."
                                : "Mô phỏng thanh toán thành công"}
                        </button>

                        <button
                            type="button"
                            className="payment-failed-button"
                            disabled={processing}
                            onClick={() =>
                                handlePayment("FAILED")
                            }
                        >
                            Mô phỏng thanh toán thất bại
                        </button>

                    </div>

                )}

                <Link
                    to="/my-orders"
                    className="payment-return"
                >
                    {canPay
                        ? "Thanh toán sau / Về đơn hàng"
                        : "Xem đơn hàng của tôi"}
                </Link>

            </div>

        </main>

    );

}

export default Payment;
