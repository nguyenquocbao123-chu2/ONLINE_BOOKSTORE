
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

import api from "../services/api";
import AdminMenu from "../components/AdminMenu";
import { useAuth } from "../context/AuthContext";
import "../App.css";

const STATUS_COLORS = {
    PENDING: "#f59e0b",
    CONFIRMED: "#2563eb",
    SHIPPING: "#9333ea",
    COMPLETED: "#16a34a",
    CANCELLED: "#dc2626"
};

const formatNumber = value =>
    Number(value || 0).toLocaleString("vi-VN");

const formatMoney = value =>
    formatNumber(value) + " đ";

const QUICK_ACTIONS = [

    {
        icon: "📚",
        title: "Quản lý sách",
        description: "Thêm và chỉnh sửa sản phẩm",
        path: "/admin/books"
    },

    {
        icon: "✍️",
        title: "Quản lý tác giả",
        description: "Quản lý thông tin tác giả",
        path: "/admin/authors"
    },

    {
        icon: "📂",
        title: "Quản lý thể loại",
        description: "Phân loại danh mục sách",
        path: "/admin/categories"
    },

    {
        icon: "📦",
        title: "Quản lý đơn hàng",
        description: "Xử lý đơn hàng khách hàng",
        path: "/admin/orders"
    },

    {
        icon: "📊",
        title: "Thống kê tồn kho",
        description: "Theo dõi số lượng sách",
        path: "/admin/inventory"
    },

    {
        icon: "💰",
        title: "Báo cáo doanh thu",
        description: "Theo dõi kết quả kinh doanh",
        path: "/admin/revenue"
    }
];

function AdminDashboard() {

    const { user } = useAuth();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reload, setReload] = useState(0);

    // =========================
    // 1. LẤY DỮ LIỆU
    // =========================

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError("");
        setData(null);

        api.get("reports/dashboard/", {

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

                    err.response?.data?.detail ||

                    err.response?.data?.error ||

                    "Không thể tải dữ liệu Dashboard."
                );
            })
            .finally(() => {

                if (!controller.signal.aborted) {

                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [reload]);

    // =========================
    // 2. DỮ LIỆU THỐNG KÊ
    // =========================

    const summary = data?.summary;

    const revenueChart = (
        data?.revenue_chart || []
    ).map(item => ({

        ...item,

        revenue: Number(item.revenue)
    }));

    const orderChart = (
        data?.order_chart || []
    ).filter(item => item.value > 0);

    const cards = summary ? [

        {
            icon: "💰",
            label: "Tổng doanh thu",
            value: formatMoney(summary.total_revenue),
            color: "green",
            path: "/admin/revenue"
        },

        {
            icon: "📈",
            label: "Doanh thu tháng này",
            value: formatMoney(summary.monthly_revenue),
            color: "green",
            path: "/admin/revenue"
        },

        {
            icon: "👥",
            label: "Tổng khách hàng",
            value: formatNumber(summary.total_customers),
            note: `+${summary.new_customers} trong tháng`,
            color: "blue"
        },

        {
            icon: "📦",
            label: "Tổng đơn hàng",
            value: formatNumber(summary.total_orders),
            color: "blue",
            path: "/admin/orders"
        },

        {
            icon: "📚",
            label: "Tổng đầu sách",
            value: formatNumber(summary.total_books),
            color: "orange",
            path: "/admin/books"
        },

        {
            icon: "🏬",
            label: "Số sách trong kho",
            value: formatNumber(summary.total_stock),
            color: "blue",
            path: "/admin/inventory"
        },

        {
            icon: "✍️",
            label: "Tổng tác giả",
            value: formatNumber(summary.total_authors),
            color: "gray",
            path: "/admin/authors"
        },

        {
            icon: "📂",
            label: "Tổng thể loại",
            value: formatNumber(summary.total_categories),
            color: "gray",
            path: "/admin/categories"
        }

    ] : [];

    // =========================
    // 3. GIAO DIỆN
    // =========================

    return (

        <main className="catalog-admin">

            <AdminMenu />

            {/* HEADER DASHBOARD */}

            <section className="dashboard-welcome">

                <div>

                    <span className="dashboard-subtitle">
                        BOOKSTORE ADMIN
                    </span>

                    <h1>
                        Xin chào, {user?.username}!
                    </h1>

                    <p>
                        Tổng quan hoạt động kinh doanh
                        và quản lý nhà sách trực tuyến.
                    </p>

                    <small>
                        {new Date().toLocaleDateString(
                            "vi-VN",
                            {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                                year: "numeric"
                            }
                        )}
                    </small>

                </div>

                <button
                    className="dashboard-refresh"
                    disabled={loading}
                    onClick={() => setReload(old => old + 1)}
                >
                    ↻ Làm mới dữ liệu
                </button>

            </section>

            {error && (

                <div className="catalog-error">
                    {error}
                </div>

            )}

            {loading && (

                <p>Đang tải Dashboard...</p>

            )}

            {!loading && data && (

                <>

                    {/* THẺ THỐNG KÊ */}

                    <div className="dashboard-stats">

                        {cards.map(card => (

                            <div
                                key={card.label}
                                className={`inventory-stat ${card.color}`}
                            >

                                <span className="inventory-icon">
                                    {card.icon}
                                </span>

                                <p>{card.label}</p>

                                <h2>{card.value}</h2>

                                {card.note && (

                                    <small className="dashboard-growth">
                                        {card.note}
                                    </small>

                                )}

                                {card.path && (

                                    <Link
                                        className="dashboard-detail-link"
                                        to={card.path}
                                    >
                                        Xem chi tiết →
                                    </Link>

                                )}

                            </div>

                        ))}

                    </div>

                    {/* CẢNH BÁO */}

                    <h2 className="dashboard-section-title">
                        Cần xử lý
                    </h2>

                    <div className="dashboard-alerts">

                        <Link
                            to="/admin/orders"
                            className="dashboard-alert orange"
                        >

                            <span>📦</span>

                            <div>

                                <p>Đơn hàng chờ xác nhận</p>

                                <h2>
                                    {summary.pending_orders}
                                </h2>

                            </div>

                        </Link>

                        <Link
                            to="/admin/inventory"
                            className="dashboard-alert yellow"
                        >

                            <span>⚠️</span>

                            <div>

                                <p>Sách sắp hết hàng</p>

                                <h2>
                                    {summary.low_stock_books}
                                </h2>

                            </div>

                        </Link>

                        <Link
                            to="/admin/inventory"
                            className="dashboard-alert red"
                        >

                            <span>❌</span>

                            <div>

                                <p>Sách đã hết hàng</p>

                                <h2>
                                    {summary.out_of_stock_books}
                                </h2>

                            </div>

                        </Link>

                    </div>

                    {/* BIỂU ĐỒ */}

                    <div className="inventory-charts">

                        <section className="inventory-panel">

                            <div className="dashboard-panel-heading">

                                <h2>
                                    Doanh thu 6 tháng gần nhất
                                </h2>

                                <Link to="/admin/revenue">
                                    Xem báo cáo →
                                </Link>

                            </div>

                            <ResponsiveContainer
                                width="100%"
                                height={320}
                            >

                                <BarChart
                                    data={revenueChart}
                                    margin={{
                                        top: 10,
                                        right: 10,
                                        left: 30,
                                        bottom: 10
                                    }}
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                    />

                                    <XAxis dataKey="month" />

                                    <YAxis
                                        tickFormatter={formatNumber}
                                    />

                                    <Tooltip
                                        formatter={value => [
                                            formatMoney(value),
                                            "Doanh thu"
                                        ]}
                                    />

                                    <Bar
                                        dataKey="revenue"
                                        fill="#2563eb"
                                        radius={[6, 6, 0, 0]}
                                    />

                                </BarChart>

                            </ResponsiveContainer>

                        </section>

                        <section className="inventory-panel">

                            <h2>Trạng thái đơn hàng</h2>

                            {orderChart.length > 0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height={320}
                                >

                                    <PieChart>

                                        <Pie
                                            data={orderChart}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="45%"
                                            innerRadius={55}
                                            outerRadius={95}
                                            paddingAngle={2}
                                        >

                                            {orderChart.map(item => (

                                                <Cell
                                                    key={item.status}
                                                    fill={
                                                        STATUS_COLORS[
                                                            item.status
                                                        ]
                                                    }
                                                />

                                            ))}

                                        </Pie>

                                        <Tooltip />

                                        <Legend />

                                    </PieChart>

                                </ResponsiveContainer>

                            ) : (

                                <p>Chưa có đơn hàng.</p>

                            )}

                        </section>

                    </div>

                    {/* ĐƠN HÀNG GẦN ĐÂY */}

                    <section className="inventory-panel">

                        <div className="dashboard-panel-heading">

                            <h2>Đơn hàng gần đây</h2>

                            <Link to="/admin/orders">
                                Xem tất cả →
                            </Link>

                        </div>

                        <div className="catalog-table-wrapper">

                            <table className="catalog-table">

                                <thead>

                                    <tr>
                                        <th>Mã đơn</th>
                                        <th>Khách hàng</th>
                                        <th>Ngày đặt</th>
                                        <th>Tổng tiền</th>
                                        <th>Trạng thái</th>
                                        <th>Thanh toán</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {data.recent_orders.map(order => (

                                        <tr key={order.id}>

                                            <td>
                                                <strong>
                                                    #{order.id}
                                                </strong>
                                            </td>

                                            <td>{order.username}</td>

                                            <td>
                                                {new Date(
                                                    order.created_at
                                                ).toLocaleString("vi-VN")}
                                            </td>

                                            <td className="revenue-money">
                                                {formatMoney(
                                                    order.total_amount
                                                )}
                                            </td>

                                            <td>

                                                <span className={
                                                    `dashboard-status ${order.status.toLowerCase()}`
                                                }>

                                                    {order.status_display}

                                                </span>

                                            </td>

                                            <td>

                                                {
                                                    {
                                                        SUCCESS: "Đã thanh toán",
                                                        PENDING: "Chờ thanh toán",
                                                        FAILED: "Thất bại",
                                                        REFUNDED: "Đã hoàn tiền"
                                                    }[order.payment_status]
                                                    || "Chưa có dữ liệu"
                                                }

                                            </td>

                                        </tr>

                                    ))}

                                    {data.recent_orders.length === 0 && (

                                        <tr>
                                            <td colSpan={6}>
                                                Chưa có đơn hàng.
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>

                    {/* CẢNH BÁO SÁCH */}

                    <section className="inventory-panel">

                        <div className="dashboard-panel-heading">

                            <h2>⚠️ Sách cần nhập thêm</h2>

                            <Link to="/admin/inventory">
                                Xem tồn kho →
                            </Link>

                        </div>

                        <div className="catalog-table-wrapper">

                            <table className="catalog-table">

                                <thead>

                                    <tr>
                                        <th>Tên sách</th>
                                        <th>ISBN</th>
                                        <th>Tồn kho</th>
                                        <th>Thao tác</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {data.warning_books.map(book => (

                                        <tr key={book.id}>

                                            <td>{book.title}</td>

                                            <td>{book.isbn}</td>

                                            <td>

                                                <strong className={
                                                    book.stock === 0
                                                        ? "inventory-danger"
                                                        : "inventory-warning"
                                                }>

                                                    {book.stock} quyển

                                                </strong>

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
                                            <td colSpan={4}>
                                                Không có cảnh báo tồn kho.
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>

                </>

            )}

            {/* THAO TÁC NHANH */}

            <h2 className="dashboard-section-title">
                Thao tác nhanh
            </h2>

            <div className="dashboard-quick-actions">

                {QUICK_ACTIONS.map(action => (

                    <Link
                        key={action.path}
                        to={action.path}
                        className="dashboard-action"
                    >

                        <span>{action.icon}</span>

                        <h3>{action.title}</h3>

                        <p>{action.description}</p>

                    </Link>

                ))}

            </div>

        </main>
    );
}

export default AdminDashboard;
