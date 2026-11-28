
import { useEffect, useState } from "react";
import api from "../services/api.js";
import "../App.css";

function Home() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const handleAddToCart = async (bookId) => {
    try {
        await api.post("cart/add/", {
            book: bookId,
            quantity: 1
        });

        alert("Đã thêm sách vào giỏ hàng!");
    } catch (error) {
        console.error(error);

        if (error.response?.status === 401) {
            alert("Bạn cần đăng nhập để thêm sách vào giỏ hàng.");
        } else {
            alert(
                error.response?.data?.error ||
                "Không thể thêm sách vào giỏ hàng."
            );
        }
    }
};

    useEffect(() => {
        api.get("books/")
            .then((response) => {
                const data = response.data;
                setBooks(
                    Array.isArray(data) ? data : data.results || []
                );
            })
            .catch((err) => {
                console.error(err);
                setError("Không thể tải danh sách sách.");
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    return (
        <div className="app">
            

            <section className="hero">
                <div>
                    <p className="subtitle">CHÀO MỪNG ĐẾN VỚI</p>
                    <h1>THẾ GIỚI SÁCH</h1>
                    <p>
                        Khám phá tri thức, mở rộng tư duy
                        và tìm cuốn sách dành cho bạn.
                    </p>
                    <a href="#books" className="hero-button">
                        Khám phá sách
                    </a>
                </div>
            </section>

            <main id="books" className="book-section">
                <h2>Sách nổi bật</h2>
                <p className="section-description">
                    Khám phá những cuốn sách đang được bán tại nhà sách.
                </p>

                {loading && <p>Đang tải danh sách sách...</p>}
                {error && <p className="error">{error}</p>}

                {!loading && !error && books.length === 0 && (
                    <p>Chưa có sách nào trong hệ thống.</p>
                )}

                <div className="book-grid">
                    {books.map((book) => (
                        <article className="book-card" key={book.id}>
                            {book.cover_image ? (
                                <img
                                    src={
                                        book.cover_image.startsWith("http")
                                            ? book.cover_image
                                            : `http://127.0.0.1:8000${book.cover_image}`
                                    }
                                    alt={book.title}
                                />
                            ) : (
                                <div className="book-placeholder">
                                    BOOK
                                </div>
                            )}

                            <div className="book-info">
                                <h3>{book.title}</h3>
                                <p>
                                    {Number(book.price).toLocaleString("vi-VN")} đ
                                </p>
                                <span>Còn {book.stock} quyển</span>
                                <button
                                    className="add-cart-button"
                                    onClick={() => handleAddToCart(book.id)}
                                    disabled={book.stock <= 0}
                                >
                                    {book.stock > 0 ? "Thêm vào giỏ" : "Hết hàng"}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            </main>

            <footer>
                <p>© 2026 ONLINE BOOKSTORE - HTTT03</p>
            </footer>
        </div>
    );
}

export default Home;
