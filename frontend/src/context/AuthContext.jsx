import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [loading, setLoading] = useState(false);

    // Đăng nhập
    const login = async (username, password) => {
        setLoading(true);

        try {
            const response = await api.post("auth/login/", {
                username,
                password,
            });

            localStorage.setItem(
                "access_token",
                response.data.access
            );

            localStorage.setItem(
                "refresh_token",
                response.data.refresh
            );

            // Lưu thông tin cơ bản của tài khoản
            const profileResponse = await api.get("auth/me/");
            const userData = profileResponse.data;

            localStorage.setItem(
                "user",
                JSON.stringify(userData)
            );

            setUser(userData);

            return { success: true };
        } catch (error) {
            return {
                success: false,
                message:
                    error.response?.data?.detail ||
                    "Tên đăng nhập hoặc mật khẩu không chính xác.",
            };
        } finally {
            setLoading(false);
        }
    };

    // Đăng ký
    const register = async (formData) => {
        setLoading(true);

        try {
            await api.post("auth/register/", formData);

            return {
                success: true,
                message: "Đăng ký tài khoản thành công.",
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data || "Đăng ký thất bại.",
            };
        } finally {
            setLoading(false);
        }
    };

    // Đăng xuất
    const logout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}