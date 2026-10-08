
import { useEffect, useState } from "react";

import {
  Link,
  NavLink,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  ExternalLink,
  Heart,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  User,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import vanTinLandLogo from "../assets/logo.png";

/* =====================================================
   CONTACT INFORMATION
===================================================== */

const OFFICE_ADDRESS = "42 Ỷ Lan, Quy Nhơn";

const OFFICE_EMAIL = "Thuysaigoncapital@gmail.com";

const OFFICE_HOTLINE = "0389 125 379";

const OFFICE_HOTLINE_LINK = "0389125379";

const GOOGLE_MAP_QUERY = encodeURIComponent(
  `${OFFICE_ADDRESS}, Việt Nam`
);

const GOOGLE_MAP_EMBED_URL =
  `https://www.google.com/maps?q=${GOOGLE_MAP_QUERY}&output=embed`;

const GOOGLE_MAP_OPEN_URL =
  `https://www.google.com/maps/search/?api=1&query=${GOOGLE_MAP_QUERY}`;

/* =====================================================
   NAV CLASSES
===================================================== */

function getNavClass({ isActive }) {
  return isActive ? "vt-nav-link active" : "vt-nav-link";
}

function getConsultNavClass({ isActive }) {
  return isActive
    ? "vt-nav-link vt-consult-nav active"
    : "vt-nav-link vt-consult-nav";
}

function getMobileNavClass({ isActive }) {
  return isActive ? "active" : "";
}

/* =====================================================
   PUBLIC LAYOUT
===================================================== */

export default function PublicLayout() {
  const {
    user,
    isAuthenticated,
    isAdmin,
    logout,
  } = useAuth();

  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);

  // Giữ nguyên logic ẩn Footer tại trang BĐS
  const hideFooter = location.pathname === "/properties";

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
  };

  return (
    <div className="site">
      <style>{LAYOUT_STYLES}</style>

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="vt-public-header">
        <div className="vt-header-red-line" />

        <div className="container vt-public-header-inner">
          {/* BRAND */}

          <Link
            to="/"
            className="vt-public-brand"
            aria-label="Vạn Tín Land"
          >
            <div className="vt-public-brand-logo">
              <img
                src={vanTinLandLogo}
                alt="Vạn Tín Land"
              />
            </div>

            <div className="vt-public-brand-text">
              <strong>VẠN TÍN LAND</strong>

              <div>
                <span />
                REAL ESTATE
              </div>
            </div>
          </Link>

          {/* DESKTOP NAV */}

          <nav className="vt-public-nav">
            <NavLink
              to="/"
              end
              className={getNavClass}
            >
              Trang chủ
            </NavLink>

            <NavLink
              to="/properties"
              className={getNavClass}
            >
              Bất động sản
            </NavLink>

            <NavLink
              to="/projects"
              className={getNavClass}
            >
              Dự án
            </NavLink>

            <NavLink
              to="/consignment"
              className={getNavClass}
            >
              Ký gửi
            </NavLink>

            <NavLink
              to="/news"
              className={getNavClass}
            >
              Tin tức
            </NavLink>

            <NavLink
              to="/team"
              className={getNavClass}
            >
              Đội ngũ
            </NavLink>

            <NavLink
              to="/consultants"
              className={getConsultNavClass}
            >
              <MessageCircle size={15} />
              Tư vấn
            </NavLink>
          </nav>

          {/* DESKTOP ACTIONS */}

          <div className="vt-public-actions">
            {isAuthenticated && (
              <NavLink
                to="/favorites"
                className={({ isActive }) =>
                  isActive
                    ? "vt-favorite-link active"
                    : "vt-favorite-link"
                }
                title="Bất động sản yêu thích"
                aria-label="Bất động sản yêu thích"
              >
                <Heart size={17} />
                <span>Yêu thích</span>
              </NavLink>
            )}

            {!isAuthenticated ? (
              <>
                <Link
                  className="vt-header-login"
                  to="/login"
                >
                  <LogIn size={17} />
                  <span>Đăng nhập</span>
                </Link>

                <Link
                  className="vt-header-register"
                  to="/register"
                >
                  Đăng ký
                </Link>
              </>
            ) : (
              <div className="vt-user-menu">
                <Link
                  to="/profile"
                  className="vt-header-user"
                >
                  <span className="vt-header-user-icon">
                    <User size={17} />
                  </span>

                  <span className="vt-header-user-name">
                    {user?.fullName || "Tài khoản"}
                  </span>
                </Link>

                {isAdmin && (
                  <Link
                    className="vt-header-admin"
                    to="/admin"
                  >
                    Admin
                  </Link>
                )}

                <button
                  type="button"
                  className="vt-header-logout"
                  onClick={handleLogout}
                  title="Đăng xuất"
                  aria-label="Đăng xuất"
                >
                  <LogOut size={17} />
                </button>
              </div>
            )}
          </div>

          {/* MOBILE BUTTON */}

          <button
            type="button"
            className={
              mobileOpen
                ? "vt-mobile-toggle active"
                : "vt-mobile-toggle"
            }
            aria-label={
              mobileOpen ? "Đóng menu" : "Mở menu"
            }
            aria-expanded={mobileOpen}
            onClick={() =>
              setMobileOpen((current) => !current)
            }
          >
            {mobileOpen ? (
              <X size={22} />
            ) : (
              <Menu size={23} />
            )}
          </button>
        </div>

        {/* MOBILE MENU */}

        <div
          className={
            mobileOpen
              ? "vt-mobile-menu open"
              : "vt-mobile-menu"
          }
        >
          <div className="container">
            <nav className="vt-mobile-nav">
              <NavLink
                to="/"
                end
                className={getMobileNavClass}
              >
                Trang chủ
              </NavLink>

              <NavLink
                to="/properties"
                className={getMobileNavClass}
              >
                Bất động sản
              </NavLink>

              <NavLink
                to="/projects"
                className={getMobileNavClass}
              >
                Dự án
              </NavLink>

              <NavLink
                to="/consignment"
                className={getMobileNavClass}
              >
                Ký gửi
              </NavLink>

              <NavLink
                to="/news"
                className={getMobileNavClass}
              >
                Tin tức
              </NavLink>

              <NavLink
                to="/team"
                className={getMobileNavClass}
              >
                Đội ngũ
              </NavLink>

              <NavLink
                to="/consultants"
                className={({ isActive }) =>
                  isActive
                    ? "vt-mobile-consult active"
                    : "vt-mobile-consult"
                }
              >
                <MessageCircle size={15} />
                Tư vấn
              </NavLink>
            </nav>

            <div className="vt-mobile-actions">
              {isAuthenticated && (
                <Link to="/favorites">
                  <Heart size={17} />
                  BĐS yêu thích
                </Link>
              )}

              {!isAuthenticated ? (
                <>
                  <Link to="/login">
                    <LogIn size={17} />
                    Đăng nhập
                  </Link>

                  <Link
                    to="/register"
                    className="primary"
                  >
                    Đăng ký
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/profile">
                    <User size={17} />
                    {user?.fullName || "Tài khoản"}
                  </Link>

                  {isAdmin && (
                    <Link to="/admin">
                      Admin
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    Đăng xuất
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* =================================================
          PAGE CONTENT
      ================================================= */}

      <main>
        <Outlet />
      </main>

      {/* =================================================
          FOOTER - RED THEME
      ================================================= */}

      {!hideFooter && (
        <footer className="vt-public-footer">
          <div className="vt-footer-accent" />

          <div className="container vt-footer-main">
            {/* BRAND */}

            <div className="vt-footer-about">
              <Link
                to="/"
                className="vt-footer-brand"
              >
                <div className="vt-footer-logo">
                  <img
                    src={vanTinLandLogo}
                    alt="Vạn Tín Land"
                  />
                </div>

                <div>
                  <strong>VẠN TÍN LAND</strong>
                  <span>Real Estate</span>
                </div>
              </Link>

              <p>
                Đồng hành cùng khách hàng
                trong hành trình tìm kiếm,
                lựa chọn và kết nối
                bất động sản phù hợp.
              </p>

              <Link
                to="/consultants"
                className="vt-footer-consult"
              >
                <MessageCircle size={17} />
                Liên hệ chuyên viên tư vấn
              </Link>
            </div>

            {/* QUICK LINKS */}

            <div className="vt-footer-column">
              <strong>Liên kết</strong>

              <Link to="/">Trang chủ</Link>

              <Link to="/properties">
                Bất động sản
              </Link>

              <Link to="/projects">
                Dự án
              </Link>

              <Link to="/consignment">
                Ký gửi
              </Link>

              <Link to="/team">
                Đội ngũ
              </Link>
            </div>

            {/* CONTACT */}

            <div className="vt-footer-contact">
              <strong className="vt-footer-title">
                Liên hệ
              </strong>

              <a
                href={GOOGLE_MAP_OPEN_URL}
                target="_blank"
                rel="noreferrer"
                className="vt-footer-contact-item"
              >
                <span>
                  <MapPin size={18} />
                </span>

                <div>
                  <small>Văn phòng</small>
                  <strong>{OFFICE_ADDRESS}</strong>
                </div>
              </a>

              <a
                href={`tel:${OFFICE_HOTLINE_LINK}`}
                className="vt-footer-contact-item"
              >
                <span>
                  <Phone size={18} />
                </span>

                <div>
                  <small>Hotline</small>
                  <strong>{OFFICE_HOTLINE}</strong>
                </div>
              </a>

              <a
                href={`mailto:${OFFICE_EMAIL}`}
                className="vt-footer-contact-item"
              >
                <span>
                  <Mail size={18} />
                </span>

                <div>
                  <small>Email</small>
                  <strong>{OFFICE_EMAIL}</strong>
                </div>
              </a>
            </div>

            {/* GOOGLE MAPS */}

            <div className="vt-footer-map-column">
              <div className="vt-footer-map-heading">
                <div>
                  <span>VỊ TRÍ VĂN PHÒNG</span>

                  <strong>
                    Tìm chúng tôi trên Google Maps
                  </strong>
                </div>

                <a
                  href={GOOGLE_MAP_OPEN_URL}
                  target="_blank"
                  rel="noreferrer"
                  title="Mở Google Maps"
                  aria-label="Mở Google Maps"
                >
                  <ExternalLink size={17} />
                </a>
              </div>

              <div className="vt-footer-map">
                <iframe
                  title="Vị trí văn phòng Vạn Tín Land"
                  src={GOOGLE_MAP_EMBED_URL}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>

          {/* BOTTOM COPYRIGHT */}

          <div className="vt-footer-bottom-wrap">
            <div className="container vt-footer-bottom">
              <p>
                © 2026 Vạn Tín Land.
                All rights reserved.
              </p>

              <div>
                <Link to="/properties">
                  Bất động sản
                </Link>

                <Link to="/projects">
                  Dự án
                </Link>

                <Link to="/consultants">
                  Tư vấn
                </Link>
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

/* =====================================================
   LAYOUT STYLES
===================================================== */

const LAYOUT_STYLES = `

/* =====================================================
   VARIABLES
===================================================== */

.vt-public-header,
.vt-public-footer {
  --vt-red: #d71920;
  --vt-red-dark: #b20f16;
  --vt-red-deep: #930b11;
  --vt-red-soft: #fff1f2;
  --vt-red-softer: #fff7f7;

  --vt-dark: #202020;
  --vt-text: #454545;
  --vt-muted: #777777;
  --vt-border: #e9e9e9;

  font-family: inherit;
}

/* =====================================================
   HEADER
===================================================== */

.vt-public-header {
  position: sticky;
  z-index: 1000;
  top: 0;
  width: 100%;

  border-bottom: 1px solid rgba(215, 25, 32, .10);

  background: rgba(255, 255, 255, .985);

  box-shadow:
    0 8px 30px rgba(35, 35, 35, .055);

  backdrop-filter: blur(18px);
}

.vt-header-red-line {
  width: 100%;
  height: 3px;

  background: linear-gradient(
    90deg,
    #a70d13 0%,
    #d71920 35%,
    #ef3238 60%,
    #b20f16 100%
  );
}

.vt-public-header-inner {
  min-height: 75px;

  display: flex;
  align-items: center;
  gap: 28px;
}

/* =====================================================
   HEADER BRAND
===================================================== */

.vt-public-brand {
  position: relative;
  flex-shrink: 0;

  display: inline-flex;
  align-items: center;
  gap: 11px;

  text-decoration: none;
}

.vt-public-brand-logo {
  position: relative;

  width: 48px;
  height: 48px;
  flex-shrink: 0;

  display: grid;
  place-items: center;

  overflow: hidden;
  padding: 4px;

  border: 1px solid #ededed;
  border-radius: 13px;

  background: white;

  box-shadow:
    0 7px 20px rgba(0, 0, 0, .065);

  transition:
    transform .22s ease,
    border-color .22s ease,
    box-shadow .22s ease;
}

.vt-public-brand-logo::after {
  content: "";

  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 0;

  height: 2px;

  border-radius: 999px 999px 0 0;
  background: var(--vt-red);

  opacity: .8;
}

.vt-public-brand:hover .vt-public-brand-logo {
  transform: translateY(-2px);

  border-color: rgba(215, 25, 32, .22);

  box-shadow:
    0 11px 27px rgba(215, 25, 32, .10);
}

.vt-public-brand-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.vt-public-brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.vt-public-brand-text > strong {
  color: #222222;
  font-size: 13px;
  font-weight: 900;
  line-height: 1;
  letter-spacing: .055em;
  white-space: nowrap;
}

.vt-public-brand-text > div {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;

  color: var(--vt-red);
  font-size: 7px;
  font-weight: 850;
  letter-spacing: .17em;
  white-space: nowrap;
}

.vt-public-brand-text > div > span {
  width: 15px;
  height: 2px;

  border-radius: 999px;
  background: var(--vt-red);
}

/* =====================================================
   DESKTOP NAV
===================================================== */

.vt-public-nav {
  flex: 1;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
}

.vt-nav-link {
  position: relative;

  min-height: 42px;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  padding: 0 12px;

  border: 1px solid transparent;
  border-radius: 10px;

  color: #555555;
  font-size: 11px;
  font-weight: 720;
  text-decoration: none;
  white-space: nowrap;

  transition:
    color .18s ease,
    background .18s ease,
    border-color .18s ease,
    transform .18s ease;
}

.vt-nav-link:hover {
  color: var(--vt-red);
  background: var(--vt-red-softer);
}

.vt-nav-link.active {
  border-color: rgba(215, 25, 32, .10);
  background: var(--vt-red-soft);
  color: var(--vt-red);
  font-weight: 800;
}

.vt-nav-link.active::after {
  content: "";

  position: absolute;
  left: 16px;
  right: 16px;
  bottom: -18px;

  height: 3px;

  border-radius: 999px 999px 0 0;
  background: var(--vt-red);
}

/* CONSULT NAV */

.vt-consult-nav {
  margin-left: 4px;

  border-color: rgba(215, 25, 32, .30);
  background: white;
  color: var(--vt-red);
  font-weight: 800;
}

.vt-consult-nav:hover {
  border-color: var(--vt-red);
  background: var(--vt-red);
  color: white;

  transform: translateY(-1px);

  box-shadow:
    0 8px 19px rgba(215, 25, 32, .17);
}

.vt-consult-nav.active {
  border-color: var(--vt-red);
  background: var(--vt-red);
  color: white;
}

.vt-consult-nav.active::after {
  display: none;
}

/* =====================================================
   HEADER ACTIONS
===================================================== */

.vt-public-actions {
  flex-shrink: 0;

  display: flex;
  align-items: center;
  gap: 7px;
}

/* FAVORITE */

.vt-favorite-link {
  min-height: 40px;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;

  padding: 0 11px;

  border: 1px solid #e8e8e8;
  border-radius: 10px;

  background: white;
  color: #666666;

  font-size: 10px;
  font-weight: 750;
  text-decoration: none;

  transition:
    color .18s ease,
    background .18s ease,
    border-color .18s ease,
    transform .18s ease,
    box-shadow .18s ease;
}

.vt-favorite-link:hover,
.vt-favorite-link.active {
  transform: translateY(-1px);

  border-color: rgba(215, 25, 32, .24);
  background: var(--vt-red-soft);
  color: var(--vt-red);

  box-shadow:
    0 7px 17px rgba(215, 25, 32, .07);
}

.vt-favorite-link.active svg {
  fill: currentColor;
}

/* LOGIN */

.vt-header-login {
  min-height: 40px;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  padding: 0 10px;

  border-radius: 9px;

  color: #555555;
  font-size: 10px;
  font-weight: 750;
  text-decoration: none;
  white-space: nowrap;

  transition:
    background .18s ease,
    color .18s ease;
}

.vt-header-login svg {
  color: var(--vt-red);
}

.vt-header-login:hover {
  background: var(--vt-red-softer);
  color: var(--vt-red);
}

/* REGISTER */

.vt-header-register {
  position: relative;

  min-height: 41px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  overflow: hidden;
  padding: 0 17px;

  border-radius: 10px;

  background: linear-gradient(
    135deg,
    #df1b22,
    #b30e15
  );

  color: white;
  font-size: 10px;
  font-weight: 850;
  text-decoration: none;
  white-space: nowrap;

  box-shadow:
    0 8px 19px rgba(215, 25, 32, .20);

  transition:
    transform .18s ease,
    box-shadow .18s ease;
}

.vt-header-register::before {
  content: "";

  position: absolute;

  width: 35px;
  height: 150%;
  left: -55px;

  transform: rotate(20deg);

  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, .28),
    transparent
  );

  transition: left .55s ease;
}

.vt-header-register:hover {
  transform: translateY(-2px);

  box-shadow:
    0 12px 25px rgba(215, 25, 32, .27);
}

.vt-header-register:hover::before {
  left: 120%;
}

/* =====================================================
   USER MENU
===================================================== */

.vt-user-menu {
  display: flex;
  align-items: center;
  gap: 7px;
}

.vt-header-user {
  min-height: 41px;

  display: inline-flex;
  align-items: center;
  gap: 7px;

  padding: 4px 10px 4px 4px;

  border: 1px solid #e7e7e7;
  border-radius: 10px;

  background: white;
  color: #4f4f4f;

  font-size: 10px;
  font-weight: 750;
  text-decoration: none;

  transition:
    border-color .18s ease,
    box-shadow .18s ease;
}

.vt-header-user:hover {
  border-color: rgba(215, 25, 32, .20);

  box-shadow:
    0 7px 18px rgba(0, 0, 0, .055);
}

.vt-header-user-icon {
  width: 31px;
  height: 31px;

  display: grid;
  place-items: center;

  border-radius: 8px;

  background: var(--vt-red-soft);
  color: var(--vt-red);
}

.vt-header-user-name {
  max-width: 115px;

  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vt-header-admin {
  min-height: 39px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  padding: 0 12px;

  border-radius: 9px;

  background: #262626;
  color: white;

  font-size: 9px;
  font-weight: 800;
  text-decoration: none;
}

.vt-header-logout {
  width: 40px;
  height: 40px;

  display: grid;
  place-items: center;

  border: 1px solid #e7e7e7;
  border-radius: 10px;

  background: white;
  color: #747474;

  cursor: pointer;

  transition:
    color .18s ease,
    background .18s ease,
    border-color .18s ease,
    transform .18s ease;
}

.vt-header-logout:hover {
  transform: translateY(-1px);

  border-color: rgba(215, 25, 32, .25);
  background: var(--vt-red-soft);
  color: var(--vt-red);
}

/* =====================================================
   MOBILE TOGGLE
===================================================== */

.vt-mobile-toggle {
  width: 43px;
  height: 43px;

  display: none;
  place-items: center;
  flex-shrink: 0;

  border: 1px solid #e5e5e5;
  border-radius: 10px;

  background: white;
  color: #333333;

  cursor: pointer;

  transition:
    color .18s ease,
    background .18s ease,
    border-color .18s ease;
}

.vt-mobile-toggle:hover,
.vt-mobile-toggle.active {
  border-color: rgba(215, 25, 32, .25);
  background: var(--vt-red-soft);
  color: var(--vt-red);
}

/* =====================================================
   MOBILE MENU
===================================================== */

.vt-mobile-menu {
  display: none;

  overflow: hidden;
  max-height: 0;

  border-top: 1px solid transparent;

  background: rgba(255, 255, 255, .99);

  opacity: 0;

  transition:
    max-height .32s ease,
    opacity .2s ease;
}

.vt-mobile-menu.open {
  max-height: 750px;

  border-top-color: #ededed;
  opacity: 1;

  box-shadow:
    0 15px 30px rgba(0, 0, 0, .06);
}

.vt-mobile-nav {
  display: grid;

  grid-template-columns:
    repeat(2, minmax(0, 1fr));

  gap: 7px;
  padding: 16px 0 13px;
}

.vt-mobile-nav a {
  min-height: 45px;

  display: flex;
  align-items: center;
  gap: 7px;

  padding: 0 14px;

  border: 1px solid transparent;
  border-radius: 9px;

  background: #fafafa;
  color: #4d4d4d;

  font-size: 11px;
  font-weight: 750;
  text-decoration: none;
}

.vt-mobile-nav a:hover,
.vt-mobile-nav a.active {
  border-color: rgba(215, 25, 32, .11);
  background: var(--vt-red-soft);
  color: var(--vt-red);
}

.vt-mobile-nav .vt-mobile-consult {
  border-color: rgba(215, 25, 32, .22);
  background: white;
  color: var(--vt-red);
}

.vt-mobile-nav .vt-mobile-consult.active {
  border-color: var(--vt-red);
  background: var(--vt-red);
  color: white;
}

.vt-mobile-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  padding: 0 0 18px;
}

.vt-mobile-actions a,
.vt-mobile-actions button {
  min-height: 42px;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;

  padding: 0 14px;

  border: 1px solid #e4e4e4;
  border-radius: 9px;

  background: white;
  color: #555555;

  font-family: inherit;
  font-size: 10px;
  font-weight: 750;
  text-decoration: none;

  cursor: pointer;
}

.vt-mobile-actions a.primary {
  border-color: var(--vt-red);
  background: var(--vt-red);
  color: white;
}

/* =====================================================
   FOOTER - TOÀN BỘ NỀN ĐỎ, CHỮ TRẮNG
===================================================== */

/*
   Tăng độ ưu tiên selector để hạn chế
   CSS nền trắng cũ ghi đè lên Footer.
*/

.site .vt-public-footer {
  position: relative;

  width: 100%;
  margin-top: 0;

  overflow: hidden;

  border-top: 0 !important;

  background: linear-gradient(
    125deg,
    #a30b15 0%,
    #d71920 48%,
    #ad0e18 100%
  ) !important;

  color: #ffffff !important;

  isolation: isolate;
}

/* Không cho hiệu ứng giả lập che nền */

.site .vt-public-footer::before,
.site .vt-public-footer::after {
  display: none !important;
}

/*
   Các khối chứa nội dung phải trong suốt
   để lộ nền đỏ của Footer phía sau.
*/

.site .vt-public-footer .vt-footer-main,
.site .vt-public-footer .vt-footer-about,
.site .vt-public-footer .vt-footer-column,
.site .vt-public-footer .vt-footer-contact,
.site .vt-public-footer .vt-footer-map-column {
  background: transparent !important;
  background-color: transparent !important;
}

/* Đường nhấn phía trên Footer */

.site .vt-public-footer .vt-footer-accent {
  width: 100%;
  height: 5px;

  background: linear-gradient(
    90deg,
    #890710 0%,
    #ec4850 35%,
    #ffc7cb 50%,
    #ec4850 65%,
    #890710 100%
  );
}

/* Bố cục Footer */

.site .vt-public-footer .vt-footer-main {
  display: grid;

  grid-template-columns:
    minmax(230px, 1.15fr)
    minmax(130px, .55fr)
    minmax(220px, .95fr)
    minmax(300px, 1.35fr);

  gap: 42px;

  padding: 55px 0 48px;

  color: #ffffff !important;
}

/* =====================================================
   FOOTER BRAND
===================================================== */

.vt-footer-about {
  min-width: 0;
}

.vt-footer-brand {
  width: fit-content;

  display: inline-flex;
  align-items: center;
  gap: 11px;

  text-decoration: none;
}

/* Khung logo: nền trắng chỉ bên trong logo */

.site .vt-public-footer .vt-footer-logo {
  width: 49px;
  height: 49px;

  display: grid;
  place-items: center;

  overflow: hidden;

  padding: 4px;

  border: 1px solid rgba(255, 255, 255, .65);
  border-radius: 11px;

  background: #ffffff;

  box-shadow:
    0 8px 22px rgba(70, 0, 8, .20);
}

.vt-footer-logo img {
  width: 100%;
  height: 100%;

  object-fit: contain;
}

.vt-footer-brand > div:last-child {
  display: flex;
  flex-direction: column;
}

.site .vt-public-footer .vt-footer-brand strong {
  color: #ffffff !important;

  font-size: 13px;
  font-weight: 900;
  letter-spacing: .065em;
}

.site .vt-public-footer .vt-footer-brand span {
  margin-top: 4px;

  color: #ffe4e6 !important;

  font-size: 7px;
  font-weight: 800;
  letter-spacing: .18em;
  text-transform: uppercase;
}

/* Mô tả thương hiệu */

.site .vt-public-footer .vt-footer-about > p {
  max-width: 290px;

  margin: 18px 0 0;

  color: rgba(255, 255, 255, .90) !important;

  font-size: 11px;
  line-height: 1.85;
}

/* =====================================================
   NÚT LIÊN HỆ TƯ VẤN
===================================================== */

.site .vt-public-footer .vt-footer-consult {
  width: fit-content;
  min-height: 43px;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  margin-top: 20px;
  padding: 0 14px;

  border: 1px solid rgba(255, 255, 255, .85);
  border-radius: 9px;

  background: rgba(110, 0, 12, .25);
  color: #ffffff !important;

  font-size: 10px;
  font-weight: 800;
  text-decoration: none;

  box-shadow:
    0 7px 20px rgba(73, 0, 8, .13);

  transition:
    background .2s ease,
    transform .2s ease,
    box-shadow .2s ease;
}

.site .vt-public-footer .vt-footer-consult:hover {
  transform: translateY(-2px);

  background: rgba(255, 255, 255, .17);

  box-shadow:
    0 12px 24px rgba(73, 0, 8, .20);
}

.site .vt-public-footer .vt-footer-consult svg {
  color: #ffffff;
}

/* =====================================================
   FOOTER QUICK LINKS
===================================================== */

.vt-footer-column {
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  gap: 11px;
}

/* Tiêu đề các cột */

.site .vt-public-footer .vt-footer-column > strong,
.site .vt-public-footer .vt-footer-title {
  display: block;

  margin-bottom: 6px;

  color: #ffffff !important;

  font-size: 12px;
  font-weight: 850;
}

/* Gạch dưới tiêu đề */

.site .vt-public-footer .vt-footer-column > strong::after,
.site .vt-public-footer .vt-footer-title::after {
  content: "";

  display: block;

  width: 34px;
  height: 2px;

  margin-top: 8px;

  border-radius: 999px;

  background: rgba(255, 255, 255, .95);
}

/* Liên kết màu trắng */

.site .vt-public-footer .vt-footer-column > a {
  color: rgba(255, 255, 255, .87) !important;

  font-size: 10.5px;
  font-weight: 600;
  text-decoration: none;

  transition:
    color .18s ease,
    transform .18s ease;
}

.site .vt-public-footer .vt-footer-column > a:hover {
  transform: translateX(3px);

  color: #ffffff !important;

  text-decoration: underline;
  text-underline-offset: 4px;
}

/* =====================================================
   FOOTER CONTACT
===================================================== */

.vt-footer-contact {
  min-width: 0;
}

.site .vt-public-footer .vt-footer-contact-item {
  display: flex;
  align-items: flex-start;

  gap: 10px;
  margin-top: 12px;

  color: #ffffff !important;
  text-decoration: none;
}

/* Khung biểu tượng liên hệ */

.site .vt-public-footer .vt-footer-contact-item > span {
  width: 36px;
  height: 36px;
  flex-shrink: 0;

  display: grid;
  place-items: center;

  border: 1px solid rgba(255, 255, 255, .30);
  border-radius: 9px;

  background: rgba(255, 255, 255, .13) !important;
  color: #ffffff !important;

  transition:
    background .18s ease,
    transform .18s ease;
}

.site .vt-public-footer .vt-footer-contact-item:hover > span {
  transform: translateY(-2px);

  background: rgba(255, 255, 255, .24) !important;
}

.vt-footer-contact-item > div {
  min-width: 0;

  display: flex;
  flex-direction: column;
}

.site .vt-public-footer .vt-footer-contact-item small {
  color: rgba(255, 255, 255, .74) !important;

  font-size: 8px;
}

.site .vt-public-footer .vt-footer-contact-item strong {
  overflow-wrap: anywhere;

  margin-top: 3px;

  color: #ffffff !important;

  font-size: 10px;
  font-weight: 750;
  line-height: 1.5;
}

.site .vt-public-footer .vt-footer-contact-item:hover strong {
  color: #ffe3e5 !important;
}

/* =====================================================
   GOOGLE MAPS
===================================================== */

.vt-footer-map-column {
  min-width: 0;
}

.vt-footer-map-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 15px;
  margin-bottom: 12px;
}

.vt-footer-map-heading > div {
  display: flex;
  flex-direction: column;
}

/* Nhãn vị trí */

.site .vt-public-footer .vt-footer-map-heading span {
  color: #ffe4e6 !important;

  font-size: 8px;
  font-weight: 850;
  letter-spacing: .12em;
}

/* Tiêu đề bản đồ */

.site .vt-public-footer .vt-footer-map-heading strong {
  margin-top: 4px;

  color: #ffffff !important;

  font-size: 11px;
  font-weight: 750;
}

/* Nút mở Google Maps */

.site .vt-public-footer .vt-footer-map-heading > a {
  width: 35px;
  height: 35px;
  flex-shrink: 0;

  display: grid;
  place-items: center;

  border: 1px solid rgba(255, 255, 255, .38);
  border-radius: 8px;

  background: rgba(255, 255, 255, .13) !important;
  color: #ffffff !important;

  text-decoration: none;

  transition:
    background .2s ease,
    transform .2s ease;
}

.site .vt-public-footer .vt-footer-map-heading > a:hover {
  transform: translateY(-2px);

  background: rgba(255, 255, 255, .24) !important;
}

/* Khung bản đồ trên nền đỏ */

.site .vt-public-footer .vt-footer-map {
  height: 190px;

  overflow: hidden;

  border: 2px solid rgba(255, 255, 255, .80);
  border-radius: 13px;

  background: #ffffff;

  box-shadow:
    0 10px 28px rgba(70, 0, 8, .22);
}

.site .vt-public-footer .vt-footer-map iframe {
  width: 100%;
  height: 100%;

  display: block;
  border: 0;
}

/* =====================================================
   FOOTER BOTTOM - ĐỎ ĐẬM, CHỮ TRẮNG
===================================================== */

.site .vt-public-footer .vt-footer-bottom-wrap {
  border-top: 1px solid rgba(255, 255, 255, .20);

  background: #810912 !important;
  background-color: #810912 !important;

  color: #ffffff !important;
}

.site .vt-public-footer .vt-footer-bottom {
  min-height: 60px;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;

  background: transparent !important;
}

/* Copyright */

.site .vt-public-footer .vt-footer-bottom p {
  margin: 0;

  color: #ffffff !important;
  font-size: 9px;
}

/* Liên kết dưới cùng */

.vt-footer-bottom > div {
  display: flex;
  align-items: center;
  gap: 18px;
}

.site .vt-public-footer .vt-footer-bottom a {
  color: rgba(255, 255, 255, .94) !important;

  font-size: 9px;
  font-weight: 700;
  text-decoration: none;

  transition: color .18s ease;
}

.site .vt-public-footer .vt-footer-bottom a:hover {
  color: #ffffff !important;

  text-decoration: underline;
  text-underline-offset: 4px;
}

/* =====================================================
   RESPONSIVE
===================================================== */

@media (max-width: 1200px) {
  .vt-public-header-inner {
    gap: 15px;
  }

  .vt-nav-link {
    padding: 0 8px;
    font-size: 10px;
  }

  .vt-favorite-link > span {
    display: none;
  }

  .vt-favorite-link {
    width: 40px;
    padding: 0;
  }

  .site .vt-public-footer .vt-footer-main {
    grid-template-columns: 1fr .55fr 1fr;
    gap: 34px;
  }

  .vt-footer-map-column {
    grid-column: 1 / -1;
  }

  .site .vt-public-footer .vt-footer-map {
    height: 220px;
  }
}

@media (max-width: 1030px) {
  .vt-public-nav,
  .vt-public-actions {
    display: none;
  }

  .vt-public-header-inner {
    justify-content: space-between;
  }

  .vt-mobile-toggle {
    display: grid;
  }

  .vt-mobile-menu {
    display: block;
  }
}

@media (max-width: 760px) {
  .vt-public-header-inner {
    min-height: 68px;
  }

  .vt-public-brand-text > div {
    display: none;
  }

  .vt-public-brand-text > strong {
    font-size: 11px;
  }

  .vt-public-brand-logo {
    width: 43px;
    height: 43px;
  }

  .site .vt-public-footer .vt-footer-main {
    grid-template-columns: 1fr 1fr;

    gap: 34px 24px;

    padding: 45px 0 38px;
  }

  .vt-footer-about,
  .vt-footer-map-column {
    grid-column: 1 / -1;
  }

  .vt-footer-about > p {
    max-width: 520px;
  }

  .site .vt-public-footer .vt-footer-bottom {
    align-items: flex-start;
    flex-direction: column;
    justify-content: center;

    padding: 16px 0;
  }
}

@media (max-width: 520px) {
  .vt-public-header-inner {
    min-height: 64px;
  }

  .vt-public-brand-logo {
    width: 40px;
    height: 40px;
  }

  .vt-public-brand-text {
    display: none;
  }

  .vt-mobile-nav {
    grid-template-columns: 1fr;
  }

  .vt-mobile-actions {
    flex-direction: column;
  }

  .vt-mobile-actions a,
  .vt-mobile-actions button {
    width: 100%;
  }

  .site .vt-public-footer .vt-footer-main {
    grid-template-columns: 1fr;
  }

  .vt-footer-about,
  .vt-footer-map-column {
    grid-column: auto;
  }

  .site .vt-public-footer .vt-footer-map {
    height: 205px;
  }

  .vt-footer-bottom > div {
    flex-wrap: wrap;
    gap: 12px;
  }
}

`;
