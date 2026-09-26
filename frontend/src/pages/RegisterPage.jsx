import {
  useState,
} from "react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  Building2,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {

  const {
    register,
    isAuthenticated,
  } = useAuth();

  const navigate =
    useNavigate();

  const [form, setForm] =
    useState({
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    });

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  if (isAuthenticated) {

    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  const handleChange =
    (event) => {

      setForm({
        ...form,
        [event.target.name]:
          event.target.value,
      });
    };

  const handleSubmit =
    async (event) => {

      event.preventDefault();

      setError("");

      if (
        form.password
        !== form.confirmPassword
      ) {

        setError(
          "Mật khẩu xác nhận không khớp"
        );

        return;
      }

      setLoading(true);

      try {

        await register({
          fullName:
            form.fullName,

          email:
            form.email,

          phone:
            form.phone,

          password:
            form.password,
        });

        navigate(
          "/login",
          {
            replace: true,
            state: {
              registered: true,
            },
          }
        );

      } catch (error) {

        setError(
          error.response?.data?.message ||
          "Không thể đăng ký tài khoản"
        );

      } finally {

        setLoading(false);
      }
    };

  return (

    <section className="auth-page">

      <div className="auth-card auth-card-wide">

        <div className="auth-brand">

          <div className="brand-icon large">
            <Building2 size={28} />
          </div>

          <h1>Tạo tài khoản</h1>

          <p>
            Bắt đầu tìm bất động sản phù hợp
          </p>

        </div>

        {error && (

          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >

          <label>
            Họ và tên
          </label>

          <div className="form-input">

            <User size={19} />

            <input
              name="fullName"
              placeholder="Nguyễn Văn A"
              value={form.fullName}
              onChange={handleChange}
              required
            />

          </div>

          <label>Email</label>

          <div className="form-input">

            <Mail size={19} />

            <input
              name="email"
              type="email"
              placeholder="example@gmail.com"
              value={form.email}
              onChange={handleChange}
              required
            />

          </div>

          <label>
            Số điện thoại
          </label>

          <div className="form-input">

            <Phone size={19} />

            <input
              name="phone"
              placeholder="0901234567"
              value={form.phone}
              onChange={handleChange}
            />

          </div>

          <label>
            Mật khẩu
          </label>

          <div className="form-input">

            <Lock size={19} />

            <input
              name="password"
              type="password"
              placeholder="Tối thiểu 8 ký tự"
              value={form.password}
              onChange={handleChange}
              required
            />

          </div>

          <label>
            Xác nhận mật khẩu
          </label>

          <div className="form-input">

            <Lock size={19} />

            <input
              name="confirmPassword"
              type="password"
              placeholder="Nhập lại mật khẩu"
              value={
                form.confirmPassword
              }
              onChange={handleChange}
              required
            />

          </div>

          <button
            disabled={loading}
            className="button button-primary auth-submit"
          >

            {loading
              ? "Đang đăng ký..."
              : "Đăng ký"
            }

          </button>

        </form>

        <div className="auth-footer">

          Đã có tài khoản?

          <Link to="/login">
            Đăng nhập
          </Link>

        </div>

      </div>

    </section>
  );
}