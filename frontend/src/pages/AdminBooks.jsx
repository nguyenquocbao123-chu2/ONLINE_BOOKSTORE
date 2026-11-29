import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import AdminMenu from "../components/AdminMenu";
import "../App.css";

const EMPTY_FORM = {
    title: "",
    isbn: "",
    authors: [],
    category: "",
    description: "",
    publisher: "",
    published_date: "",
    price: "",
    stock: 0,
    pages: 0,
    language: "Tiếng Việt",
    is_active: true
};

// Lấy tất cả dữ liệu từ API phân trang
async function fetchAll(endpoint, signal) {

    let page = 1;
    let items = [];

    while (true) {

        const response = await api.get(endpoint, {
            params: { page },
            signal
        });

        const data = response.data;

        if (Array.isArray(data)) {
            return data;
        }

        items = [...items, ...data.results];

        if (!data.next) {
            return items;
        }

        page++;
    }
}

function AdminBooks() {

    const [searchParams] = useSearchParams();
    const initialSearch = searchParams.get("search") || "";

    const [books, setBooks] = useState([]);
    const [authors, setAuthors] = useState([]);
    const [categories, setCategories] = useState([]);

    const [form, setForm] = useState({ ...EMPTY_FORM });
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const [coverImage, setCoverImage] = useState(null);
    const [currentCover, setCurrentCover] = useState("");

    const [keyword, setKeyword] = useState(initialSearch);
    const [search, setSearch] = useState(initialSearch);
    const [authorSearch, setAuthorSearch] = useState("");

    const [activeFilter, setActiveFilter] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalBooks, setTotalBooks] = useState(0);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [lookupReady, setLookupReady] = useState(false);

    const [error, setError] = useState("");
    const [lookupError, setLookupError] = useState("");
    const [message, setMessage] = useState("");
    const [reload, setReload] = useState(0);

    useEffect(() => {

        setKeyword(initialSearch);
        setSearch(initialSearch);
        setPage(1);
        setActiveFilter("");

    }, [initialSearch]);

    // =========================
    // 1. LẤY TÁC GIẢ VÀ THỂ LOẠI
    // =========================

    useEffect(() => {

        const controller = new AbortController();

        Promise.all([
            fetchAll("authors/", controller.signal),
            fetchAll("categories/", controller.signal)
        ])
            .then(([authorData, categoryData]) => {

                if (controller.signal.aborted) return;

                setAuthors(authorData);
                setCategories(categoryData);
                setLookupReady(true);
            })
            .catch(() => {

                if (!controller.signal.aborted) {
                    setLookupError(
                        "Không thể tải tác giả và thể loại."
                    );
                }
            });

        return () => controller.abort();

    }, []);

    // =========================
    // 2. LẤY DANH SÁCH SÁCH
    // =========================

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError("");

        const params = {
            page,
            ordering: "-created_at"
        };

        if (search) {
            params.search = search;
        }

        if (activeFilter !== "") {
            params.is_active = activeFilter;
        }

        api.get("books/", {
            params,
            signal: controller.signal
        })
            .then(response => {

                if (controller.signal.aborted) return;

                const data = response.data;

                if (Array.isArray(data)) {

                    setBooks(data);
                    setTotalBooks(data.length);
                    setTotalPages(1);

                } else {

                    setBooks(data.results);
                    setTotalBooks(data.count);

                    setTotalPages(
                        Math.max(
                            1,
                            Math.ceil(data.count / 12)
                        )
                    );
                }
            })
            .catch(err => {

                if (controller.signal.aborted) return;

                setBooks([]);

                if (err.response?.status === 404 && page > 1) {
                    setPage(page - 1);
                    return;
                }

                setError("Không thể tải danh sách sách.");
            })
            .finally(() => {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [page, search, activeFilter, reload]);

    // =========================
    // 3. XỬ LÝ FORM
    // =========================

    const handleChange = e => {

        const { name, value, type, checked } = e.target;

        setForm(old => ({
            ...old,
            [name]: type === "checkbox"
                ? checked
                : value
        }));
    };

    const handleAuthor = id => {

        setForm(old => ({
            ...old,
            authors: old.authors.includes(id)
                ? old.authors.filter(item => item !== id)
                : [...old.authors, id]
        }));
    };

    const resetForm = () => {

        setForm({ ...EMPTY_FORM, authors: [] });
        setEditingId(null);
        setCoverImage(null);
        setCurrentCover("");
        setAuthorSearch("");
        setShowForm(false);
    };

    const handleAdd = () => {

        resetForm();
        setError("");
        setMessage("");
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleEdit = book => {

        setEditingId(book.id);

        setForm({
            title: book.title,
            isbn: book.isbn,
            authors: book.authors || [],
            category: book.category,
            description: book.description || "",
            publisher: book.publisher || "",
            published_date: book.published_date || "",
            price: book.price,
            stock: book.stock,
            pages: book.pages,
            language: book.language,
            is_active: book.is_active
        });

        setCoverImage(null);
        setCurrentCover(book.cover_image || "");
        setAuthorSearch("");
        setError("");
        setMessage("");
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // =========================
    // 4. LƯU SÁCH
    // =========================

    const handleSubmit = async e => {

        e.preventDefault();

        if (saving || !lookupReady) return;

        setError("");
        setMessage("");

        if (form.authors.length === 0) {

            setError("Vui lòng chọn ít nhất một tác giả.");
            return;
        }

        setSaving(true);

        try {

            const data = new FormData();

            Object.entries(form).forEach(([key, value]) => {

                if (key === "authors") {

                    value.forEach(id => {
                        data.append("authors", id);
                    });

                } else {

                    data.append(key, value);
                }
            });

            if (coverImage) {
                data.append("cover_image", coverImage);
            }

            const config = {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            };

            if (editingId) {

                await api.patch(
                    `books/${editingId}/`,
                    data,
                    config
                );

                setMessage("Cập nhật sách thành công!");

            } else {

                await api.post("books/", data, config);

                setMessage("Thêm sách thành công!");
                setPage(1);
            }

            resetForm();
            setReload(old => old + 1);

        } catch (err) {

            const data = err.response?.data;

            setError(
                data
                    ? JSON.stringify(data)
                    : "Không thể lưu thông tin sách."
            );

        } finally {

            setSaving(false);
        }
    };

    // =========================
    // 5. NGỪNG BÁN / MỞ BÁN
    // =========================

    const handleToggle = async book => {

        if (saving) return;

        const action = book.is_active
            ? "ngừng kinh doanh"
            : "mở bán lại";

        if (!window.confirm(
            `Bạn có muốn ${action} sách "${book.title}"?`
        )) return;

        setSaving(true);
        setError("");
        setMessage("");

        try {

            await api.patch(`books/${book.id}/`, {
                is_active: !book.is_active
            });

            setMessage("Cập nhật trạng thái thành công!");
            setReload(old => old + 1);

        } catch (err) {

            setError(
                err.response?.data?.error ||
                "Không thể cập nhật trạng thái."
            );

        } finally {

            setSaving(false);
        }
    };

    const formatPrice = price =>
        Number(price).toLocaleString("vi-VN") + " đ";

    const imageUrl = url =>
        url?.startsWith("http")
            ? url
            : `http://127.0.0.1:8000${url}`;

    // =========================
    // 6. GIAO DIỆN
    // =========================

    return (

        <main className="catalog-admin">

            <AdminMenu />

            <div className="catalog-heading">

                <div>
                    <h1>Quản lý sách</h1>
                    <p>Kết quả: {totalBooks} đầu sách</p>
                </div>

                <button
                    className="catalog-primary"
                    disabled={saving || !lookupReady}
                    onClick={handleAdd}
                >
                    + Thêm sách
                </button>

            </div>

            {error && (
                <div className="catalog-error">
                    {error}
                </div>
            )}

            {lookupError && (
                <div className="catalog-error">
                    {lookupError}
                </div>
            )}

            {message && (
                <div className="catalog-success">
                    {message}
                </div>
            )}

            {showForm && (

                <form
                    className="catalog-form"
                    onSubmit={handleSubmit}
                >

                    <h2>
                        {editingId
                            ? "Chỉnh sửa sách"
                            : "Thêm sách mới"}
                    </h2>

                    <fieldset disabled={saving}>

                        <div className="catalog-form-grid">

                            <label>
                                Tên sách
                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={handleChange}
                                    maxLength={255}
                                    required
                                />
                            </label>

                            <label>
                                ISBN
                                <input
                                    name="isbn"
                                    value={form.isbn}
                                    onChange={handleChange}
                                    maxLength={20}
                                    required
                                />
                            </label>

                            <label>
                                Thể loại
                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        -- Chọn thể loại --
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
                            </label>

                            <label>
                                Nhà xuất bản
                                <input
                                    name="publisher"
                                    value={form.publisher}
                                    onChange={handleChange}
                                />
                            </label>

                            <label>
                                Giá bán (đ)
                                <input
                                    type="number"
                                    name="price"
                                    min="1"
                                    step="0.01"
                                    value={form.price}
                                    onChange={handleChange}
                                    required
                                />
                            </label>

                            <label>
                                Số lượng tồn kho
                                <input
                                    type="number"
                                    name="stock"
                                    min="0"
                                    step="1"
                                    value={form.stock}
                                    onChange={handleChange}
                                    required
                                />
                            </label>

                            <label>
                                Ngày xuất bản
                                <input
                                    type="date"
                                    name="published_date"
                                    value={form.published_date}
                                    onChange={handleChange}
                                />
                            </label>

                            <label>
                                Số trang
                                <input
                                    type="number"
                                    name="pages"
                                    min="0"
                                    step="1"
                                    value={form.pages}
                                    onChange={handleChange}
                                />
                            </label>

                            <label>
                                Ngôn ngữ
                                <input
                                    name="language"
                                    value={form.language}
                                    onChange={handleChange}
                                    required
                                />
                            </label>

                            <label>
                                Ảnh bìa
                                <input
                                    key={editingId || "new"}
                                    type="file"
                                    accept="image/*"
                                    onChange={e =>
                                        setCoverImage(
                                            e.target.files[0] || null
                                        )
                                    }
                                />
                            </label>

                        </div>

                        {currentCover && (
                            <img
                                className="catalog-cover-preview"
                                src={imageUrl(currentCover)}
                                alt="Ảnh bìa hiện tại"
                            />
                        )}

                        <div className="catalog-author-picker">

                            <h3>
                                Tác giả ({form.authors.length} đã chọn)
                            </h3>

                            <input
                                placeholder="Tìm tác giả..."
                                value={authorSearch}
                                onChange={e =>
                                    setAuthorSearch(e.target.value)
                                }
                            />

                            <div className="catalog-author-list">

                                {authors
                                    .filter(author =>
                                        form.authors.includes(author.id) ||
                                        author.name.toLowerCase().includes(
                                            authorSearch.toLowerCase()
                                        )
                                    )
                                    .map(author => (

                                        <label key={author.id}>

                                            <input
                                                type="checkbox"
                                                checked={form.authors.includes(
                                                    author.id
                                                )}
                                                onChange={() =>
                                                    handleAuthor(author.id)
                                                }
                                            />

                                            {author.name}

                                        </label>

                                    ))}

                            </div>

                        </div>

                        <label>
                            Mô tả sách
                            <textarea
                                name="description"
                                rows={5}
                                value={form.description}
                                onChange={handleChange}
                            />
                        </label>

                        <label className="catalog-checkbox">

                            <input
                                type="checkbox"
                                name="is_active"
                                checked={form.is_active}
                                onChange={handleChange}
                            />

                            Đang kinh doanh

                        </label>

                        <div className="catalog-actions">

                            <button
                                type="submit"
                                className="catalog-primary"
                            >
                                {saving ? "Đang lưu..." : "Lưu sách"}
                            </button>

                            <button
                                type="button"
                                className="catalog-secondary"
                                onClick={resetForm}
                            >
                                Hủy
                            </button>

                        </div>

                    </fieldset>

                </form>

            )}

            <form
                className="catalog-toolbar"
                onSubmit={e => {
                    e.preventDefault();
                    setPage(1);
                    setSearch(keyword.trim());
                }}
            >

                <input
                    placeholder="Tìm tên sách, tác giả, ISBN..."
                    value={keyword}
                    onChange={e => setKeyword(e.target.value)}
                />

                <select
                    value={activeFilter}
                    onChange={e => {
                        setPage(1);
                        setActiveFilter(e.target.value);
                    }}
                >
                    <option value="">Tất cả trạng thái</option>
                    <option value="true">Đang kinh doanh</option>
                    <option value="false">Ngừng kinh doanh</option>
                </select>

                <button className="catalog-primary">
                    Tìm kiếm
                </button>

                <button
                    type="button"
                    className="catalog-secondary"
                    onClick={() => setReload(old => old + 1)}
                >
                    Làm mới
                </button>

            </form>

            {loading ? (

                <p>Đang tải danh sách sách...</p>

            ) : (

                <div className="catalog-table-wrapper">

                    <table className="catalog-table">

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Ảnh bìa</th>
                                <th>Tên sách</th>
                                <th>ISBN</th>
                                <th>Thể loại</th>
                                <th>Giá bán</th>
                                <th>Tồn kho</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>

                            {books.map(book => (

                                <tr key={book.id}>

                                    <td>{book.id}</td>

                                    <td>
                                        {book.cover_image ? (
                                            <img
                                                className="catalog-book-cover"
                                                src={imageUrl(book.cover_image)}
                                                alt={book.title}
                                            />
                                        ) : (
                                            <div className="catalog-no-cover">
                                                📚
                                            </div>
                                        )}
                                    </td>

                                    <td>
                                        <strong>{book.title}</strong>
                                        <small>
                                            {book.author_names?.join(", ")}
                                        </small>
                                    </td>

                                    <td>{book.isbn}</td>

                                    <td>{book.category_name}</td>

                                    <td>{formatPrice(book.price)}</td>

                                    <td>
                                        <span className={
                                            book.stock === 0
                                                ? "catalog-stock-empty"
                                                : ""
                                        }>
                                            {book.stock}
                                        </span>
                                    </td>

                                    <td>
                                        <span className={
                                            book.is_active
                                                ? "catalog-active"
                                                : "catalog-inactive"
                                        }>
                                            {book.is_active
                                                ? "Đang bán"
                                                : "Ngừng bán"}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="catalog-actions">

                                            <button
                                                className="catalog-edit"
                                                disabled={saving || !lookupReady}
                                                onClick={() => handleEdit(book)}
                                            >
                                                Sửa
                                            </button>

                                            <button
                                                className="catalog-secondary"
                                                disabled={saving || showForm}
                                                onClick={() => handleToggle(book)}
                                            >
                                                {book.is_active
                                                    ? "Ngừng bán"
                                                    : "Mở bán"}
                                            </button>

                                        </div>
                                    </td>

                                </tr>

                            ))}

                            {books.length === 0 && (
                                <tr>
                                    <td colSpan={9}>
                                        Không tìm thấy sách.
                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>

                </div>

            )}

            <div className="catalog-pagination">

                <button
                    disabled={page <= 1 || loading}
                    onClick={() => setPage(old => old - 1)}
                >
                    ← Trước
                </button>

                <span>
                    Trang {page} / {totalPages}
                </span>

                <button
                    disabled={page >= totalPages || loading}
                    onClick={() => setPage(old => old + 1)}
                >
                    Sau →
                </button>

            </div>

        </main>
    );
}

export default AdminBooks;
