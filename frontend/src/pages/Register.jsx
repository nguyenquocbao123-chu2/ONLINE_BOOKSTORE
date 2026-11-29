import toast from "react-hot-toast";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
    const { register, loading } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        first_name: "",
        last_name: "",
        phone: "",
        address: "",
    });

    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const result = await register(formData);

        if (result.success) {
            toast.success("Đăng ký thành công! Hãy đăng nhập.");
            navigate("/login");
        } else {
            setError(
                typeof result.message === "string"
                    ? result.message
                    : JSON.stringify(result.message)
            );
        }
    };

    return (
        <div className="auth-container">
            <form className="auth-card" onSubmit={handleSubmit}>
                <h2>Tạo tài khoản</h2>

                <p>Đăng ký thành viên BOOKSTORE</p>

                {error && <div className="auth-error">{error}</div>}

                <label>Tên đăng nhập</label>
                <input
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                />

                <label>Email</label>
                <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                <label>Mật khẩu</label>
                <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    minLength="8"
                    required
                />

                <label>Họ</label>
                <input
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                />

                <label>Tên</label>
                <input
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                />

                <label>Số điện thoại</label>
                <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                />

                <label>Địa chỉ</label>
                <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Đang đăng ký..." : "Đăng ký"}
                </button>

                <p>
                    Đã có tài khoản?{" "}
                    <Link to="/login">Đăng nhập</Link>
                </p>
            </form>
        </div>
    );
}

export default Register;