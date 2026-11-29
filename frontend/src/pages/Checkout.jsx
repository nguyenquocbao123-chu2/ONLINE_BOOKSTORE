import toast from "react-hot-toast";
import {
    Truck,
    Landmark,
    CreditCard,
    MapPin,
    ShoppingBag,
    ShieldCheck
} from "lucide-react";

import "../styles/shopping.css";
import { useEffect, useState } from "react";

import {
    useNavigate,
    useSearchParams,
    Link
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import api from "../services/api.js";
import "../App.css";

function Checkout() {

    const navigate = useNavigate();
    const { user } = useAuth();

    const [searchParams] = useSearchParams();

    const isBuyNow = searchParams.has("book");
    const bookId = Number(searchParams.get("book"));

    const quantity = Number(
        searchParams.get("quantity") ?? 1
    );

    const [cart, setCart] = useState(null);

    const [shippingAddress, setShippingAddress] =
        useState("");

    const [phone, setPhone] = useState("");

    const [note, setNote] = useState("");

    const [paymentMethod, setPaymentMethod] = useState("COD");

    const [loading, setLoading] = useState(false);

    const [fetching, setFetching] = useState(true);

    const [error, setError] = useState("");

    // =========================
    // 1. TẢI SẢN PHẨM THANH TOÁN
    // =========================

    useEffect(() => {

        const controller = new AbortController();

        const fetchProducts = async () => {

            setFetching(true);
            setError("");
            setCart(null);

            try {

                if (!user) {
                    navigate("/login", {
                        replace: true
                    });
                    return;
                }

                // CHẾ ĐỘ MUA NGAY

                if (isBuyNow) {

                    if (
                        !Number.isSafeInteger(bookId) ||
                        bookId < 1 ||
                        !Number.isSafeInteger(quantity) ||
                        quantity < 1
                    ) {
                        throw new Error(
                            "Thông tin sản phẩm không hợp lệ."
                        );
                    }

                    const response = await api.get(
                        `books/${bookId}/`,
                        {
                            signal: controller.signal
                        }
                    );

                    const book = response.data;

                    if (!book.is_active) {
                        throw new Error(
                            "Sách đã ngừng kinh doanh."
                        );
                    }

                    if (quantity > book.stock) {
                        throw new Error(
                            "Sách không đủ số lượng trong kho."
                        );
                    }

                    const subtotal =
                        Number(book.price) * quantity;

                    if (controller.signal.aborted) return;

                    setCart({
                        items: [
                            {
                                id: book.id,
                                book: book.id,
                                book_title: book.title,
                                quantity: quantity,
                                subtotal: subtotal
                            }
                        ],
                        total_amount: subtotal
                    });

                } else {

                    // CHẾ ĐỘ GIỎ HÀNG

                    const response = await api.get(
                        "cart/",
                        {
                            signal: controller.signal
                        }
                    );

                    if (controller.signal.aborted) return;

                    setCart(response.data);
                }

            } catch (err) {

                if (controller.signal.aborted) return;

                if (err.response?.status === 401) {
                    toast.error("Vui lòng đăng nhập lại.");
                    navigate("/login");
                    return;
                }

                setError(
                    err.response?.data?.error ||
                    err.response?.data?.detail ||
                    err.message ||
                    "Không thể tải sản phẩm."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setFetching(false);
                }

            }

        };

        fetchProducts();

        return () => controller.abort();

    }, [
        user,
        isBuyNow,
        bookId,
        quantity,
        navigate
    ]);

    // =========================
    // 2. XÁC NHẬN ĐẶT HÀNG
    // =========================

    const handleCheckout = async (e) => {

        e.preventDefault();

        if (loading || fetching || !user) return;

        if (
            !shippingAddress.trim() ||
            !phone.trim()
        ) {
            toast.error(
                "Vui lòng nhập địa chỉ và số điện thoại."
            );
            return;
        }

        if (!cart?.items?.length) {
            toast.error("Không có sản phẩm để thanh toán.");
            return;
        }

        setLoading(true);
        setError("");

        try {

            const orderData = {
                shipping_address: shippingAddress.trim(),
                phone: phone.trim(),
                note: note.trim(),
                payment_method: paymentMethod
            };

            let response;

            if (isBuyNow) {

                // MUA NGAY

                response = await api.post(
                    "orders/buy-now/",
                    {
                        ...orderData,
                        book: bookId,
                        quantity: quantity
                    }
                );

            } else {

                // MUA TỪ GIỎ HÀNG

                response = await api.post(
                    "orders/create/",
                    orderData
                );

            }

            const order = response.data.order;

            if (paymentMethod === "COD") {

                toast.success("Đặt hàng thành công!");

                navigate("/my-orders", {
                    replace: true
                });

            } else {

                toast.success(
                    "Đã tạo đơn hàng. Vui lòng thanh toán."
                );

                navigate(`/payment/${order.id}`, {
                    replace: true
                });

            }

        } catch (err) {

            if (err.response?.status === 401) {
                toast.error("Phiên đăng nhập đã hết hạn.");
                navigate("/login");
                return;
            }

            const data = err.response?.data;

            const message =
                data?.error ||
                data?.detail ||
                (
                    data && typeof data === "object"
                        ? Object.values(data).flat().join(" ")
                        : "Đặt hàng thất bại. Vui lòng thử lại."
                );

            setError(message);

        } finally {

            setLoading(false);

        }

    };

    // =========================
    // 3. TRẠNG THÁI TẢI DỮ LIỆU
    // =========================

    if (fetching) {
        return (
            <div className="checkout-page">
                <p>Đang tải thông tin thanh toán...</p>
            </div>
        );
    }

    if (!cart) {
        return (
            <div className="checkout-page">

                <h1>Thanh toán đơn hàng</h1>

                <p className="review-error">
                    {error || "Không có dữ liệu thanh toán."}
                </p>

                <Link to="/">
                    Quay lại trang chủ
                </Link>

            </div>
        );
    }

    // =========================
    // 4. GIAO DIỆN THANH TOÁN
    // =========================

    return (

        <div className="checkout-page">

            <h1>Thanh toán đơn hàng</h1>

            <div className="checkout-mode">

                {isBuyNow
                    ? "Mua hàng trực tiếp"
                    : "Thanh toán từ giỏ hàng"}

            </div>

            {error && (
                <div className="review-error">
                    {error}
                </div>
            )}

            {cart.items.length === 0 ? (

                <div>

                    <p>
                        Không có sản phẩm để thanh toán.
                    </p>

                    <Link to="/">
                        Tiếp tục mua sách
                    </Link>

                </div>

            ) : (

                <div className="checkout-layout">

                    <div className="checkout-products">

                        <h2 className="shopping-card-heading">
                            <ShoppingBag size={22} />
                            Sản phẩm đặt mua
                        </h2>

                        {cart.items.map(item => (

                            <div
                                key={item.id}
                                className="checkout-item"
                            >

                                <div>

                                    <Link
                                        to={`/books/${item.book}`}
                                        className="order-product-title"
                                    >
                                        {item.book_title}
                                    </Link>

                                    <p>
                                        Số lượng: {item.quantity}
                                    </p>

                                </div>

                                <strong>

                                    {Number(
                                        item.subtotal
                                    ).toLocaleString("vi-VN")} đ

                                </strong>

                            </div>

                        ))}

                        <h3>

                            Tổng tiền:{" "}

                            {Number(
                                cart.total_amount
                            ).toLocaleString("vi-VN")} đ

                        </h3>

                    </div>

                    <form
                        onSubmit={handleCheckout}
                        className="checkout-form"
                    >

                        <h2 className="shopping-card-heading">
                            <MapPin size={22} />
                            Thông tin nhận hàng
                        </h2>

                        <label>Địa chỉ giao hàng</label>

                        <textarea
                            value={shippingAddress}
                            onChange={e =>
                                setShippingAddress(
                                    e.target.value
                                )
                            }
                            placeholder="Nhập địa chỉ nhận hàng"
                            maxLength={1000}
                            required
                        />

                        <label>Số điện thoại</label>

                        <input
                            type="tel"
                            value={phone}
                            onChange={e =>
                                setPhone(e.target.value)
                            }
                            placeholder="Nhập số điện thoại"
                            maxLength={15}
                            required
                        />

                        <label>Ghi chú</label>

                        <textarea
                            value={note}
                            onChange={e =>
                                setNote(e.target.value)
                            }
                            placeholder="Ghi chú cho đơn hàng"
                            maxLength={1000}
                        />

                        <div className="payment-method-section">

                            <h2 className="shopping-card-heading">
                                <CreditCard size={22} />
                                Phương thức thanh toán
                            </h2>

                            {[
                                {
                                    value: "COD",
                                    icon: <Truck size={25} />,
                                    title: "Thanh toán khi nhận hàng",
                                    description: "Thanh toán tiền mặt khi nhận sách."
                                },
                                {
                                    value: "BANK",
                                    icon: <Landmark size={25} />,
                                    title: "Chuyển khoản ngân hàng",
                                    description: "Chuyển khoản ngân hàng giả lập."
                                },
                                {
                                    value: "ONLINE",
                                    icon: <CreditCard size={25} />,
                                    title: "Thanh toán trực tuyến",
                                    description: "Sử dụng cổng thanh toán giả lập."
                                }
                            ].map(method => (

                                <label
                                    key={method.value}
                                    className={
                                        `payment-option ${
                                            paymentMethod === method.value
                                                ? "selected"
                                                : ""
                                        }`
                                    }
                                >

                                    <input
                                        type="radio"
                                        name="payment_method"
                                        value={method.value}
                                        checked={paymentMethod === method.value}
                                        disabled={loading}
                                        onChange={e =>
                                            setPaymentMethod(e.target.value)
                                        }
                                    />

                                    <span className="payment-option-icon">
                                        {method.icon}
                                    </span>

                                    <div>
                                        <strong>{method.title}</strong>
                                        <small>{method.description}</small>
                                    </div>

                                </label>

                            ))}

                            {paymentMethod !== "COD" && (
                                <p className="payment-notice">
                                    Đây là phương thức thanh toán giả lập.
                                    Không sử dụng tiền thật.
                                </p>
                            )}

                        </div>

                        <div className="checkout-security">
                            <ShieldCheck size={22} />

                            <span>
                                Hệ thống thanh toán phục vụ đồ án.
                                Không yêu cầu thông tin thẻ ngân hàng thật.
                            </span>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                        >

                            {loading
                                ? "Đang xử lý..."
                                : paymentMethod === "COD"
                                    ? "Xác nhận đặt hàng"
                                    : "Tiến hành thanh toán"}

                        </button>

                        <Link
                            className="checkout-back-link"
                            to={
                                isBuyNow
                                    ? `/books/${bookId}`
                                    : "/cart"
                            }
                        >
                            ← Quay lại
                        </Link>

                    </form>

                </div>

            )}

        </div>

    );

}

export default Checkout;
