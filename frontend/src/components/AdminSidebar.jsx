
import { NavLink, Link, useNavigate } from "react-router-dom";

import {
    BookOpen,
    LayoutDashboard,
    Users,
    Layers,
    Package,
    Warehouse,
    ChartNoAxesCombined,
    Store,
    LogOut,
    X
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const menuGroups = [
    {
        title: "TỔNG QUAN",
        items: [
            {
                path: "/admin/dashboard",
                name: "Dashboard",
                icon: LayoutDashboard
            }
        ]
    },
    {
        title: "QUẢN LÝ CỬA HÀNG",
        items: [
            {
                path: "/admin/books",
                name: "Quản lý sách",
                icon: BookOpen
            },
            {
                path: "/admin/authors",
                name: "Quản lý tác giả",
                icon: Users
            },
            {
                path: "/admin/categories",
                name: "Quản lý thể loại",
                icon: Layers
            },
            {
                path: "/admin/orders",
                name: "Quản lý đơn hàng",
                icon: Package
            }
        ]
    },
    {
        title: "BÁO CÁO THỐNG KÊ",
        items: [
            {
                path: "/admin/inventory",
                name: "Thống kê tồn kho",
                icon: Warehouse
            },
            {
                path: "/admin/revenue",
                name: "Báo cáo doanh thu",
                icon: ChartNoAxesCombined
            }
        ]
    }
];

function AdminSidebar({ open, onClose }) {

    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {

        if (!window.confirm(
            "Bạn có chắc muốn đăng xuất?"
        )) return;

        logout();

        navigate("/login", { replace: true });
    };

    return (
        <aside
            id="admin-sidebar"
            className={`admin-sidebar ${
                open ? "is-open" : ""
            }`}
        >

            <div className="admin-sidebar-brand">

                <div className="admin-brand-icon">
                    <BookOpen size={26} />
                </div>

                <div>
                    <strong>BOOKSTORE</strong>
                    <small>ADMIN PANEL</small>
                </div>

                <button
                    className="admin-sidebar-close"
                    aria-label="Đóng menu"
                    onClick={onClose}
                >
                    <X size={22} />
                </button>

            </div>

            <nav
                className="admin-sidebar-nav"
                aria-label="Điều hướng quản trị"
            >

                {menuGroups.map(group => (

                    <div
                        className="admin-sidebar-group"
                        key={group.title}
                    >

                        <p className="admin-group-title">
                            {group.title}
                        </p>

                        {group.items.map(item => {

                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end
                                    onClick={onClose}
                                    className={({ isActive }) =>
                                        `admin-sidebar-link ${
                                            isActive ? "active" : ""
                                        }`
                                    }
                                >

                                    <Icon size={20} />

                                    <span>{item.name}</span>

                                </NavLink>
                            );

                        })}

                    </div>

                ))}

            </nav>

            <div className="admin-sidebar-bottom">

                <Link
                    to="/"
                    className="admin-sidebar-link"
                >
                    <Store size={20} />
                    <span>Về cửa hàng</span>
                </Link>

                <button
                    className="admin-sidebar-link admin-logout"
                    onClick={handleLogout}
                >
                    <LogOut size={20} />
                    <span>Đăng xuất</span>
                </button>

                <p className="admin-sidebar-version">
                    BOOKSTORE • HTTT03
                </p>

            </div>

        </aside>
    );
}

export default AdminSidebar;
