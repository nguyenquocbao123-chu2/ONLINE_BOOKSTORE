import toast from "react-hot-toast";
import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";

import api from "../services/api.js";

import HomeBanner from "../components/HomeBanner";
import HomeCategories from "../components/HomeCategories";
import StoreBenefits from "../components/StoreBenefits";

import {
    ShoppingCart,
    SlidersHorizontal,
    BookOpen
} from "lucide-react";

import "../App.css";
import "../styles/home.css";

const DEFAULT_FILTERS = {
    keyword: "",
    searchType: "search",
    category: "",
    minPrice: "",
    maxPrice: "",
    inStock: "",
    ordering: "-created_at",
};

function Home() {
    const [books, setBooks] = useState([]);
    const [categories, setCategories] = useState([]);

    const [filters, setFilters] = useState({
        ...DEFAULT_FILTERS
    });

    const [appliedFilters, setAppliedFilters] = useState({
        ...DEFAULT_FILTERS
    });

    const [page, setPage] = useState(1);
    const [totalBooks, setTotalBooks] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [categoryError, setCategoryError] = useState("");

    const PAGE_SIZE = 12;

    // =========================
    // 1. LẤY DANH SÁCH THỂ LOẠI
    // =========================

    useEffect(() => {
        let active = true;

        const fetchCategories = async () => {
            try {
                let allCategories = [];
                let nextPage = 1;

                while (nextPage) {
                    const response = await api.get("categories/", {
                        params: { page: nextPage }
                    });

                    const data = response.data;

                    if (Array.isArray(data)) {
                        allCategories = data;
                        break;
                    }

                    allCategories.push(...(data.results || []));

                    nextPage = data.next
                        ? nextPage + 1
                        : null;
                }

                if (active) {
                    setCategories(allCategories);
                }

            } catch (err) {
                if (active) {
                    setCategoryError(
                        "Không thể tải danh sách thể loại."
                    );
                }
            }
        };

        fetchCategories();

        return () => {
            active = false;
        };
    }, []);

    // =========================
    // 2. TẢI VÀ TÌM KIẾM SÁCH
    // =========================

    useEffect(() => {
        const controller = new AbortController();

        const fetchBooks = async () => {
            setLoading(true);
            setError("");

            try {
                const params = {
                    page: page,
                    ordering: appliedFilters.ordering,
                    is_active: true
                };

                const keyword = appliedFilters.keyword.trim();

                if (keyword) {
                    params[appliedFilters.searchType] = keyword;
                }

                if (appliedFilters.category) {
                    params.category = appliedFilters.category;
                }

                if (appliedFilters.minPrice !== "") {
                    params.min_price = appliedFilters.minPrice;
                }

                if (appliedFilters.maxPrice !== "") {
                    params.max_price = appliedFilters.maxPrice;
                }

                if (appliedFilters.inStock !== "") {
                    params.in_stock = appliedFilters.inStock;
                }

                const response = await api.get("books/", {
                    params,
                    signal: controller.signal
                });

                const data = response.data;

                if (Array.isArray(data)) {
                    setBooks(data);
                    setTotalBooks(data.length);
                    setTotalPages(1);
                } else {
                    setBooks(data.results || []);
                    setTotalBooks(data.count || 0);

                    setTotalPages(
                        Math.max(
                            1,
                            Math.ceil(data.count / PAGE_SIZE)
                        )
                    );
                }

            } catch (err) {
                if (!controller.signal.aborted) {
                    setBooks([]);
                    setTotalBooks(0);
                    setTotalPages(1);

                    setError(
                        "Không thể tải danh sách sách. Vui lòng thử lại."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchBooks();

        return () => controller.abort();

    }, [appliedFilters, page]);

    // =========================
    // 3. XỬ LÝ BỘ LỌC
    // =========================

    const handleFilterChange = (event) => {
        const { name, value } = event.target;

        setFilters(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSearch = (event) => {
        event.preventDefault();

        if (
            filters.minPrice !== "" &&
            filters.maxPrice !== "" &&
            Number(filters.minPrice) > Number(filters.maxPrice)
        ) {
            toast.error("Giá tối thiểu không được lớn hơn giá tối đa.");
            return;
        }

        setPage(1);
        setAppliedFilters({ ...filters });
    };

    const handleReset = () => {
        setFilters({ ...DEFAULT_FILTERS });
        setAppliedFilters({ ...DEFAULT_FILTERS });
        setPage(1);
    };

    const handleCategorySelect = (categoryId) => {

        const nextFilters = {
            ...DEFAULT_FILTERS,
            category: String(categoryId)
        };

        setFilters(nextFilters);

        setAppliedFilters(nextFilters);

        setPage(1);

        document.getElementById("books")
            ?.scrollIntoView({
                behavior: "smooth"
            });
    };

    // =========================
    // 4. PHÂN TRANG
    // =========================

    const handlePageChange = (newPage) => {
        if (newPage < 1 || newPage > totalPages) {
            return;
        }

        setPage(newPage);

        document.getElementById("books")?.scrollIntoView({
            behavior: "smooth"
        });
    };

    const getPageNumbers = () => {
        const start = Math.max(1, page - 2);
        const end = Math.min(totalPages, page + 2);

        const numbers = [];

        for (let i = start; i <= end; i++) {
            numbers.push(i);
        }

        return numbers;
    };

    // =========================
    // 5. THÊM VÀO GIỎ HÀNG
    // =========================

    const handleAddToCart = async (bookId) => {
        try {
            await api.post("cart/add/", {
                book: bookId,
                quantity: 1
            });

            toast.success("Đã thêm sách vào giỏ hàng!");

        } catch (err) {

            if (err.response?.status === 401) {

                toast("Bạn cần đăng nhập hoặc đăng nhập lại.", {
                    icon: "🔐"
                });

            } else {

                toast.error(
                    err.response?.data?.error ||
                    "Không thể thêm sách vào giỏ hàng."
                );

            }
        }
    };

    // =========================
    // 6. ĐỊNH DẠNG GIÁ
    // =========================

    const formatPrice = (price) => {
        return Number(price).toLocaleString("vi-VN") + " đ";
    };

    // =========================
    // 7. GIAO DIỆN
    // =========================

    return (
        <div className="app">

            <div className="home-top-content">

                <HomeBanner />

                <StoreBenefits />

                <HomeCategories
                    categories={categories}
                    selectedCategory={appliedFilters.category}
                    onSelect={handleCategorySelect}
                />

            </div>

            <main id="books" className="book-section">

                <div className="home-section-heading">

                    <div>
                        <h2>Khám phá kho sách</h2>

                        <span className="home-heading-caption">
                            Tìm cuốn sách dành riêng cho bạn
                        </span>
                    </div>

                    <BookOpen size={28} />

                </div>

                {/* BỘ LỌC TÌM KIẾM */}

                <form
                    className="book-search-panel"
                    onSubmit={handleSearch}
                >

                    <div className="home-filter-heading">
                        <SlidersHorizontal size={20} />
                        <h3>Bộ lọc tìm kiếm</h3>
                    </div>

                    <div className="book-search-row">

                        <select
                            name="searchType"
                            value={filters.searchType}
                            onChange={handleFilterChange}
                            aria-label="Loại tìm kiếm"
                        >
                            <option value="search">
                                Tìm kiếm tất cả
                            </option>

                            <option value="title">
                                Tên sách
                            </option>

                            <option value="author">
                                Tác giả
                            </option>

                            <option value="isbn">
                                Mã ISBN
                            </option>
                        </select>

                        <input
                            type="text"
                            name="keyword"
                            value={filters.keyword}
                            onChange={handleFilterChange}
                            placeholder="Nhập tên sách, tác giả, ISBN..."
                            aria-label="Từ khóa tìm kiếm"
                        />

                        <button
                            type="submit"
                            className="book-search-button"
                        >
                            Tìm kiếm
                        </button>

                    </div>

                    <div className="book-filter-grid">

                        <div className="book-filter-field">
                            <label>Thể loại</label>

                            <select
                                name="category"
                                value={filters.category}
                                onChange={handleFilterChange}
                            >
                                <option value="">
                                    Tất cả thể loại
                                </option>

                                {categories.map(category => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>

                            {categoryError && (
                                <small className="error">
                                    {categoryError}
                                </small>
                            )}
                        </div>

                        <div className="book-filter-field">
                            <label>Giá tối thiểu (đ)</label>

                            <input
                                type="number"
                                name="minPrice"
                                min="0"
                                value={filters.minPrice}
                                onChange={handleFilterChange}
                                placeholder="0"
                            />
                        </div>

                        <div className="book-filter-field">
                            <label>Giá tối đa (đ)</label>

                            <input
                                type="number"
                                name="maxPrice"
                                min="0"
                                value={filters.maxPrice}
                                onChange={handleFilterChange}
                                placeholder="Không giới hạn"
                            />
                        </div>

                        <div className="book-filter-field">
                            <label>Tình trạng kho</label>

                            <select
                                name="inStock"
                                value={filters.inStock}
                                onChange={handleFilterChange}
                            >
                                <option value="">Tất cả</option>
                                <option value="true">Còn hàng</option>
                                <option value="false">Hết hàng</option>
                            </select>
                        </div>

                        <div className="book-filter-field">
                            <label>Sắp xếp</label>

                            <select
                                name="ordering"
                                value={filters.ordering}
                                onChange={handleFilterChange}
                            >
                                <option value="-created_at">
                                    Mới nhất
                                </option>

                                <option value="created_at">
                                    Cũ nhất
                                </option>

                                <option value="price">
                                    Giá thấp đến cao
                                </option>

                                <option value="-price">
                                    Giá cao đến thấp
                                </option>

                                <option value="title">
                                    Tên A - Z
                                </option>

                                <option value="-title">
                                    Tên Z - A
                                </option>
                            </select>
                        </div>

                    </div>

                    <div className="book-filter-actions">

                        <button
                            type="submit"
                            className="book-search-button"
                        >
                            Áp dụng bộ lọc
                        </button>

                        <button
                            type="button"
                            className="book-reset-button"
                            onClick={handleReset}
                        >
                            Xóa bộ lọc
                        </button>

                    </div>

                </form>

                {/* KẾT QUẢ TÌM KIẾM */}

                {!loading && !error && (
                    <div className="book-result-info">
                        Tìm thấy <strong>{totalBooks}</strong> đầu sách

                        {appliedFilters.keyword && (
                            <span>
                                {" "}cho từ khóa "
                                {appliedFilters.keyword}"
                            </span>
                        )}
                    </div>
                )}

                {loading && (
                    <div
                        className="book-grid"
                        aria-label="Đang tải danh sách sách"
                        aria-busy="true"
                    >
                        {Array.from({ length: 8 }, (_, index) => (

                            <div
                                className="home-skeleton-card"
                                key={index}
                            >
                                <div className="skeleton-cover" />

                                <div className="skeleton-content">

                                    <div className="skeleton-line short" />

                                    <div className="skeleton-line" />

                                    <div className="skeleton-line medium" />

                                    <div className="skeleton-line short" />

                                    <div className="skeleton-button" />

                                </div>

                            </div>

                        ))}
                    </div>
                )}

                {error && (
                    <div className="book-message error">
                        <p>{error}</p>

                        <button
                            onClick={() =>
                                setAppliedFilters({
                                    ...appliedFilters
                                })
                            }
                        >
                            Thử lại
                        </button>
                    </div>
                )}

                {!loading && !error && books.length === 0 && (
                    <div className="book-empty">
                        <h3>Không tìm thấy sách phù hợp</h3>

                        <p>
                            Hãy thử từ khóa khác hoặc thay đổi bộ lọc.
                        </p>

                        <button
                            className="book-reset-button"
                            onClick={handleReset}
                        >
                            Xem tất cả sách
                        </button>
                    </div>
                )}

                {/* DANH SÁCH SÁCH */}

                {!loading && !error && (
                    <div className="book-grid">

                        {books.map(book => (
                            <article
                                className="book-card"
                                key={book.id}
                            >

                                {book.cover_image ? (
                                    <img
                                        src={
                                            book.cover_image.startsWith("http")
                                                ? book.cover_image
                                                : `http://127.0.0.1:8000${book.cover_image}`
                                        }
                                        alt={book.title}
                                        loading="lazy"
                                    />
                                ) : (
                                    <div className="book-placeholder sample-book-cover">
                                        <span>BOOKSTORE</span>
                                        <strong>{book.title}</strong>
                                        <small>
                                            {book.category_name}
                                        </small>
                                    </div>
                                )}

                                <div className="book-info">

                                    <span className="book-category-label">
                                        {book.category_name}
                                    </span>

                                    <h3>
                                        <Link
                                            to={`/books/${book.id}`}
                                            className="book-title-link"
                                        >
                                            {book.title}
                                        </Link>
                                    </h3>

                                    <p className="book-author-name">
                                        Tác giả: {
                                            book.author_names?.join(", ") ||
                                            "Đang cập nhật"
                                        }
                                    </p>

                                    <p className="book-isbn">
                                        ISBN: {book.isbn}
                                    </p>

                                    <p className="book-price">
                                        {formatPrice(book.price)}
                                    </p>

                                    <span
                                        className={
                                            book.stock > 0
                                                ? "book-stock-available"
                                                : "book-stock-empty"
                                        }
                                    >
                                        {book.stock > 0
                                            ? `Còn ${book.stock} quyển`
                                            : "Hết hàng"}
                                    </span>

                                    <button
                                        className="add-cart-button"
                                        onClick={() =>
                                            handleAddToCart(book.id)
                                        }
                                        disabled={book.stock <= 0}
                                    >
                                        <ShoppingCart size={17} />

                                        {book.stock > 0
                                            ? "Thêm vào giỏ"
                                            : "Hết hàng"}
                                    </button>
                                    <Link
                                        to={`/books/${book.id}`}
                                        className="book-detail-button"
                                    >
                                         Xem chi tiết
                                    </Link>

                                </div>

                            </article>
                        ))}

                    </div>
                )}

                {/* PHÂN TRANG */}

                {!loading && !error && totalPages > 1 && (
                    <div className="book-pagination">

                        <button
                            disabled={page === 1}
                            onClick={() => handlePageChange(1)}
                        >
                            Đầu
                        </button>

                        <button
                            disabled={page === 1}
                            onClick={() =>
                                handlePageChange(page - 1)
                            }
                        >
                            Trước
                        </button>

                        {getPageNumbers().map(number => (
                            <button
                                key={number}
                                className={
                                    page === number
                                        ? "active-page"
                                        : ""
                                }
                                onClick={() =>
                                    handlePageChange(number)
                                }
                            >
                                {number}
                            </button>
                        ))}

                        <button
                            disabled={page === totalPages}
                            onClick={() =>
                                handlePageChange(page + 1)
                            }
                        >
                            Sau
                        </button>

                        <button
                            disabled={page === totalPages}
                            onClick={() =>
                                handlePageChange(totalPages)
                            }
                        >
                            Cuối
                        </button>

                        <p className="book-page-info">
                            Trang {page} / {totalPages}
                        </p>

                    </div>
                )}

            </main>

        </div>
    );
}

export default Home;
