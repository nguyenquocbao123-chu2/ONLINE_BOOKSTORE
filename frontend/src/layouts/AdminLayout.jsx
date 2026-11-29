
import { useEffect, useState } from "react";

import {
    Outlet,
    useLocation
} from "react-router-dom";

import AdminSidebar from "../components/AdminSidebar";
import AdminHeader from "../components/AdminHeader";

function AdminLayout() {

    const [sidebarOpen, setSidebarOpen] =
        useState(false);

    const location = useLocation();

    useEffect(() => {

        setSidebarOpen(false);

        window.scrollTo(0, 0);

    }, [location.pathname]);

    useEffect(() => {

        const handleKeyDown = event => {

            if (event.key === "Escape") {
                setSidebarOpen(false);
            }
        };

        window.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {

            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };

    }, []);

    return (
        <div className="admin-shell">

            {sidebarOpen && (
                <button
                    className="admin-overlay"
                    aria-label="Đóng Sidebar"
                    onClick={() =>
                        setSidebarOpen(false)
                    }
                />
            )}

            <AdminSidebar
                open={sidebarOpen}
                onClose={() =>
                    setSidebarOpen(false)
                }
            />

            <div className="admin-main">

                <AdminHeader
                    open={sidebarOpen}
                    onToggle={() =>
                        setSidebarOpen(old => !old)
                    }
                />

                <main className="admin-content">
                    <Outlet />
                </main>

                <footer className="admin-footer">
                    © 2026 BOOKSTORE — Hệ thống quản lý nhà sách trực tuyến
                </footer>

            </div>

        </div>
    );
}

export default AdminLayout;
