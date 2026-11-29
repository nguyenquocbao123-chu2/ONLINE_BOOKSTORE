
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api, {
    clearSession,
    saveTokens
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(() => {

        try {

            const token = localStorage.getItem(
                "access_token"
            );

            const savedUser = localStorage.getItem(
                "user"
            );

            return token && savedUser
                ? JSON.parse(savedUser)
                : null;

        } catch {

            return null;
        }
    });

    const [loading, setLoading] = useState(false);

    // =========================
    // 1. ĐỒNG BỘ ĐĂNG XUẤT
    // =========================

    useEffect(() => {

        const handleLogout = () => {

            setUser(null);
        };

        const handleStorage = event => {

            if (
                event.key === "user" ||
                event.key === null
            ) {

                try {

                    const savedUser =
                        localStorage.getItem("user");

                    const token =
                        localStorage.getItem("access_token");

                    setUser(
                        savedUser && token
                            ? JSON.parse(savedUser)
                            : null
                    );

                } catch {

                    setUser(null);
                }
            }
        };

        window.addEventListener(
            "auth:logout",
            handleLogout
        );

        window.addEventListener(
            "storage",
            handleStorage
        );

        return () => {

            window.removeEventListener(
                "auth:logout",
                handleLogout
            );

            window.removeEventListener(
                "storage",
                handleStorage
            );
        };

    }, []);

    // =========================
    // 2. ĐĂNG NHẬP
    // =========================

    const login = async (username, password) => {

        setLoading(true);

        try {

            clearSession();

            const response = await api.post(
                "auth/login/",
                {
                    username,
                    password
                }
            );

            saveTokens(
                response.data.access,
                response.data.refresh
            );

            const profileResponse =
                await api.get("auth/me/");

            const userData = profileResponse.data;

            localStorage.setItem(
                "user",
                JSON.stringify(userData)
            );

            setUser(userData);

            return {
                success: true
            };

        } catch (error) {

            clearSession();

            return {

                success: false,

                message:
                    error.response?.status === 429

                        ? "Bạn đăng nhập quá nhiều lần. Vui lòng thử lại sau."

                        : error.response?.data?.detail ||
                          "Không thể đăng nhập. Vui lòng kiểm tra thông tin và kết nối."
            };

        } finally {

            setLoading(false);
        }
    };

    // =========================
    // 3. ĐĂNG KÝ
    // =========================

    const register = async formData => {

        setLoading(true);

        try {

            await api.post(
                "auth/register/",
                formData
            );

            return {

                success: true,

                message:
                    "Đăng ký tài khoản thành công."
            };

        } catch (error) {

            return {

                success: false,

                message:
                    error.response?.data ||
                    "Đăng ký thất bại."
            };

        } finally {

            setLoading(false);
        }
    };

    // =========================
    // 4. ĐĂNG XUẤT
    // =========================

    const logout = () => {

        clearSession();

        setUser(null);
    };

    return (

        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout
            }}
        >

            {children}

        </AuthContext.Provider>
    );
}

export function useAuth() {

    return useContext(AuthContext);
}
