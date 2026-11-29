
import { NavLink } from "react-router-dom";

function AdminMenu() {

    const menus = [

        {
            path: "/admin/dashboard",
            name: "🏠 Tổng quan"
        },

        {
            path: "/admin/books",
            name: "📚 Quản lý sách"
        },

        {
            path: "/admin/authors",
            name: "✍️ Quản lý tác giả"
        },

        {
            path: "/admin/categories",
            name: "📂 Quản lý thể loại"
        },

        {
            path: "/admin/orders",
            name: "📦 Quản lý đơn hàng"
        },

        {
            path: "/admin/inventory",
            name: "📊 Thống kê tồn kho"
        },

        {
            path: "/admin/revenue",
            name: "💰 Báo cáo doanh thu"
        }
    ];

    return (

        <nav className="admin-menu">

            {menus.map(menu => (

                <NavLink
                    key={menu.path}
                    to={menu.path}
                    className={({ isActive }) =>
                        isActive
                            ? "admin-menu-link active"
                            : "admin-menu-link"
                    }
                >

                    {menu.name}

                </NavLink>

            ))}

        </nav>
    );
}

export default AdminMenu;
