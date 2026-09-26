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
  Eye,
  EyeOff,
  Lock,
  Mail,
} from "lucide-react";

import {
  useAuth,
} from "../context/AuthContext";

import {
  getRoleHome,
} from "../utils/roleNavigation";

import GoogleSignInButton
  from "../components/auth/GoogleSignInButton";


export default function LoginPage() {

  const {
    login,
    user,
    isAuthenticated,
    loading: authLoading,
  } =
    useAuth();


  const navigate =
    useNavigate();


  const [form, setForm] =
    useState({
      email: "",
      password: "",
    });


  const [
    showPassword,
    setShowPassword,
  ] =
    useState(false);


  const [
    submitting,
    setSubmitting,
  ] =
    useState(false);


  const [
    error,
    setError,
  ] =
    useState("");


  /* =========================================
     AUTH ĐANG KIỂM TRA TOKEN
  ========================================= */

  if (authLoading) {

    return (

      <div className="page-loader-inline">

        <div className="spinner" />

        <p>
          Đang kiểm tra tài khoản...
        </p>

      </div>
    );
  }


  /* =========================================
     ĐÃ LOGIN
     → CHUYỂN THEO ROLE
  ========================================= */

  if (
    isAuthenticated
    &&
    user?.role
  ) {

    return (

      <Navigate
        to={
          getRoleHome(
            user.role
          )
        }
        replace
      />
    );
  }


  /* =========================================
     CHANGE INPUT
  ========================================= */

  const handleChange =
    (event) => {

      const {
        name,
        value,
      } =
        event.target;


      setForm(
        (current) => ({
          ...current,
          [name]: value,
        })
      );
    };


  /* =========================================
     LOGIN EMAIL / PASSWORD
  ========================================= */

  const handleSubmit =
    async (event) => {

      event.preventDefault();


      try {

        setSubmitting(true);

        setError("");


        const result =
          await login(
            form.email,
            form.password
          );


        /*
         * Hỗ trợ nhiều kiểu response
         * của AuthContext.
         */

        const loggedInUser =
          result?.user
          ||
          result?.data?.user
          ||
          result;


        const role =
          loggedInUser?.role;


        if (!role) {

          throw new Error(
            "Không xác định được quyền tài khoản"
          );
        }


        /*
         * Chuyển trang theo ROLE
         */

        navigate(
          getRoleHome(
            role
          ),
          {
            replace: true,
          }
        );


      } catch (error) {

        console.error(
          "Login error:",
          error
        );


        setError(

          error.response
            ?.data
            ?.message

          ||

          error.message

          ||

          "Email hoặc mật khẩu không chính xác"
        );


      } finally {

        setSubmitting(false);
      }
    };


  /* =========================================
     UI
  ========================================= */

  return (

    <section className="auth-page">

      <div className="auth-card">


        {/* ===================================
            BRAND
        =================================== */}

        <div className="auth-brand">

          <div className="brand-icon large">

            <Building2
              size={28}
            />

          </div>


          <h1>
            Chào mừng trở lại
          </h1>


          <p>
            Đăng nhập vào tài khoản GDBDS
          </p>

        </div>


        {/* ===================================
            ERROR LOGIN THƯỜNG
        =================================== */}

        {error && (

          <div className="alert alert-error">

            {error}

          </div>
        )}


        {/* ===================================
            LOGIN EMAIL / PASSWORD
        =================================== */}

        <form
          onSubmit={
            handleSubmit
          }
          className="auth-form"
        >


          {/* EMAIL */}

          <label>
            Email
          </label>


          <div className="form-input">

            <Mail size={19} />


            <input
              name="email"
              type="email"
              placeholder="example@gmail.com"
              value={
                form.email
              }
              onChange={
                handleChange
              }
              autoComplete="email"
              required
            />

          </div>


          {/* PASSWORD */}

          <label>
            Mật khẩu
          </label>


          <div className="form-input">

            <Lock size={19} />


            <input
              name="password"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              placeholder="Nhập mật khẩu"
              value={
                form.password
              }
              onChange={
                handleChange
              }
              autoComplete="current-password"
              required
            />


            <button
              type="button"
              className="password-toggle"
              onClick={
                () =>
                  setShowPassword(
                    (current) =>
                      !current
                  )
              }
              aria-label={
                showPassword
                  ? "Ẩn mật khẩu"
                  : "Hiện mật khẩu"
              }
            >

              {
                showPassword
                  ? (
                    <EyeOff
                      size={18}
                    />
                  )
                  : (
                    <Eye
                      size={18}
                    />
                  )
              }

            </button>

          </div>


          {/* SUBMIT */}

          <button
            type="submit"
            disabled={
              submitting
            }
            className="
              button
              button-primary
              auth-submit
            "
          >

            {
              submitting
                ? "Đang đăng nhập..."
                : "Đăng nhập"
            }

          </button>

        </form>


        {/* ===================================
            DIVIDER
        =================================== */}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            margin: "24px 0 20px",
          }}
        >

          <div
            style={{
              flex: 1,
              height: "1px",
              background: "#e2e8f0",
            }}
          />


          <span
            style={{
              color: "#94a3b8",
              fontSize: "13px",
              whiteSpace: "nowrap",
            }}
          >
            hoặc tiếp tục với
          </span>


          <div
            style={{
              flex: 1,
              height: "1px",
              background: "#e2e8f0",
            }}
          />

        </div>


        {/* ===================================
            GOOGLE LOGIN
        =================================== */}

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            width: "100%",
          }}
        >

          <GoogleSignInButton />

        </div>


        {/* ===================================
            FOOTER
        =================================== */}

        <div
          className="auth-footer"
          style={{
            marginTop: "24px",
          }}
        >

          Chưa có tài khoản?

          <Link to="/register">
            Đăng ký ngay
          </Link>

        </div>


      </div>

    </section>
  );
}