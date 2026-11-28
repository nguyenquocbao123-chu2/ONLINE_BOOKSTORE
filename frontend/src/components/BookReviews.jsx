
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../App.css";

const RATING_LABELS = {
    1: "Rất không hài lòng",
    2: "Không hài lòng",
    3: "Bình thường",
    4: "Hài lòng",
    5: "Rất hài lòng"
};

function BookReviews({ bookId }) {
    const { user } = useAuth();

    const [reviews, setReviews] = useState([]);
    const [summary, setSummary] = useState(null);
    const [eligibility, setEligibility] = useState(null);

    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [editing, setEditing] = useState(false);

    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const [hasPrevious, setHasPrevious] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [reload, setReload] = useState(0);

    // =========================
    // 1. XỬ LÝ THÔNG BÁO LỖI
    // =========================

    const getErrorMessage = (err) => {
        if (err.response?.status === 401) {
            return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
        }

        const data = err.response?.data;

        if (typeof data === "string") {
            return data;
        }

        if (data && typeof data === "object") {
            return Object.values(data)
                .flat()
                .join(" ");
        }

        return "Đã xảy ra lỗi. Vui lòng thử lại.";
    };

    // =========================
    // 2. TẢI DỮ LIỆU ĐÁNH GIÁ
    // =========================

    useEffect(() => {
        const controller = new AbortController();

        const fetchData = async () => {
            setLoading(true);
            setError("");
            setEligibility(null);

            try {
                const requests = [
                    api.get("reviews/", {
                        params: {
                            book: bookId,
                            page: page
                        },
                        signal: controller.signal
                    }),

                    api.get(`reviews/summary/${bookId}/`, {
                        signal: controller.signal
                    })
                ];

                if (user) {
                    requests.push(
                        api.get(
                            `reviews/eligibility/${bookId}/`,
                            {
                                signal: controller.signal
                            }
                        )
                    );
                }

                const results = await Promise.all(requests);

                if (controller.signal.aborted) return;

                const reviewData = results[0].data;

                if (Array.isArray(reviewData)) {
                    setReviews(reviewData);
                    setHasNext(false);
                    setHasPrevious(false);
                } else {
                    setReviews(reviewData.results || []);
                    setHasNext(Boolean(reviewData.next));
                    setHasPrevious(Boolean(reviewData.previous));
                }

                setSummary(results[1].data);

                if (user && results[2]) {
                    setEligibility(results[2].data);
                }

            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(getErrorMessage(err));
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchData();

        return () => controller.abort();

    }, [bookId, user, page, reload]);

    // =========================
    // 3. TẠO HOẶC SỬA ĐÁNH GIÁ
    // =========================

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!user || saving) return;

        if (rating < 1 || rating > 5) {
            setError("Vui lòng chọn từ 1 đến 5 sao.");
            return;
        }

        if (comment.length > 2000) {
            setError("Bình luận không được quá 2000 ký tự.");
            return;
        }

        setSaving(true);
        setError("");
        setMessage("");

        try {
            if (editing && eligibility?.my_review) {
                await api.patch(
                    `reviews/${eligibility.my_review.id}/`,
                    {
                        rating,
                        comment: comment.trim()
                    }
                );

                setMessage("Cập nhật đánh giá thành công.");

            } else if (eligibility?.can_review) {
                await api.post("reviews/", {
                    book: Number(bookId),
                    rating,
                    comment: comment.trim()
                });

                setMessage("Gửi đánh giá thành công.");

            } else {
                setError("Bạn chưa đủ điều kiện đánh giá.");
                return;
            }

            setEditing(false);
            setRating(5);
            setComment("");
            setPage(1);
            setReload(value => value + 1);

        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    // =========================
    // 4. BẮT ĐẦU CHỈNH SỬA
    // =========================

    const handleEdit = () => {
        const myReview = eligibility?.my_review;

        if (!myReview) return;

        setRating(myReview.rating);
        setComment(myReview.comment || "");
        setEditing(true);
        setError("");
        setMessage("");
    };

    const handleCancelEdit = () => {
        setEditing(false);
        setRating(5);
        setComment("");
        setError("");
    };

    // =========================
    // 5. XÓA ĐÁNH GIÁ
    // =========================

    const handleDelete = async () => {
        const myReview = eligibility?.my_review;

        if (!myReview || saving) return;

        const confirmed = window.confirm(
            "Bạn có chắc chắn muốn xóa đánh giá này?"
        );

        if (!confirmed) return;

        setSaving(true);
        setError("");
        setMessage("");

        try {
            await api.delete(
                `reviews/${myReview.id}/`
            );

            setMessage("Xóa đánh giá thành công.");
            setEditing(false);
            setRating(5);
            setComment("");
            setPage(1);
            setReload(value => value + 1);

        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    // =========================
    // 6. HIỂN THỊ SỐ SAO
    // =========================

    const renderStars = (value) => {
        const stars = Math.max(
            0,
            Math.min(5, Math.round(Number(value) || 0))
        );

        return "★".repeat(stars) + "☆".repeat(5 - stars);
    };

    const totalReviews = summary?.total_reviews || 0;

    const averageRating = Number(
        summary?.average_rating || 0
    );

    const showForm = user && (
        eligibility?.can_review ||
        (editing && eligibility?.my_review)
    );

    // =========================
    // 7. GIAO DIỆN
    // =========================

    return (
        <section
            id="reviews"
            className="detail-section review-section"
        >

            <h2>Đánh giá sản phẩm</h2>

            {loading && (
                <p>Đang tải đánh giá...</p>
            )}

            {error && (
                <div className="review-error">
                    {error}
                </div>
            )}

            {message && (
                <div className="review-success">
                    {message}
                </div>
            )}

            {!loading && (
                <>
                    {/* THỐNG KÊ ĐÁNH GIÁ */}

                    {summary && (
                        <div className="review-summary">

                            <div className="review-average">

                                <strong>
                                    {averageRating.toFixed(1)}
                                    <small>/5</small>
                                </strong>

                                <div className="review-stars">
                                    {renderStars(averageRating)}
                                </div>

                                <p>
                                    {totalReviews} lượt đánh giá
                                </p>

                            </div>

                            <div className="review-distribution">

                                {[5, 4, 3, 2, 1].map(star => {
                                    const count =
                                        summary.distribution?.[star] || 0;

                                    const percent = totalReviews > 0
                                        ? count / totalReviews * 100
                                        : 0;

                                    return (
                                        <div
                                            className="review-bar-row"
                                            key={star}
                                        >
                                            <span>{star} ★</span>

                                            <div className="review-bar">
                                                <div
                                                    className="review-bar-fill"
                                                    style={{
                                                        width: `${percent}%`
                                                    }}
                                                />
                                            </div>

                                            <span>{count}</span>
                                        </div>
                                    );
                                })}

                            </div>

                        </div>
                    )}

                    {/* KIỂM TRA QUYỀN ĐÁNH GIÁ */}

                    {!user && (
                        <div className="review-notice">
                            Vui lòng{" "}
                            <Link to="/login">
                                đăng nhập
                            </Link>
                            {" "}để đánh giá sản phẩm.
                        </div>
                    )}

                    {user &&
                        eligibility &&
                        !eligibility.purchased &&
                        !eligibility.already_reviewed && (
                            <div className="review-notice">
                                Bạn cần mua và nhận sách thành công
                                trước khi đánh giá.
                            </div>
                    )}

                    {/* ĐÁNH GIÁ CỦA TÔI */}

                    {user &&
                        eligibility?.my_review &&
                        !editing && (
                            <div className="my-review">

                                <h3>Đánh giá của bạn</h3>

                                <div className="review-stars">
                                    {renderStars(
                                        eligibility.my_review.rating
                                    )}
                                </div>

                                <p>
                                    {eligibility.my_review.comment ||
                                        "Không có bình luận."}
                                </p>

                                <div className="review-actions">

                                    <button
                                        className="review-edit-button"
                                        onClick={handleEdit}
                                        disabled={saving}
                                    >
                                        Chỉnh sửa
                                    </button>

                                    <button
                                        className="review-delete-button"
                                        onClick={handleDelete}
                                        disabled={saving}
                                    >
                                        Xóa đánh giá
                                    </button>

                                </div>

                            </div>
                    )}

                    {/* FORM ĐÁNH GIÁ */}

                    {showForm && (
                        <form
                            className="review-form"
                            onSubmit={handleSubmit}
                        >

                            <h3>
                                {editing
                                    ? "Chỉnh sửa đánh giá"
                                    : "Viết đánh giá của bạn"}
                            </h3>

                            <div className="review-star-picker">

                                {[1, 2, 3, 4, 5].map(star => (
                                    <button
                                        key={star}
                                        type="button"
                                        aria-label={`${star} sao`}
                                        aria-pressed={star === rating}
                                        className={
                                            star <= rating
                                                ? "selected-star"
                                                : ""
                                        }
                                        onClick={() => setRating(star)}
                                        disabled={saving}
                                    >
                                        {star <= rating ? "★" : "☆"}
                                    </button>
                                ))}

                            </div>

                            <p className="review-rating-label">
                                {RATING_LABELS[rating]}
                            </p>

                            <textarea
                                value={comment}
                                onChange={event =>
                                    setComment(event.target.value)
                                }
                                maxLength={2000}
                                rows={5}
                                disabled={saving}
                                placeholder="Chia sẻ cảm nhận của bạn về cuốn sách..."
                            />

                            <div className="review-character-count">
                                {comment.length}/2000 ký tự
                            </div>

                            <div className="review-actions">

                                <button
                                    type="submit"
                                    className="review-submit-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Đang xử lý..."
                                        : editing
                                            ? "Lưu thay đổi"
                                            : "Gửi đánh giá"}
                                </button>

                                {editing && (
                                    <button
                                        type="button"
                                        className="book-reset-button"
                                        onClick={handleCancelEdit}
                                        disabled={saving}
                                    >
                                        Hủy
                                    </button>
                                )}

                            </div>

                        </form>
                    )}

                    {/* DANH SÁCH ĐÁNH GIÁ */}

                    <div className="review-list">

                        <h3>Bình luận của khách hàng</h3>

                        {reviews.length === 0 && !error && (
                            <p className="review-empty">
                                Sản phẩm này chưa có đánh giá.
                            </p>
                        )}

                        {reviews.map(review => (
                            <article
                                className="review-item"
                                key={review.id}
                            >

                                <div className="review-avatar">
                                    {review.username
                                        ?.charAt(0)
                                        .toUpperCase() || "U"}
                                </div>

                                <div className="review-content">

                                    <div className="review-header">

                                        <strong>
                                            {review.username}

                                            {user?.id === review.user
                                                ? " (Bạn)"
                                                : ""}
                                        </strong>

                                        <small>
                                            {new Date(
                                                review.created_at
                                            ).toLocaleDateString("vi-VN")}
                                        </small>

                                    </div>

                                    <div className="review-stars">
                                        {renderStars(review.rating)}
                                    </div>

                                    <p className="review-comment">
                                        {review.comment ||
                                            "Không có bình luận."}
                                    </p>

                                </div>

                            </article>
                        ))}

                    </div>

                    {/* PHÂN TRANG */}

                    {(hasNext || hasPrevious) && (
                        <div className="book-pagination">

                            <button
                                disabled={!hasPrevious || saving}
                                onClick={() =>
                                    setPage(value => Math.max(1, value - 1))
                                }
                            >
                                Trước
                            </button>

                            <span>Trang {page}</span>

                            <button
                                disabled={!hasNext || saving}
                                onClick={() =>
                                    setPage(value => value + 1)
                                }
                            >
                                Sau
                            </button>

                        </div>
                    )}

                </>
            )}

        </section>
    );
}

export default BookReviews;
