
import { useState } from "react";

import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import { getRoleHome } from "../utils/roleNavigation";

import GoogleSignInButton from "../components/auth/GoogleSignInButton";

import logo from "../assets/logo.png";

// =====================================================
// DUONG DAN QUAY LAI SAU DANG NHAP
// =====================================================

function safeReturnPath(from) {
  let path = "";

  if (typeof from === "string") {
    path = from;
  } else if (
    from &&
    typeof from.pathname === "string"
  ) {
    path = `${from.pathname}${from.search || ""}${from.hash || ""}`;
  }

  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("\\") ||
    /[\r\n]/.test(path)
  ) {
    return null;
  }

  const pathname = path.split(/[?#]/)[0];

  if (
    /^\/(login|register|admin|agent)(\/|$)/i.test(pathname)
  ) {
    return null;
  }

  return path;
}

function destinationFor(role, from) {
  if (role === "USER") {
    return (
      safeReturnPath(from) ||
      getRoleHome(role)
    );
  }

  return getRoleHome(role);
}

// =====================================================
// LOGIN / REGISTER PAGE
// =====================================================

export default function LoginPage({
  initialMode = "login",
}) {
  const {
    login,
    register,
    user,
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const from = location.state?.from;

  // ===================================================
  // CHUYEN DOI DANG NHAP / DANG KY
  // ===================================================

  const [mode, setMode] = useState(
    initialMode === "register"
      ? "register"
      : "login"
  );

  // ===================================================
  // LOGIN FORM
  // ===================================================

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  // ===================================================
  // REGISTER FORM
  // ===================================================

  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [
    showLoginPassword,
    setShowLoginPassword,
  ] = useState(false);

  const [
    showRegisterPassword,
    setShowRegisterPassword,
  ] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [success, setSuccess] = useState(
    location.state?.registered
      ? "Đăng ký thành công! Hãy đăng nhập để tiếp tục."
      : ""
  );

  // ===================================================
  // DOI GIAO DIEN
  // ===================================================

  const switchMode = (nextMode) => {
    if (submitting || nextMode === mode) {
      return;
    }

    setError("");
    setSuccess("");
    setMode(nextMode);
  };

  // ===================================================
  // INPUT LOGIN
  // ===================================================

  const changeLogin = (event) => {
    const { name, value } = event.target;

    setLoginForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  // ===================================================
  // INPUT REGISTER
  // ===================================================

  const changeRegister = (event) => {
    const { name, value } = event.target;

    setRegisterForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  // ===================================================
  // HANDLE LOGIN
  // ===================================================

  const handleLogin = async (event) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const result = await login(
        loginForm.email.trim(),
        loginForm.password
      );

      const loggedInUser =
        result?.user ||
        result?.data?.user ||
        result;

      if (!loggedInUser?.role) {
        throw new Error(
          "Không xác định được quyền tài khoản."
        );
      }

      navigate(
        destinationFor(
          loggedInUser.role,
          from
        ),
        {
          replace: true,
        }
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Email hoặc mật khẩu không chính xác."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ===================================================
  // HANDLE REGISTER
  // ===================================================

  const handleRegister = async (event) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setError("");

    if (
      registerForm.password.length < 8 ||
      registerForm.password.length > 72
    ) {
      setError(
        "Mật khẩu phải có từ 8 đến 72 ký tự."
      );
      return;
    }

    if (
      registerForm.password !==
      registerForm.confirmPassword
    ) {
      setError(
        "Mật khẩu xác nhận không khớp."
      );
      return;
    }

    setSubmitting(true);

    try {
      await register({
        fullName: registerForm.fullName.trim(),
        email: registerForm.email.trim(),
        phone: registerForm.phone.trim() || null,
        password: registerForm.password,
      });

      // Dang ky thanh cong -> quay ve Login
      setLoginForm({
        email: registerForm.email.trim(),
        password: "",
      });

      setRegisterForm({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
      });

      setShowRegisterPassword(false);
      setMode("login");

      setSuccess(
        "Tạo tài khoản thành công! Đăng nhập để tiếp tục."
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Không thể đăng ký tài khoản. Vui lòng thử lại."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ===================================================
  // AUTH LOADING
  // ===================================================

  if (authLoading) {
    return (
      <>
        <style>{STYLES}</style>

        <div className="vt-auth-loading">
          <img
            src={logo}
            alt="Vạn Tín Land"
          />

          <span className="vt-auth-spinner" />

          <p>
            Đang kiểm tra tài khoản...
          </p>
        </div>
      </>
    );
  }

  // ===================================================
  // DA DANG NHAP
  // ===================================================

  if (
    isAuthenticated &&
    user?.role
  ) {
    return (
      <Navigate
        to={destinationFor(
          user.role,
          from
        )}
        replace
      />
    );
  }

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <>
      <style>{STYLES}</style>

      <main className="vt-auth-screen">
        <div
          className={`vt-auth-box ${
            mode === "register"
              ? "is-register"
              : "is-login"
          }`}
        >

          {/* =========================================
              LOGO PANEL

              LOGIN:
              Logo nam ben trai.

              REGISTER:
              Logo truot sang ben phai.
          ========================================= */}

          <aside className="vt-auth-brand-panel">

            <div className="vt-auth-brand-decoration vt-ring-one" />
            <div className="vt-auth-brand-decoration vt-ring-two" />

            <Link
              to="/"
              className="vt-auth-logo"
              aria-label="Về trang chủ"
            >
              <img
                src={logo}
                alt="Logo Vạn Tín Land"
              />
            </Link>

            <div className="vt-auth-brand-copy">
              <span className="vt-auth-brand-caption">
                VẠN TÍN LAND · REAL ESTATE
              </span>

              <h2>
                {mode === "login"
                  ? "Chào mừng bạn đến với Vạn Tín Land"
                  : "Cùng Vạn Tín Land bắt đầu hành trình mới"}
              </h2>

              <p>
                {mode === "login"
                  ? "Tìm kiếm tổ ấm, lưu bất động sản yêu thích và kết nối với chuyên viên tư vấn."
                  : "Đã có tài khoản? Đăng nhập để khám phá những cơ hội bất động sản dành cho bạn."}
              </p>
            </div>

            <button
              type="button"
              className="vt-auth-swap-btn"
              disabled={submitting}
              onClick={() =>
                switchMode(
                  mode === "login"
                    ? "register"
                    : "login"
                )
              }
            >
              {mode === "login"
                ? "Tạo tài khoản"
                : "Đăng nhập"}

              <ArrowRight size={17} />
            </button>

            <div className="vt-auth-brand-footer">
              <ShieldCheck size={16} />

              Kết nối bất động sản tin cậy
            </div>
          </aside>

          {/* =========================================
              FORM PANEL

              LOGIN:
              Form nam ben phai.

              REGISTER:
              Form truot sang ben trai.
          ========================================= */}

          <section className="vt-auth-form-panel">

            {/* TOP BAR */}

            <div className="vt-auth-top">
              <Link
                to="/"
                className="vt-auth-home"
              >
                <ArrowLeft size={15} />
                Trang chủ
              </Link>

              <span>
                <span className="vt-auth-top-dot" />
                TÀI KHOẢN KHÁCH HÀNG
              </span>
            </div>

            {/* FORM CONTENT */}

            <div
              className="vt-auth-form-inner"
              key={mode}
            >

              {mode === "login" ? (
                <>

                  {/* ==============================
                      DANG NHAP
                  ============================== */}

                  <div className="vt-auth-heading">
                    <span className="vt-auth-eyebrow">
                      ĐĂNG NHẬP TÀI KHOẢN
                    </span>

                    <h1>
                      Chào mừng <em>trở lại.</em>
                    </h1>

                    <p>
                      Nhập thông tin để tiếp tục
                      sử dụng dịch vụ.
                    </p>
                  </div>

                  {/* THONG BAO CAN DANG NHAP */}

                  {from && (
                    <div className="vt-auth-notice">
                      <LockKeyhole size={16} />

                      <span>
                        {location.state?.message ||
                          "Vui lòng đăng nhập để tiếp tục chức năng bạn vừa chọn."}
                      </span>
                    </div>
                  )}

                  {/* DANG KY THANH CONG */}

                  {success && (
                    <div
                      className="vt-auth-success"
                      role="status"
                    >
                      <CheckCircle2 size={17} />
                      {success}
                    </div>
                  )}

                  {/* LOGIN ERROR */}

                  {error && (
                    <div
                      className="vt-auth-error"
                      role="alert"
                    >
                      {error}
                    </div>
                  )}

                  {/* LOGIN FORM */}

                  <form
                    onSubmit={handleLogin}
                    className="vt-auth-form"
                  >

                    <label htmlFor="vt-email-login">
                      Email
                    </label>

                    <div className="vt-auth-input">
                      <Mail size={18} />

                      <input
                        id="vt-email-login"
                        type="email"
                        name="email"
                        placeholder="example@gmail.com"
                        autoComplete="email"
                        value={loginForm.email}
                        onChange={changeLogin}
                        required
                        disabled={submitting}
                      />
                    </div>

                    <label htmlFor="vt-password-login">
                      Mật khẩu
                    </label>

                    <div className="vt-auth-input">
                      <KeyRound size={18} />

                      <input
                        id="vt-password-login"
                        name="password"
                        type={
                          showLoginPassword
                            ? "text"
                            : "password"
                        }
                        placeholder="Nhập mật khẩu"
                        autoComplete="current-password"
                        value={loginForm.password}
                        onChange={changeLogin}
                        required
                        disabled={submitting}
                      />

                      <button
                        type="button"
                        className="vt-auth-eye"
                        disabled={submitting}
                        aria-label={
                          showLoginPassword
                            ? "Ẩn mật khẩu"
                            : "Hiện mật khẩu"
                        }
                        onClick={() =>
                          setShowLoginPassword(
                            (value) => !value
                          )
                        }
                      >
                        {showLoginPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>

                    <button
                      type="submit"
                      className="vt-auth-submit"
                      disabled={submitting}
                    >
                      {submitting
                        ? "Đang đăng nhập..."
                        : "Đăng nhập"}

                      {!submitting && (
                        <ArrowRight size={18} />
                      )}
                    </button>

                  </form>

                  {/* GOOGLE LOGIN */}

                  <div className="vt-auth-divider">
                    <span />
                    hoặc tiếp tục với
                    <span />
                  </div>

                  <div className="vt-auth-google">
                    <GoogleSignInButton />
                  </div>

                  {/* CHUYEN SANG REGISTER */}

                  <div className="vt-auth-bottom">
                    Chưa có tài khoản?{" "}

                    <button
                      type="button"
                      onClick={() =>
                        switchMode("register")
                      }
                    >
                      Đăng ký ngay
                    </button>
                  </div>

                </>
              ) : (
                <>

                  {/* ==============================
                      DANG KY
                  ============================== */}

                  <div className="vt-auth-heading vt-register-heading">
                    <span className="vt-auth-eyebrow">
                      ĐĂNG KÝ THÀNH VIÊN
                    </span>

                    <h1>
                      Tạo <em>tài khoản.</em>
                    </h1>

                    <p>
                      Thêm một bước để kết nối
                      với Vạn Tín Land.
                    </p>
                  </div>

                  {/* REGISTER ERROR */}

                  {error && (
                    <div
                      className="vt-auth-error"
                      role="alert"
                    >
                      {error}
                    </div>
                  )}

                  {/* REGISTER FORM */}

                  <form
                    onSubmit={handleRegister}
                    className="vt-auth-form vt-register-form"
                  >

                    {/* HO VA TEN */}

                    <label htmlFor="vt-fullname">
                      Họ và tên
                    </label>

                    <div className="vt-auth-input">
                      <UserRound size={17} />

                      <input
                        id="vt-fullname"
                        name="fullName"
                        type="text"
                        placeholder="Nhập họ và tên"
                        autoComplete="name"
                        maxLength={150}
                        value={registerForm.fullName}
                        onChange={changeRegister}
                        disabled={submitting}
                        required
                      />
                    </div>

                    {/* EMAIL */}

                    <label htmlFor="vt-email-register">
                      Email
                    </label>

                    <div className="vt-auth-input">
                      <Mail size={17} />

                      <input
                        id="vt-email-register"
                        name="email"
                        type="email"
                        placeholder="example@gmail.com"
                        autoComplete="email"
                        maxLength={150}
                        value={registerForm.email}
                        onChange={changeRegister}
                        disabled={submitting}
                        required
                      />
                    </div>

                    {/* DIEN THOAI */}

                    <label htmlFor="vt-phone">
                      Số điện thoại{" "}
                      <small>
                        (không bắt buộc)
                      </small>
                    </label>

                    <div className="vt-auth-input">
                      <Phone size={17} />

                      <input
                        id="vt-phone"
                        name="phone"
                        type="tel"
                        placeholder="09xxxxxxxx"
                        autoComplete="tel"
                        maxLength={20}
                        value={registerForm.phone}
                        onChange={changeRegister}
                        disabled={submitting}
                      />
                    </div>

                    {/* MAT KHAU */}

                    <label htmlFor="vt-password-register">
                      Mật khẩu
                    </label>

                    <div className="vt-auth-input">
                      <KeyRound size={17} />

                      <input
                        id="vt-password-register"
                        name="password"
                        type={
                          showRegisterPassword
                            ? "text"
                            : "password"
                        }
                        placeholder="Từ 8 đến 72 ký tự"
                        autoComplete="new-password"
                        minLength={8}
                        maxLength={72}
                        value={registerForm.password}
                        onChange={changeRegister}
                        disabled={submitting}
                        required
                      />

                      <button
                        type="button"
                        className="vt-auth-eye"
                        disabled={submitting}
                        aria-label={
                          showRegisterPassword
                            ? "Ẩn mật khẩu"
                            : "Hiện mật khẩu"
                        }
                        onClick={() =>
                          setShowRegisterPassword(
                            (value) => !value
                          )
                        }
                      >
                        {showRegisterPassword ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>

                    {/* XAC NHAN MAT KHAU */}

                    <label htmlFor="vt-confirm-register">
                      Xác nhận mật khẩu
                    </label>

                    <div className="vt-auth-input">
                      <LockKeyhole size={17} />

                      <input
                        id="vt-confirm-register"
                        name="confirmPassword"
                        type={
                          showRegisterPassword
                            ? "text"
                            : "password"
                        }
                        placeholder="Nhập lại mật khẩu"
                        autoComplete="new-password"
                        minLength={8}
                        maxLength={72}
                        value={registerForm.confirmPassword}
                        onChange={changeRegister}
                        disabled={submitting}
                        required
                      />
                    </div>

                    {/* REGISTER BUTTON */}

                    <button
                      className="vt-auth-submit"
                      type="submit"
                      disabled={submitting}
                    >
                      {submitting
                        ? "Đang tạo tài khoản..."
                        : "Tạo tài khoản"}

                      {!submitting && (
                        <ArrowRight size={18} />
                      )}
                    </button>

                  </form>

                  {/* BACK TO LOGIN */}

                  <div className="vt-auth-bottom">
                    Đã có tài khoản?{" "}

                    <button
                      type="button"
                      onClick={() =>
                        switchMode("login")
                      }
                    >
                      Đăng nhập
                    </button>
                  </div>

                </>
              )}

            </div>

            <div className="vt-auth-copyright">
              © 2026 Vạn Tín Land · Real Estate
            </div>

          </section>
        </div>
      </main>
    </>
  );
}

// =====================================================
// CSS
// =====================================================

const STYLES = `

.vt-auth-screen {
  --vt-red: #c71832;
  --vt-red-dark: #a51029;
  --vt-ink: #26242a;

  min-height: 100vh;
  width: 100%;
  padding: 26px 16px;

  display: flex;
  align-items: center;
  justify-content: center;

  background:
    radial-gradient(
      circle at 15% 18%,
      #ffe9ec 0,
      transparent 32%
    ),
    #fff;

  color: var(--vt-ink);

  font-family:
    Inter,
    system-ui,
    -apple-system,
    "Segoe UI",
    sans-serif;
}

.vt-auth-screen * {
  box-sizing: border-box;
}

/* =====================================================
   KHUNG CHINH
===================================================== */

.vt-auth-box {
  position: relative;

  width: min(920px, 100%);
  height: 575px;

  overflow: hidden;

  border-radius: 23px;
  border: 1px solid #f0e5e7;

  background: #fff;

  box-shadow:
    0 24px 70px rgba(86,24,34,.11);

  transition:
    height 1s cubic-bezier(.7,0,.2,1);
}

.vt-auth-box.is-register {
  height: 650px;
}

/* =====================================================
   HAI PANEL TRUOT DOI CHO
   THOI GIAN 1 GIAY
===================================================== */

.vt-auth-brand-panel,
.vt-auth-form-panel {
  position: absolute;

  top: 0;
  width: 50%;
  height: 100%;

  transition:
    transform 1s cubic-bezier(.77,0,.18,1);
}

/* PANEL LOGO */

.vt-auth-brand-panel {
  left: 0;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  text-align: center;

  padding: 35px 41px;

  overflow: hidden;
  isolation: isolate;

  color: #fff;

  background:
    linear-gradient(
      145deg,
      #d8223d,
      #b7132f 65%,
      #941126
    );
}

/* PANEL FORM */

.vt-auth-form-panel {
  right: 0;

  display: flex;
  flex-direction: column;
  align-items: center;

  padding: 28px 37px 17px;

  background: #fff;

  overflow-y: auto;

  scrollbar-width: thin;
}

/* LOGIN -> REGISTER */

.vt-auth-box.is-register
.vt-auth-brand-panel {
  transform: translateX(100%);
}

.vt-auth-box.is-register
.vt-auth-form-panel {
  transform: translateX(-100%);
}

/* =====================================================
   BRAND DECORATION
===================================================== */

.vt-auth-brand-decoration {
  position: absolute;

  border:
    1px solid rgba(255,255,255,.16);

  border-radius: 50%;

  pointer-events: none;

  z-index: -1;
}

.vt-ring-one {
  width: 385px;
  height: 385px;

  right: -220px;
  top: -170px;
}

.vt-ring-two {
  width: 340px;
  height: 340px;

  left: -225px;
  bottom: -200px;
}

/* =====================================================
   LOGO
===================================================== */

.vt-auth-logo {
  display: grid;
  place-items: center;

  width: 116px;
  height: 116px;

  flex-shrink: 0;

  padding: 12px;

  border:
    1px solid rgba(255,255,255,.75);

  border-radius: 23px;

  background: #fff;

  box-shadow:
    0 15px 40px rgba(70,0,14,.19);

  text-decoration: none;

  transition:
    transform .25s ease;
}

.vt-auth-logo:hover {
  transform: translateY(-3px);
}

.vt-auth-logo img {
  width: 100%;
  height: 100%;

  object-fit: contain;
}

/* =====================================================
   BRAND CONTENT
===================================================== */

.vt-auth-brand-copy {
  max-width: 335px;
  margin-top: 24px;
}

.vt-auth-brand-caption {
  font-size: 10px;
  letter-spacing: .17em;

  font-weight: 800;
  color: #ffe2e7;
}

.vt-auth-brand-copy h2 {
  margin: 13px 0 11px;

  color: #fff;

  font-size: 25px;
  font-weight: 800;
  line-height: 1.35;

  letter-spacing: -.025em;
}

.vt-auth-brand-copy p {
  margin: 0;

  color: #ffe4e9;

  font-size: 12px;
  line-height: 1.8;
}

/* =====================================================
   BUTTON CHUYEN DOI
===================================================== */

.vt-auth-swap-btn {
  display: flex;
  align-items: center;
  justify-content: center;

  gap: 10px;

  min-width: 158px;
  min-height: 43px;

  margin-top: 24px;
  padding: 0 20px;

  border:
    1px solid rgba(255,255,255,.85);

  border-radius: 10px;

  background: rgba(255,255,255,.08);
  color: #fff;

  font: inherit;
  font-size: 12px;
  font-weight: 800;

  cursor: pointer;

  transition:
    background .2s ease,
    transform .2s ease;
}

.vt-auth-swap-btn:hover:not(:disabled) {
  background: #fff;
  color: #b7132f;

  transform: translateY(-2px);
}

.vt-auth-swap-btn:disabled {
  cursor: wait;
  opacity: .6;
}

.vt-auth-brand-footer {
  position: absolute;
  bottom: 24px;

  display: flex;
  align-items: center;
  gap: 7px;

  color: #ffe2e6;
  font-size: 10px;
}

/* =====================================================
   FORM TOP
===================================================== */

.vt-auth-top {
  width: 100%;

  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 8px;

  flex-shrink: 0;
}

.vt-auth-home {
  display: flex;
  align-items: center;
  gap: 5px;

  color: #8e7980;
  text-decoration: none;

  font-size: 11px;
  font-weight: 650;
}

.vt-auth-home:hover {
  color: var(--vt-red);
}

.vt-auth-top > span {
  display: flex;
  align-items: center;
  gap: 6px;

  color: #b18d97;

  font-size: 9px;
  font-weight: 750;

  white-space: nowrap;
}

.vt-auth-top-dot {
  width: 6px;
  height: 6px;

  border-radius: 50%;

  background: var(--vt-red);
}

/* =====================================================
   FORM CONTENT
===================================================== */

.vt-auth-form-inner {
  width: 100%;
  max-width: 362px;

  margin: auto;
  padding: 22px 0;

  animation:
    vtAuthFade .4s ease both;
}

@keyframes vtAuthFade {
  from {
    opacity: .3;
    transform: translateY(9px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* =====================================================
   TITLE
===================================================== */

.vt-auth-heading {
  margin-bottom: 19px;
}

.vt-auth-eyebrow {
  display: block;

  margin-bottom: 9px;

  color: var(--vt-red);

  font-size: 10px;
  font-weight: 850;
  letter-spacing: .09em;
}

.vt-auth-heading h1 {
  margin: 0;

  color: #27232a;

  font-size: 29px;
  font-weight: 850;
  line-height: 1.18;

  letter-spacing: -.035em;
}

.vt-auth-heading h1 em {
  font-style: normal;
  color: var(--vt-red);
}

.vt-auth-heading p {
  margin: 8px 0 0;

  color: #85808a;

  font-size: 11.5px;
  line-height: 1.6;
}

/* =====================================================
   FORM
===================================================== */

.vt-auth-form {
  display: flex;
  flex-direction: column;

  gap: 7px;
}

.vt-auth-form label {
  color: #56505a;

  font-size: 11px;
  font-weight: 750;

  margin-top: 3px;
}

.vt-auth-form label small {
  color: #99919a;

  font-size: 9px;
  font-weight: 500;
}

/* =====================================================
   INPUTS
===================================================== */

.vt-auth-input {
  display: flex;
  align-items: center;

  gap: 9px;

  height: 44px;
  padding: 0 12px;

  border: 1px solid #e8e1e4;
  border-radius: 9px;

  background: #fff;

  transition:
    border-color .2s ease,
    box-shadow .2s ease;
}

.vt-auth-input:focus-within {
  border-color: var(--vt-red);

  box-shadow:
    0 0 0 3px rgba(199,24,50,.08);
}

.vt-auth-input > svg {
  flex-shrink: 0;
  color: #b78892;
}

.vt-auth-input input {
  width: 100%;
  min-width: 0;
  flex: 1;

  height: 100%;
  margin: 0;
  padding: 0;

  border: 0 !important;
  outline: 0 !important;

  background: transparent !important;
  box-shadow: none !important;

  color: #242029;

  font: inherit;
  font-size: 12px;
}

.vt-auth-input input::placeholder {
  color: #b5aeb4;
}

/* =====================================================
   SHOW PASSWORD
===================================================== */

.vt-auth-eye {
  display: grid;
  place-items: center;

  width: 29px;
  height: 29px;

  flex-shrink: 0;

  border: 0;
  border-radius: 7px;

  background: transparent;
  color: #9b929a;

  cursor: pointer;
}

.vt-auth-eye:hover {
  background: #fff0f2;
  color: var(--vt-red);
}

/* =====================================================
   SUBMIT BUTTON
===================================================== */

.vt-auth-submit {
  display: flex;
  align-items: center;
  justify-content: center;

  gap: 9px;

  width: 100%;
  height: 45px;

  margin-top: 12px;

  border: 0;
  border-radius: 9px;

  background:
    linear-gradient(
      110deg,
      #da1e39,
      #b1122b
    );

  color: #fff;

  font: inherit;
  font-size: 12px;
  font-weight: 800;

  cursor: pointer;

  box-shadow:
    0 8px 17px rgba(200,24,50,.17);

  transition:
    transform .2s ease;
}

.vt-auth-submit:hover:not(:disabled) {
  transform: translateY(-2px);
}

.vt-auth-submit:disabled {
  opacity: .65;
  cursor: wait;
}

/* =====================================================
   GOOGLE
===================================================== */

.vt-auth-divider {
  display: flex;
  align-items: center;

  gap: 12px;
  margin: 17px 0 12px;

  color: #a69ea7;

  font-size: 10px;
  white-space: nowrap;
}

.vt-auth-divider > span {
  flex: 1;

  height: 1px;
  background: #eee7ea;
}

.vt-auth-google {
  width: 100%;

  display: flex;
  justify-content: center;

  overflow: hidden;
}

.vt-auth-google iframe {
  max-width: 100% !important;
}

/* =====================================================
   FOOTER REGISTER / LOGIN
===================================================== */

.vt-auth-bottom {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;

  gap: 4px;

  margin-top: 16px;

  font-size: 11px;
  color: #787079;

  text-align: center;
}

.vt-auth-bottom button {
  padding: 2px 3px;

  border: 0;
  background: transparent;

  color: var(--vt-red);

  font: inherit;
  font-size: 11px;
  font-weight: 800;

  cursor: pointer;
}

.vt-auth-bottom button:hover {
  text-decoration: underline;
}

/* =====================================================
   NOTICES
===================================================== */

.vt-auth-notice,
.vt-auth-success,
.vt-auth-error {
  display: flex;
  align-items: flex-start;

  gap: 8px;

  padding: 10px 11px;
  margin-bottom: 12px;

  border-radius: 8px;

  font-size: 10.5px;
  line-height: 1.5;
}

.vt-auth-notice {
  background: #fff5f6;

  border: 1px solid #f2dce1;

  color: #9a3a4c;
}

.vt-auth-success {
  background: #eefaf3;

  border: 1px solid #cce6d5;

  color: #237448;
}

.vt-auth-error {
  background: #fff1f3;

  border: 1px solid #f0cbd1;

  color: #aa1833;
}

.vt-auth-notice svg,
.vt-auth-success svg {
  flex-shrink: 0;
  margin-top: 1px;
}

/* =====================================================
   COPYRIGHT
===================================================== */

.vt-auth-copyright {
  width: 100%;
  flex-shrink: 0;

  padding-top: 12px;

  border-top: 1px solid #f4edef;

  text-align: center;

  color: #b8aeb5;
  font-size: 9px;
}

/* =====================================================
   REGISTER FORM
===================================================== */

.vt-register-form {
  gap: 5px;
}

.vt-register-form .vt-auth-input {
  height: 39px;
}

.vt-register-form .vt-auth-submit {
  margin-top: 9px;
}

.vt-register-heading {
  margin-bottom: 12px;
}

/* =====================================================
   LOADING
===================================================== */

.vt-auth-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 13px;

  min-height: 100vh;

  background: #fff;
  color: #8c6972;

  font-size: 12px;
}

.vt-auth-loading img {
  width: 83px;
  height: 83px;

  object-fit: contain;
}

.vt-auth-spinner {
  width: 22px;
  height: 22px;

  border: 3px solid #f4dade;
  border-top-color: #c71832;
  border-radius: 50%;

  animation:
    vtAuthRotate .8s linear infinite;
}

@keyframes vtAuthRotate {
  to {
    transform: rotate(360deg);
  }
}

/* =====================================================
   RESPONSIVE TABLET / MOBILE
===================================================== */

@media (max-width: 760px) {
  .vt-auth-screen {
    padding: 12px;
  }

  .vt-auth-box,
  .vt-auth-box.is-register {
    height: auto;
    max-width: 470px;

    border-radius: 17px;
  }

  .vt-auth-brand-panel,
  .vt-auth-form-panel {
    position: relative;

    left: auto;
    right: auto;

    width: 100%;
    height: auto;

    transform: none !important;
    transition: none;
  }

  .vt-auth-brand-panel {
    min-height: 215px;

    padding: 18px 25px 25px;
  }

  .vt-auth-logo {
    width: 63px;
    height: 63px;

    padding: 7px;
    border-radius: 13px;
  }

  .vt-auth-brand-copy {
    margin-top: 12px;
  }

  .vt-auth-brand-caption {
    font-size: 8px;
  }

  .vt-auth-brand-copy h2 {
    margin: 5px 0 4px;

    font-size: 18px;
  }

  .vt-auth-brand-copy p {
    display: none;
  }

  .vt-auth-swap-btn {
    margin-top: 12px;
    min-height: 35px;

    font-size: 11px;
  }

  .vt-auth-brand-footer {
    display: none;
  }

  .vt-auth-form-panel {
    padding: 20px 25px 16px;
  }

  .vt-auth-form-inner {
    margin: 0 auto;
    padding: 23px 0;
  }
}

@media (max-width: 400px) {
  .vt-auth-form-panel {
    padding: 18px;
  }

  .vt-auth-top > span {
    font-size: 8px;
  }

  .vt-auth-heading h1 {
    font-size: 25px;
  }
}

/* =====================================================
   REDUCED MOTION
===================================================== */

@media (prefers-reduced-motion: reduce) {
  .vt-auth-screen * {
    animation: none !important;
    transition: none !important;
  }
}

`;
