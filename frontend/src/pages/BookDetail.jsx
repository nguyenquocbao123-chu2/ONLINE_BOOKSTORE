import toast from "react-hot-toast";
import {
    ShoppingCart,
    Zap,
    ArrowLeft,
    Minus,
    Plus
} from "lucide-react";

import "../styles/shopping.css";
import BookReviews from "../components/BookReviews";
import { useEffect, useState } from "react";
import {
    useParams,
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../App.css";

function BookDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    const [book, setBook] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState("");

    // =========================
    // 1. LẤY CHI TIẾT SÁCH
    // =========================

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError("");
        setBook(null);
        setQuantity(1);

        window.scrollTo(0, 0);

        api.get(`books/${id}/`, {
            params: { is_active: true },
            signal: controller.signal
        })
            .then(response => {
                if (!controller.signal.aborted) {
                    setBook(response.data);
                }
            })
            .catch(err => {
                if (controller.signal.aborted) return;

                if (err.response?.status === 404) {
                    setError(
                        "Sách không tồn tại hoặc đã ngừng kinh doanh."
                    );
                } else {
                    setError(
                        "Không thể tải thông tin sách."
                    );
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [id]);

    useEffect(() => {
        if (!loading && book && location.hash === "#reviews") {

            const frame = requestAnimationFrame(() => {
                document.getElementById("reviews")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            });

            return () => cancelAnimationFrame(frame);
        }
    }, [loading, book, location.hash]);

    // =========================
    // 2. ĐỊNH DẠNG DỮ LIỆU
    // =========================

    const formatPrice = (price) =>
        Number(price).toLocaleString("vi-VN") + " đ";

    const formatDate = (value) => {
        if (!value) return "Đang cập nhật";

        const [year, month, day] = value.split("-");

        return `${day}/${month}/${year}`;
    };

    // =========================
    // 3. THÊM VÀO GIỎ HÀNG
    // =========================

    const handleAddToCart = async () => {
        if (!user) {
            toast("Bạn cần đăng nhập để mua sách.", {
                icon: "🔐"
            });
            navigate("/login");
            return;
        }

        if (
            !book ||
            !book.is_active ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > book.stock ||
            adding
        ) {
            return;
        }

        setAdding(true);

        try {
            await api.post("cart/add/", {
                book: book.id,
                quantity: quantity
            });

            toast.success("Đã thêm sách vào giỏ hàng!");

        } catch (err) {
            if (err.response?.status === 401) {
                toast.error(
                    "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
                );
                navigate("/login");
            } else {
                toast.error(
                    err.response?.data?.error ||
                    "Không thể thêm sách vào giỏ hàng."
                );
            }
        } finally {
            setAdding(false);
        }
    };

    const handleBuyNow = () => {

        if (!user) {
            toast("Bạn cần đăng nhập để mua sách.", {
                icon: "🔐"
            });
            navigate("/login");
            return;
        }

        if (
            !book ||
            !book.is_active ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > book.stock ||
            adding
        ) {
            return;
        }

        navigate(
            `/checkout?book=${book.id}&quantity=${quantity}`
        );
    };

    // =========================
    // 4. LOADING VÀ LỖI
    // =========================

    if (loading) {
        return (
            <div className="book-detail-page">
                <p className="book-message">
                    Đang tải thông tin sách...
                </p>
            </div>
        );
    }

    if (error || !book) {
        return (
            <div className="book-detail-page">
                <div className="book-empty">
                    <h2>{error || "Không tìm thấy sách."}</h2>

                    <Link to="/">
                        Quay lại trang chủ
                    </Link>
                </div>
            </div>
        );
    }

    const canBuy = book.is_active && book.stock > 0;

    // =========================
    // 5. GIAO DIỆN CHI TIẾT
    // =========================

    return (
        <main className="book-detail-page">

            <div className="detail-breadcrumb">
                <Link to="/">Trang chủ</Link>
                <span> / </span>
                <span>{book.category_name}</span>
                <span> / </span>
                <span>Chi tiết sách</span>
            </div>

            <section className="book-detail-container">

                {/* ẢNH BÌA */}

                <div className="detail-image-area">

                    {book.cover_image ? (
                        <img
                            className="detail-cover-image"
                            src={
                                book.cover_image.startsWith("http")
                                    ? book.cover_image
                                    : `http://127.0.0.1:8000${book.cover_image}`
                            }
                            alt={book.title}
                        />
                    ) : (
                        <div className="detail-placeholder-cover">

                            <span>BOOKSTORE</span>

                            <h2>{book.title}</h2>

                            <p>{book.category_name}</p>

                            <small>
                                {book.author_names?.join(", ")}
                            </small>

                        </div>
                    )}

                </div>

                {/* THÔNG TIN MUA HÀNG */}

                <div className="detail-product-info">

                    <span className="book-category-label">
                        {book.category_name}
                    </span>

                    <h1>{book.title}</h1>

                    <p className="detail-author">
                        Tác giả: {
                            book.author_names?.join(", ") ||
                            "Đang cập nhật"
                        }
                    </p>

                    <p className="detail-isbn">
                        ISBN: {book.isbn}
                    </p>

                    <div className="detail-price">
                        {formatPrice(book.price)}
                    </div>

                    <p
                        className={
                            canBuy
                                ? "book-stock-available"
                                : "book-stock-empty"
                        }
                    >
                        {!book.is_active
                            ? "Đã ngừng kinh doanh"
                            : book.stock > 0
                                ? `Còn ${book.stock} quyển trong kho`
                                : "Sản phẩm đã hết hàng"}
                    </p>

                    <div className="detail-quantity">

                        <label>Số lượng:</label>

                        <div className="detail-quantity-control">

                            <button
                                type="button"
                                disabled={
                                    quantity <= 1 ||
                                    !canBuy ||
                                    adding
                                }
                                onClick={() =>
                                    setQuantity(q =>
                                        Math.max(1, q - 1)
                                    )
                                }
                            >
                                <Minus size={18} />
                            </button>

                            <span>{quantity}</span>

                            <button
                                type="button"
                                disabled={
                                    quantity >= book.stock ||
                                    !canBuy ||
                                    adding
                                }
                                onClick={() =>
                                    setQuantity(q =>
                                        Math.min(book.stock, q + 1)
                                    )
                                }
                            >
                                <Plus size={18} />
                            </button>

                        </div>

                    </div>

                    <div className="detail-total">

                        <span>Tạm tính:</span>

                        <strong>
                            {formatPrice(
                                canBuy
                                    ? Number(book.price) * quantity
                                    : 0
                            )}
                        </strong>

                    </div>

                    <div className="detail-actions">

                        <button
                            type="button"
                            className="detail-add-cart"
                            onClick={handleAddToCart}
                            disabled={!canBuy || adding}
                        >
                            <ShoppingCart size={20} />

                            {adding
                                ? "Đang thêm..."
                                : canBuy
                                    ? "Thêm vào giỏ hàng"
                                    : "Hết hàng"}
                        </button>

                        <button
                            type="button"
                            className="detail-buy-now"
                            onClick={handleBuyNow}
                            disabled={!canBuy || adding}
                        >
                            <Zap size={20} />
                            Mua ngay
                        </button>

                        <Link
                            to="/cart"
                            className="detail-view-cart"
                        >
                            Xem giỏ hàng
                        </Link>

                    </div>

                </div>

            </section>

            {/* THÔNG TIN CHI TIẾT */}

            <section className="detail-section">

                <h2>Thông tin sản phẩm</h2>

                <table className="detail-spec-table">
                    <tbody>

                        <tr>
                            <th>Tên sách</th>
                            <td>{book.title}</td>
                        </tr>

                        <tr>
                            <th>Tác giả</th>
                            <td>
                                {book.author_names?.join(", ") ||
                                    "Đang cập nhật"}
                            </td>
                        </tr>

                        <tr>
                            <th>ISBN</th>
                            <td>{book.isbn}</td>
                        </tr>

                        <tr>
                            <th>Thể loại</th>
                            <td>{book.category_name}</td>
                        </tr>

                        <tr>
                            <th>Nhà xuất bản</th>
                            <td>
                                {book.publisher || "Đang cập nhật"}
                            </td>
                        </tr>

                        <tr>
                            <th>Ngày xuất bản</th>
                            <td>
                                {formatDate(book.published_date)}
                            </td>
                        </tr>

                        <tr>
                            <th>Số trang</th>
                            <td>
                                {book.pages || "Đang cập nhật"}
                            </td>
                        </tr>

                        <tr>
                            <th>Ngôn ngữ</th>
                            <td>{book.language}</td>
                        </tr>

                    </tbody>
                </table>

            </section>

            {/* MÔ TẢ SẢN PHẨM */}

            <section className="detail-section">

                <h2>Mô tả sản phẩm</h2>

                <p className="detail-description">
                    {book.description ||
                        "Chưa có mô tả cho sản phẩm này."}
                </p>

            </section>

            {/* ĐÁNH GIÁ SẢN PHẨM */}

            <BookReviews
                key={`${book.id}-${user?.id ?? "guest"}`}
                bookId={book.id}
            />

            <Link
                to="/"
                className="detail-back-link"
            >
                <ArrowLeft size={18} />
                Tiếp tục khám phá sách
            </Link>

        </main>
    );
}

export default BookDetail;
