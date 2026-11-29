
import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

import api from "../services/api";
import AdminMenu from "../components/AdminMenu";
import "../App.css";

const COLORS = [
    "#16a34a",
    "#f59e0b",
    "#dc2626"
];

function AdminInventory() {

    const [data, setData] = useState(null);

    const [threshold, setThreshold] = useState("10");
    const [appliedThreshold, setAppliedThreshold] = useState(10);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reload, setReload] = useState(0);

    // =========================
    // 1. LẤY DỮ LIỆU API
    // =========================

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError("");
        setData(null);

        api.get("reports/inventory/", {

            params: {
                threshold: appliedThreshold
            },

            signal: controller.signal

        })
            .then(response => {

                if (!controller.signal.aborted) {
                    setData(response.data);
                }

            })
            .catch(err => {

                if (controller.signal.aborted) return;

                setError(
                    err.response?.data?.error ||
                    err.response?.data?.detail ||
                    "Không thể tải báo cáo tồn kho."
                );

            })
            .finally(() => {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            });

        return () => controller.abort();

    }, [appliedThreshold, reload]);

    // =========================
    // 2. ĐỊNH DẠNG SỐ LIỆU
    // =========================

    const formatNumber = value =>
        Number(value || 0).toLocaleString("vi-VN");

    const formatMoney = value =>
        formatNumber(value) + " đ";

    const summary = data?.summary;

    const categoryData = data?.category_stats || [];

    const stockData = summary ? [
        {
            name: "Đủ hàng",
            value: summary.sufficient_stock_books
        },
        {
            name: "Sắp hết hàng",
            value: summary.low_stock_books
        },
        {
            name: "Hết hàng",
            value: summary.out_of_stock_books
        }
    ] : [];

    const cards = summary ? [

        {
            label: "Tổng đầu sách",
            value: formatNumber(summary.total_books),
            icon: "📚",
            color: "blue"
        },

        {
            label: "Tổng số sách trong kho",
            value: formatNumber(summary.total_stock),
            icon: "📦",
            color: "green"
        },

        {
            label: "Sắp hết hàng",
            value: formatNumber(summary.low_stock_books),
            icon: "⚠️",
            color: "orange"
        },

        {
            label: "Hết hàng",
            value: formatNumber(summary.out_of_stock_books),
            icon: "❌",
            color: "red"
        },

        {
            label: "Đang kinh doanh",
            value: formatNumber(summary.active_books),
            icon: "🛒",
            color: "blue"
        },

        {
            label: "Ngừng kinh doanh",
            value: formatNumber(summary.inactive_books),
            icon: "⏸️",
            color: "gray"
        }

    ] : [];

    // =========================
    // 3. NGƯỠNG CẢNH BÁO
    // =========================

    const handleFilter = e => {

        e.preventDefault();

        const value = Number(threshold);

        if (
            !Number.isInteger(value) ||
            value < 1 ||
            value > 10000
        ) {
            setError("Ngưỡng tồn kho không hợp lệ.");
            return;
        }

        setError("");
        setAppliedThreshold(value);
        setReload(old => old + 1);
    };

    // =========================
    // 4. GIAO DIỆN
    // =========================

    return (

        <main className="catalog-admin">

            <AdminMenu />

            <div className="catalog-heading">

                <div>
                    <h1>Thống kê tồn kho</h1>
                    <p>
                        Theo dõi số lượng và tình trạng sách trong kho
                    </p>
                </div>

                <button
                    className="catalog-primary"
                    disabled={loading}
                    onClick={() => setReload(old => old + 1)}
                >
                    Làm mới
                </button>

            </div>

            <form
                className="catalog-toolbar"
                onSubmit={handleFilter}
            >

                <label>Ngưỡng cảnh báo tồn kho:</label>

                <input
                    type="number"
                    min="1"
                    max="10000"
                    step="1"
                    value={threshold}
                    onChange={e => setThreshold(e.target.value)}
                    required
                />

                <button className="catalog-primary">
                    Áp dụng
                </button>

            </form>

            {error && (
                <div className="catalog-error">
                    {error}
                </div>
            )}

            {loading && (
                <p>Đang tải dữ liệu tồn kho...</p>
            )}

            {!loading && data && (

                <>

                    {/* THỐNG KÊ TỔNG QUAN */}

                    <div className="inventory-stats">

                        {cards.map(card => (

                            <div
                                key={card.label}
                                className={
                                    `inventory-stat ${card.color}`
                                }
                            >

                                <span className="inventory-icon">
                                    {card.icon}
                                </span>

                                <p>{card.label}</p>

                                <h2>{card.value}</h2>

                            </div>

                        ))}

                    </div>

                    {/* GIÁ TRỊ TỒN KHO */}

                    <section className="inventory-value">

                        <p>Giá trị tồn kho theo giá bán</p>

                        <h2>
                            {formatMoney(
                                summary.total_inventory_value
                            )}
                        </h2>

                        <small>
                            Tổng giá bán nhân với số lượng tồn kho
                        </small>

                    </section>

                    {/* BIỂU ĐỒ */}

                    <div className="inventory-charts">

                        <section className="inventory-panel">

                            <h2>Tồn kho theo thể loại</h2>

                            {categoryData.length > 0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height={350}
                                >

                                    <BarChart
                                        data={categoryData}
                                        margin={{
                                            top: 10,
                                            right: 10,
                                            left: 0,
                                            bottom: 75
                                        }}
                                    >

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                        />

                                        <XAxis
                                            dataKey="category_name"
                                            angle={-35}
                                            textAnchor="end"
                                            interval={0}
                                            tick={{ fontSize: 11 }}
                                        />

                                        <YAxis
                                            tickFormatter={formatNumber}
                                        />

                                        <Tooltip
                                            formatter={value => [
                                                formatNumber(value),
                                                "Số quyển"
                                            ]}
                                        />

                                        <Bar
                                            dataKey="total_stock"
                                            name="Tồn kho"
                                            fill="#2563eb"
                                            radius={[5, 5, 0, 0]}
                                        />

                                    </BarChart>

                                </ResponsiveContainer>

                            ) : (

                                <p>Chưa có dữ liệu thể loại.</p>

                            )}

                        </section>

                        <section className="inventory-panel">

                            <h2>Tình trạng sách đang bán</h2>

                            {summary.active_books > 0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height={350}
                                >

                                    <PieChart>

                                        <Pie
                                            data={stockData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="45%"
                                            innerRadius={55}
                                            outerRadius={100}
                                            paddingAngle={2}
                                        >

                                            {stockData.map((item, index) => (

                                                <Cell
                                                    key={item.name}
                                                    fill={COLORS[index]}
                                                />

                                            ))}

                                        </Pie>

                                        <Tooltip
                                            formatter={formatNumber}
                                        />

                                        <Legend />

                                    </PieChart>

                                </ResponsiveContainer>

                            ) : (

                                <p>Chưa có sách đang kinh doanh.</p>

                            )}

                        </section>

                    </div>

                    {/* BẢNG THỐNG KÊ THỂ LOẠI */}

                    <section className="inventory-panel">

                        <h2>Chi tiết tồn kho theo thể loại</h2>

                        <div className="catalog-table-wrapper">

                            <table className="catalog-table">

                                <thead>
                                    <tr>
                                        <th>Thể loại</th>
                                        <th>Số đầu sách</th>
                                        <th>Số lượng tồn kho</th>
                                        <th>Giá trị tồn kho</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {categoryData.map(item => (

                                        <tr key={item.category_id}>

                                            <td>{item.category_name}</td>

                                            <td>
                                                {formatNumber(item.total_books)}
                                            </td>

                                            <td>
                                                {formatNumber(item.total_stock)}
                                            </td>

                                            <td>
                                                {formatMoney(item.inventory_value)}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    </section>

                    {/* CẢNH BÁO TỒN KHO */}

                    <section className="inventory-panel">

                        <h2>
                            ⚠️ Cảnh báo tồn kho
                        </h2>

                        <p className="inventory-description">

                            Có {formatNumber(data.warning_count)} đầu sách
                            đang kinh doanh còn không quá {data.threshold} quyển.
                            Hiển thị tối đa 50 đầu sách.

                        </p>

                        <div className="catalog-table-wrapper">

                            <table className="catalog-table">

                                <thead>

                                    <tr>
                                        <th>ID</th>
                                        <th>Tên sách</th>
                                        <th>ISBN</th>
                                        <th>Thể loại</th>
                                        <th>Tồn kho</th>
                                        <th>Trạng thái</th>
                                        <th>Thao tác</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {data.warning_books.map(book => (

                                        <tr key={book.id}>

                                            <td>{book.id}</td>

                                            <td>
                                                <Link to={`/books/${book.id}`}>
                                                    {book.title}
                                                </Link>
                                            </td>

                                            <td>{book.isbn}</td>

                                            <td>{book.category_name}</td>

                                            <td>

                                                <strong className={
                                                    book.stock === 0
                                                        ? "inventory-danger"
                                                        : "inventory-warning"
                                                }>
                                                    {book.stock}
                                                </strong>

                                            </td>

                                            <td>

                                                <span className={
                                                    book.stock === 0
                                                        ? "inventory-badge-red"
                                                        : "inventory-badge-orange"
                                                }>

                                                    {book.stock === 0
                                                        ? "Hết hàng"
                                                        : "Sắp hết hàng"}

                                                </span>

                                            </td>

                                            <td>

                                                <Link
                                                    className="inventory-update-link"
                                                    to={
                                                        `/admin/books?search=${encodeURIComponent(book.isbn)}`
                                                    }
                                                >
                                                    Cập nhật kho
                                                </Link>

                                            </td>

                                        </tr>

                                    ))}

                                    {data.warning_books.length === 0 && (

                                        <tr>
                                            <td colSpan={7}>
                                                Không có sách cần cảnh báo.
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>

                </>

            )}

        </main>
    );
}

export default AdminInventory;
