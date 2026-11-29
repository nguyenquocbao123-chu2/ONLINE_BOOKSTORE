
import {
    Menu,
    UserRound,
    ChevronRight
} from "lucide-react";

import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const pageTitles = {
    "/admin/dashboard": "Tổng quan",
    "/admin/books": "Quản lý sách",
    "/admin/authors": "Quản lý tác giả",
    "/admin/categories": "Quản lý thể loại",
    "/admin/orders": "Quản lý đơn hàng",
    "/admin/inventory": "Thống kê tồn kho",
    "/admin/revenue": "Báo cáo doanh thu"
};

function AdminHeader({ onToggle, open }) {

    const { user } = useAuth();
    const location = useLocation();

    const title =
        pageTitles[location.pathname] ||
        "Quản trị hệ thống";

    const roleLabel =
        user?.is_superuser || user?.role === "ADMIN"
            ? "Quản trị viên"
            : "Nhân viên";

    return (
        <header className="admin-topbar">

            <div className="admin-topbar-left">

                <button
                    className="admin-toggle-button"
                    onClick={onToggle}
                    aria-label="Bật tắt Sidebar"
                    aria-expanded={open}
                    aria-controls="admin-sidebar"
                >
                    <Menu size={24} />
                </button>

                <div className="admin-breadcrumb">

                    <span>Quản trị</span>

                    <ChevronRight size={16} />

                    <strong>{title}</strong>

                </div>

            </div>

            <div className="admin-profile">

                <div className="admin-avatar">
                    <UserRound size={23} />
                </div>

                <div className="admin-profile-info">

                    <strong>{user?.username}</strong>

                    <small>{roleLabel}</small>

                </div>

            </div>

        </header>
    );
}

export default AdminHeader;
