
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import AdminMenu from "./AdminMenu";

function AdminCatalog({
    title,
    endpoint,
    fields,
    initialForm
}) {

    const { user } = useAuth();

    const canDelete =
        user?.is_superuser ||
        user?.role === "ADMIN";

    const [items, setItems] = useState([]);
    const [form, setForm] = useState({ ...initialForm });

    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const [keyword, setKeyword] = useState("");
    const [search, setSearch] = useState("");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [count, setCount] = useState(0);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [reload, setReload] = useState(0);

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError("");

        api.get(endpoint, {
            params: {
                page,
                search
            },
            signal: controller.signal
        })
            .then(response => {

                if (controller.signal.aborted) return;

                const data = response.data;

                if (Array.isArray(data)) {

                    setItems(data);
                    setCount(data.length);
                    setTotalPages(1);

                } else {

                    setItems(data.results);
                    setCount(data.count);

                    setTotalPages(
                        Math.max(1, Math.ceil(data.count / 12))
                    );
                }
            })
            .catch(err => {

                if (controller.signal.aborted) return;

                setItems([]);

                if (err.response?.status === 404 && page > 1) {
                    setPage(page - 1);
                    return;
                }

                setError("Không thể tải dữ liệu.");
            })
            .finally(() => {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [endpoint, page, search, reload]);

    const resetForm = () => {

        setForm({ ...initialForm });
        setEditingId(null);
        setShowForm(false);
    };

    const handleAdd = () => {

        resetForm();
        setError("");
        setMessage("");
        setShowForm(true);
    };

    const handleEdit = item => {

        const data = {};

        fields.forEach(field => {
            data[field.name] = item[field.name] ?? "";
        });

        setForm(data);
        setEditingId(item.id);
        setError("");
        setMessage("");
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleSubmit = async e => {

        e.preventDefault();

        if (saving) return;

        setSaving(true);
        setError("");
        setMessage("");

        try {

            const payload = { ...form };

            fields.forEach(field => {

                if (
                    field.type === "date" &&
                    payload[field.name] === ""
                ) {
                    payload[field.name] = null;
                }
            });

            if (editingId) {

                await api.patch(
                    `${endpoint}${editingId}/`,
                    payload
                );

                setMessage("Cập nhật thành công!");

            } else {

                await api.post(endpoint, payload);
                setMessage("Thêm mới thành công!");
                setPage(1);
            }

            resetForm();
            setReload(old => old + 1);

        } catch (err) {

            setError(
                err.response?.data
                    ? JSON.stringify(err.response.data)
                    : "Không thể lưu dữ liệu."
            );

        } finally {

            setSaving(false);
        }
    };

    const handleDelete = async item => {

        if (!canDelete || saving) return;

        if (!window.confirm(
            `Bạn có chắc muốn xóa "${item.name}"?`
        )) return;

        setSaving(true);
        setError("");
        setMessage("");

        try {

            await api.delete(
                `${endpoint}${item.id}/`
            );

            setMessage("Xóa thành công!");
            setReload(old => old + 1);

        } catch (err) {

            setError(
                err.response?.data?.error ||
                "Không thể xóa dữ liệu."
            );

        } finally {

            setSaving(false);
        }
    };

    return (

        <main className="catalog-admin">

            <AdminMenu />

            <div className="catalog-heading">

                <div>
                    <h1>{title}</h1>
                    <p>Tổng kết quả: {count}</p>
                </div>

                <button
                    className="catalog-primary"
                    disabled={saving}
                    onClick={handleAdd}
                >
                    + Thêm mới
                </button>

            </div>

            {error && (
                <div className="catalog-error">{error}</div>
            )}

            {message && (
                <div className="catalog-success">{message}</div>
            )}

            {showForm && (

                <form
                    className="catalog-form"
                    onSubmit={handleSubmit}
                >

                    <h2>
                        {editingId ? "Chỉnh sửa" : "Thêm mới"}
                    </h2>

                    <fieldset disabled={saving}>

                        {fields.map(field => (

                            <label key={field.name}>

                                {field.label}

                                {field.type === "textarea" ? (

                                    <textarea
                                        rows={4}
                                        value={form[field.name]}
                                        required={field.required}
                                        onChange={e =>
                                            setForm(old => ({
                                                ...old,
                                                [field.name]: e.target.value
                                            }))
                                        }
                                    />

                                ) : (

                                    <input
                                        type={field.type || "text"}
                                        value={form[field.name]}
                                        required={field.required}
                                        maxLength={field.maxLength}
                                        onChange={e =>
                                            setForm(old => ({
                                                ...old,
                                                [field.name]: e.target.value
                                            }))
                                        }
                                    />

                                )}

                            </label>

                        ))}

                        <div className="catalog-actions">

                            <button className="catalog-primary">
                                {saving ? "Đang lưu..." : "Lưu"}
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
                    placeholder="Nhập từ khóa tìm kiếm..."
                    value={keyword}
                    onChange={e => setKeyword(e.target.value)}
                />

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

                <p>Đang tải dữ liệu...</p>

            ) : (

                <div className="catalog-table-wrapper">

                    <table className="catalog-table">

                        <thead>
                            <tr>
                                <th>ID</th>

                                {fields.map(field => (
                                    <th key={field.name}>
                                        {field.label}
                                    </th>
                                ))}

                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>

                            {items.map(item => (

                                <tr key={item.id}>

                                    <td>{item.id}</td>

                                    {fields.map(field => (

                                        <td key={field.name}>
                                            <div className="catalog-cell-text">
                                                {item[field.name] || "—"}
                                            </div>
                                        </td>

                                    ))}

                                    <td>

                                        <div className="catalog-actions">

                                            <button
                                                className="catalog-edit"
                                                disabled={saving}
                                                onClick={() => handleEdit(item)}
                                            >
                                                Sửa
                                            </button>

                                            {canDelete && (
                                                <button
                                                    className="catalog-delete"
                                                    disabled={saving || showForm}
                                                    onClick={() =>
                                                        handleDelete(item)
                                                    }
                                                >
                                                    Xóa
                                                </button>
                                            )}

                                        </div>

                                    </td>

                                </tr>

                            ))}

                            {items.length === 0 && (
                                <tr>
                                    <td colSpan={fields.length + 2}>
                                        Không tìm thấy dữ liệu.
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

                <span>Trang {page} / {totalPages}</span>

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

export default AdminCatalog;
