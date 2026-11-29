
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    ResponsiveContainer,
    LineChart,
    Line,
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
import "../App.css";

const COLORS = [
    "#2563eb",
    "#16a34a",
    "#f59e0b",
    "#9333ea",
    "#dc2626"
];

const DEFAULT_FILTERS = {
    start_date: "",
    end_date: "",
    group_by: "month"
};

const formatNumber = value =>
    Number(value || 0).toLocaleString("vi-VN");

const formatMoney = value =>
    formatNumber(value) + " đ";

function AdminRevenue() {

    const [data, setData] = useState(null);

    const [filters, setFilters] = useState({
        ...DEFAULT_FILTERS
    });

    const [appliedFilters, setAppliedFilters] = useState({
        ...DEFAULT_FILTERS
    });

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

        const params = {
            group_by: appliedFilters.group_by
        };

        if (appliedFilters.start_date) {

            params.start_date =
                appliedFilters.start_date;
        }

        if (appliedFilters.end_date) {

            params.end_date =
                appliedFilters.end_date;
        }

        api.get("reports/revenue/", {

            params,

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

                    "Không thể tải báo cáo doanh thu."
                );
            })
            .finally(() => {

                if (!controller.signal.aborted) {

                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [appliedFilters, reload]);

    // =========================
    // 2. XỬ LÝ BỘ LỌC
    // =========================

    const handleChange = e => {

        setFilters(old => ({

            ...old,

            [e.target.name]: e.target.value
        }));
    };

    const handleFilter = e => {

        e.preventDefault();

        if (

            filters.start_date &&

            filters.end_date &&

            filters.start_date > filters.end_date

        ) {

            setError(
                "Ngày bắt đầu không được sau ngày kết thúc."
            );

            return;
        }

        setError("");

        setAppliedFilters({ ...filters });
    };

    const handleReset = () => {

        setFilters({ ...DEFAULT_FILTERS });

        setAppliedFilters({ ...DEFAULT_FILTERS });
    };

    // =========================
    // 3. XỬ LÝ DỮ LIỆU BIỂU ĐỒ
    // =========================

    const summary = data?.summary;

    const timeline = (data?.timeline || []).map(item => ({

        ...item,

        revenue: Number(item.revenue)
    }));

    const categories = (
        data?.category_stats || []
    ).map(item => ({

        ...item,

        revenue: Number(item.revenue)
    }));

    const payments = (
        data?.payment_stats || []
    ).map(item => ({

        ...item,

        revenue: Number(item.revenue)
    }));

    const topBooks = data?.top_books || [];

    // =========================
    // 4. XUẤT BÁO CÁO CSV
    // =========================

    const exportCSV = () => {

        if (!data) return;

        const rows = [

            ["BAO CAO DOANH THU BOOKSTORE"],

            ["Tu ngay", data.filters.start_date || "Tat ca"],

            ["Den ngay", data.filters.end_date || "Tat ca"],

            [],

            ["Chi tieu", "Gia tri"],

            ["Tong doanh thu", summary.total_revenue],

            ["Don hang hoan thanh", summary.total_orders],

            ["So sach da ban", summary.sold_books],

            [
                "Gia tri don trung binh",
                summary.average_order_value
            ],

            [],

            ["DOANH THU THEO THOI GIAN"],

            ["Thoi gian", "Doanh thu", "So don hang"],

            ...data.timeline.map(item => [

                item.period,

                item.revenue,

                item.order_count
            ]),

            [],

            ["TOP SACH BAN CHAY"],

            ["Ten sach", "ISBN", "So luong", "Doanh thu"],

            ...topBooks.map(book => [

                book.title,

                book.isbn,

                book.sold_quantity,

                book.revenue
            ]),

            [],

            ["DOANH THU THEO THE LOAI"],

            ["The loai", "So luong", "Doanh thu"],

            ...data.category_stats.map(item => [

                item.category_name,

                item.sold_quantity,

                item.revenue
            ]),

            [],

            ["PHUONG THUC THANH TOAN"],

            ["Phuong thuc", "So don hang", "Doanh thu"],

            ...data.payment_stats.map(item => [

                item.method_name,

                item.order_count,

                item.revenue
            ])
        ];

        const escapeCell = value => {

            let text = String(value ?? "");

            // Ngăn nội dung văn bản bị Excel
            // hiểu nhầm thành công thức
            if (/^[\s]*[=+\-@]|^[\t\r\n]/.test(text)) {

                text = "'" + text;
            }

            return '"' +
                text.replace(/"/g, '""') +
                '"';
        };

        const csv = rows
            .map(row => row.map(escapeCell).join(","))
            .join("\r\n");

        const blob = new Blob(

            ["\uFEFF", csv],

            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = "bao-cao-doanh-thu.csv";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    // =========================
    // 5. GIAO DIỆN
    // =========================

    return (

        <main className="catalog-admin">

            <AdminMenu />

            <div className="catalog-heading">

                <div>

                    <h1>Báo cáo doanh thu</h1>

                    <p>
                        Thống kê đơn hàng và kết quả kinh doanh
                    </p>

                </div>

                <div className="catalog-actions">

                    <button
                        className="catalog-secondary"
                        disabled={loading}
                        onClick={() =>
                            setReload(old => old + 1)
                        }
                    >
                        Làm mới
                    </button>

                    <button
                        className="revenue-export"
                        disabled={!data || loading}
                        onClick={exportCSV}
                    >
                        Xuất CSV
                    </button>

                </div>

            </div>

            {/* BỘ LỌC */}

            <form
                className="revenue-filter"
                onSubmit={handleFilter}
            >

                <label>

                    Từ ngày

                    <input
                        type="date"
                        name="start_date"
                        value={filters.start_date}
                        onChange={handleChange}
                    />

                </label>

                <label>

                    Đến ngày

                    <input
                        type="date"
                        name="end_date"
                        value={filters.end_date}
                        onChange={handleChange}
                    />

                </label>

                <label>

                    Thống kê theo

                    <select
                        name="group_by"
                        value={filters.group_by}
                        onChange={handleChange}
                    >

                        <option value="day">
                            Ngày
                        </option>

                        <option value="month">
                            Tháng
                        </option>

                        <option value="year">
                            Năm
                        </option>

                    </select>

                </label>

                <button
                    className="catalog-primary"
                    type="submit"
                >
                    Lọc báo cáo
                </button>

                <button
                    className="catalog-secondary"
                    type="button"
                    onClick={handleReset}
                >
                    Đặt lại
                </button>

            </form>

            {error && (

                <div className="catalog-error">

                    {error}

                </div>

            )}

            {loading && (

                <p>Đang tải báo cáo doanh thu...</p>

            )}

            {!loading && data && (

                <>

                    <p className="revenue-period">

                        Khoảng thời gian:
                        {" "}
                        {data.filters.start_date || "Không giới hạn"}
                        {" — "}
                        {data.filters.end_date || "Không giới hạn"}

                    </p>

                    {/* THỐNG KÊ TỔNG QUAN */}

                    <div className="revenue-stats">

                        <div className="inventory-stat green">

                            <span className="inventory-icon">
                                💰
                            </span>

                            <p>Tổng doanh thu</p>

                            <h2>
                                {formatMoney(
                                    summary.total_revenue
                                )}
                            </h2>

                        </div>

                        <div className="inventory-stat">

                            <span className="inventory-icon">
                                📦
                            </span>

                            <p>Đơn hàng hoàn thành</p>

                            <h2>
                                {formatNumber(
                                    summary.total_orders
                                )}
                            </h2>

                        </div>

                        <div className="inventory-stat">

                            <span className="inventory-icon">
                                📚
                            </span>

                            <p>Số sách đã bán</p>

                            <h2>
                                {formatNumber(
                                    summary.sold_books
                                )}
                            </h2>

                        </div>

                        <div className="inventory-stat orange">

                            <span className="inventory-icon">
                                📈
                            </span>

                            <p>Giá trị đơn trung bình</p>

                            <h2>
                                {formatMoney(
                                    summary.average_order_value
                                )}
                            </h2>

                        </div>

                    </div>

                    {/* BIỂU ĐỒ DOANH THU */}

                    <section className="inventory-panel">

                        <h2>Biểu đồ doanh thu</h2>

                        {timeline.length > 0 ? (

                            <ResponsiveContainer
                                width="100%"
                                height={350}
                            >

                                <LineChart
                                    data={timeline}
                                    margin={{
                                        top: 15,
                                        right: 25,
                                        left: 35,
                                        bottom: 10
                                    }}
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                    />

                                    <XAxis dataKey="period" />

                                    <YAxis
                                        tickFormatter={formatNumber}
                                    />

                                    <Tooltip
                                        formatter={value => [
                                            formatMoney(value),
                                            "Doanh thu"
                                        ]}
                                    />

                                    <Line
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#2563eb"
                                        strokeWidth={3}
                                        dot={{ r: 4 }}
                                        activeDot={{ r: 7 }}
                                    />

                                </LineChart>

                            </ResponsiveContainer>

                        ) : (

                            <p>
                                Chưa có doanh thu trong khoảng thời gian này.
                            </p>

                        )}

                    </section>

                    <div className="inventory-charts">

                        {/* DOANH THU THEO THỂ LOẠI */}

                        <section className="inventory-panel">

                            <h2>Doanh thu theo thể loại</h2>

                            {categories.length > 0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height={350}
                                >

                                    <BarChart
                                        data={categories}
                                        margin={{
                                            top: 10,
                                            right: 15,
                                            left: 30,
                                            bottom: 80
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
                                                formatMoney(value),
                                                "Doanh thu"
                                            ]}
                                        />

                                        <Bar
                                            dataKey="revenue"
                                            fill="#16a34a"
                                            radius={[5, 5, 0, 0]}
                                        />

                                    </BarChart>

                                </ResponsiveContainer>

                            ) : (

                                <p>Chưa có dữ liệu.</p>

                            )}

                        </section>

                        {/* PHƯƠNG THỨC THANH TOÁN */}

                        <section className="inventory-panel">

                            <h2>Phương thức thanh toán</h2>

                            {payments.some(
                                item => item.revenue > 0
                            ) ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height={350}
                                >

                                    <PieChart>

                                        <Pie
                                            data={payments}
                                            dataKey="revenue"
                                            nameKey="method_name"
                                            cx="50%"
                                            cy="45%"
                                            innerRadius={55}
                                            outerRadius={95}
                                            paddingAngle={2}
                                        >

                                            {payments.map((item, index) => (

                                                <Cell
                                                    key={item.method}
                                                    fill={
                                                        COLORS[
                                                            index %
                                                            COLORS.length
                                                        ]
                                                    }
                                                />

                                            ))}

                                        </Pie>

                                        <Tooltip
                                            formatter={formatMoney}
                                        />

                                        <Legend />

                                    </PieChart>

                                </ResponsiveContainer>

                            ) : (

                                <p>Chưa có dữ liệu thanh toán.</p>

                            )}

                        </section>

                    </div>

                    {/* TOP SÁCH BÁN CHẠY */}

                    <section className="inventory-panel">

                        <h2>🏆 Top 10 sách bán chạy</h2>

                        <div className="catalog-table-wrapper">

                            <table className="catalog-table">

                                <thead>

                                    <tr>
                                        <th>Hạng</th>
                                        <th>Tên sách</th>
                                        <th>ISBN</th>
                                        <th>Số lượng đã bán</th>
                                        <th>Doanh thu</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {topBooks.map((book, index) => (

                                        <tr key={book.book_id}>

                                            <td>

                                                <span className={
                                                    `revenue-rank rank-${index + 1}`
                                                }>

                                                    {index + 1}

                                                </span>

                                            </td>

                                            <td>

                                                <Link to={
                                                    `/books/${book.book_id}`
                                                }>

                                                    {book.title}

                                                </Link>

                                            </td>

                                            <td>{book.isbn}</td>

                                            <td>

                                                <strong>
                                                    {formatNumber(
                                                        book.sold_quantity
                                                    )}
                                                </strong>

                                            </td>

                                            <td className="revenue-money">

                                                {formatMoney(book.revenue)}

                                            </td>

                                        </tr>

                                    ))}

                                    {topBooks.length === 0 && (

                                        <tr>
                                            <td colSpan={5}>
                                                Chưa có sách được bán.
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>

                    {/* BẢNG DOANH THU THEO THỂ LOẠI */}

                    <section className="inventory-panel">

                        <h2>Chi tiết doanh thu theo thể loại</h2>

                        <div className="catalog-table-wrapper">

                            <table className="catalog-table">

                                <thead>

                                    <tr>
                                        <th>Thể loại</th>
                                        <th>Số lượng đã bán</th>
                                        <th>Doanh thu</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {categories.map(item => (

                                        <tr key={item.category_id}>

                                            <td>
                                                {item.category_name}
                                            </td>

                                            <td>
                                                {formatNumber(
                                                    item.sold_quantity
                                                )}
                                            </td>

                                            <td className="revenue-money">
                                                {formatMoney(item.revenue)}
                                            </td>

                                        </tr>

                                    ))}

                                    {categories.length === 0 && (

                                        <tr>
                                            <td colSpan={3}>
                                                Chưa có dữ liệu.
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>

                    {/* CHI TIẾT THANH TOÁN */}

                    <section className="inventory-panel">

                        <h2>Chi tiết phương thức thanh toán</h2>

                        <div className="catalog-table-wrapper">

                            <table className="catalog-table">

                                <thead>

                                    <tr>
                                        <th>Phương thức</th>
                                        <th>Số đơn hàng</th>
                                        <th>Doanh thu</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {payments.map(item => (

                                        <tr key={item.method}>

                                            <td>{item.method_name}</td>

                                            <td>
                                                {formatNumber(
                                                    item.order_count
                                                )}
                                            </td>

                                            <td className="revenue-money">
                                                {formatMoney(item.revenue)}
                                            </td>

                                        </tr>

                                    ))}

                                    {payments.length === 0 && (

                                        <tr>
                                            <td colSpan={3}>
                                                Chưa có dữ liệu.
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

export default AdminRevenue;
