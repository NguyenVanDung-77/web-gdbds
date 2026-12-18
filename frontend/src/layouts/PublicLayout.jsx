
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
import { useLanguage } from "../context/LanguageContext";

import vanTinLandLogo from "../assets/logo.png";

/* =====================================================
   THÔNG TIN LIÊN HỆ - GIỮ NGUYÊN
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
   BẢN DỊCH RIÊNG CHO HEADER / FOOTER

   Các từ cơ bản đã có trong LanguageContext.
   Bổ sung những nội dung đặc thù của layout.
===================================================== */

const LAYOUT_EXTRA_TEXT = {
  vi: {
    favoriteTitle: "Bất động sản yêu thích",
    openMenu: "Mở menu",
    closeMenu: "Đóng menu",
    footerDescription:
      "Đồng hành cùng khách hàng trong hành trình tìm kiếm, lựa chọn và kết nối bất động sản phù hợp.",
    contactConsultant: "Liên hệ chuyên viên tư vấn",
    quickLinks: "Liên kết",
    contact: "Liên hệ",
    office: "Văn phòng",
    officeLocation: "VỊ TRÍ VĂN PHÒNG",
    findOffice: "Tìm chúng tôi trên Google Maps",
    openMaps: "Mở Google Maps",
    officeMapTitle: "Vị trí văn phòng VẠN TÍNH LAND",
    copyright: "Đã đăng ký bản quyền.",
  },

  en: {
    favoriteTitle: "Favorite properties",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    footerDescription:
      "Supporting you in finding, choosing and connecting with the right property.",
    contactConsultant: "Contact an advisor",
    quickLinks: "Quick links",
    contact: "Contact",
    office: "Office",
    officeLocation: "OUR OFFICE LOCATION",
    findOffice: "Find us on Google Maps",
    openMaps: "Open Google Maps",
    officeMapTitle: "VẠN TÍNH LAND office location",
    copyright: "All rights reserved.",
  },

  "zh-CN": {
    favoriteTitle: "收藏的房产",
    openMenu: "打开菜单",
    closeMenu: "关闭菜单",
    footerDescription:
      "陪伴您寻找、选择并联系适合您的房产。",
    contactConsultant: "联系房产顾问",
    quickLinks: "快捷链接",
    contact: "联系我们",
    office: "办公室",
    officeLocation: "办公室位置",
    findOffice: "在 Google 地图上找到我们",
    openMaps: "打开 Google 地图",
    officeMapTitle: "VẠN TÍNH LAND 办公室位置",
    copyright: "保留所有权利。",
  },

  ko: {
    favoriteTitle: "즐겨찾는 부동산",
    openMenu: "메뉴 열기",
    closeMenu: "메뉴 닫기",
    footerDescription:
      "고객님께 맞는 부동산을 찾고 선택하고 연결하는 여정을 함께합니다.",
    contactConsultant: "상담사에게 문의",
    quickLinks: "바로가기",
    contact: "문의하기",
    office: "사무실",
    officeLocation: "사무실 위치",
    findOffice: "Google 지도에서 찾아보기",
    openMaps: "Google 지도 열기",
    officeMapTitle: "VẠN TÍNH LAND 사무실 위치",
    copyright: "모든 권리 보유.",
  },

  ja: {
    favoriteTitle: "お気に入りの物件",
    openMenu: "メニューを開く",
    closeMenu: "メニューを閉じる",
    footerDescription:
      "お客様に最適な不動産を探し、選び、つながるまでをサポートします。",
    contactConsultant: "アドバイザーに相談",
    quickLinks: "クイックリンク",
    contact: "お問い合わせ",
    office: "オフィス",
    officeLocation: "オフィス所在地",
    findOffice: "Google マップで所在地を見る",
    openMaps: "Google マップを開く",
    officeMapTitle: "VẠN TÍNH LAND オフィスの所在地",
    copyright: "無断転載を禁じます。",
  },

  fr: {
    favoriteTitle: "Biens favoris",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    footerDescription:
      "Nous vous accompagnons pour trouver, choisir et découvrir le bien immobilier qui vous correspond.",
    contactConsultant: "Contacter un conseiller",
    quickLinks: "Liens rapides",
    contact: "Contact",
    office: "Bureau",
    officeLocation: "LOCALISATION DU BUREAU",
    findOffice: "Retrouvez-nous sur Google Maps",
    openMaps: "Ouvrir Google Maps",
    officeMapTitle: "Emplacement du bureau VẠN TÍNH LAND",
    copyright: "Tous droits réservés.",
  },
};

/* =====================================================
   CLASS ĐIỀU HƯỚNG - GIỮ NGUYÊN
===================================================== */

function getNavClass({ isActive }) {
  return isActive
    ? "vt-nav-link active"
    : "vt-nav-link";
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

  /* HOOK NGÔN NGỮ PHẢI NẰM TRONG COMPONENT */

  const { language, t } = useLanguage();

  const extra = (key) =>
    LAYOUT_EXTRA_TEXT[language]?.[key] ??
    LAYOUT_EXTRA_TEXT.vi[key] ??
    key;

  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);

  /* GIỮ NGUYÊN LOGIC ẨN FOOTER Ở TRANG BĐS */

  const hideFooter =
    location.pathname === "/properties";

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
  };

  /* ===================================================
     GIAO DIỆN
  =================================================== */

  return (
    <div className="site">
      <style>{LAYOUT_STYLES}</style>

      {/* ===============================================
          HEADER
      =============================================== */}

      <header className="vt-public-header">
        <div className="vt-header-red-line" />

        <div className="container vt-public-header-inner">

          {/* LOGO */}

          <Link
            to="/"
            className="vt-public-brand"
            aria-label="VẠN TÍNH LAND"
          >
            <div className="vt-public-brand-logo">
              <img
                src={vanTinLandLogo}
                alt="VẠN TÍNH LAND"
              />
            </div>

            <div className="vt-public-brand-text">
              <strong>VẠN TÍNH LAND</strong>
            </div>
          </Link>

          {/* ==========================================
              MENU DESKTOP
          ========================================== */}

          <nav className="vt-public-nav">
            <NavLink
              to="/"
              end
              className={getNavClass}
            >
              {t("home")}
            </NavLink>

            <NavLink
              to="/properties"
              className={getNavClass}
            >
              {t("properties")}
            </NavLink>

            <NavLink
              to="/projects"
              className={getNavClass}
            >
              {t("projects")}
            </NavLink>

            <NavLink
              to="/consignment"
              className={getNavClass}
            >
              {t("consignment")}
            </NavLink>

            <NavLink
              to="/news"
              className={getNavClass}
            >
              {t("news")}
            </NavLink>

            <NavLink
              to="/team"
              className={getNavClass}
            >
              {t("team")}
            </NavLink>

            <NavLink
              to="/consultants"
              className={getConsultNavClass}
            >
              <MessageCircle size={15} />
              {t("consultants")}
            </NavLink>
          </nav>

          {/* ==========================================
              NÚT BÊN PHẢI HEADER
          ========================================== */}

          <div className="vt-public-actions">

            {/* CHỌN NGÔN NGỮ DESKTOP */}

           

            {/* YÊU THÍCH */}

            {isAuthenticated && (
              <NavLink
                to="/favorites"
                className={({ isActive }) =>
                  isActive
                    ? "vt-favorite-link active"
                    : "vt-favorite-link"
                }
                title={extra("favoriteTitle")}
                aria-label={extra("favoriteTitle")}
              >
                <Heart size={17} />
                <span>{t("favorites")}</span>
              </NavLink>
            )}

            {/* CHƯA ĐĂNG NHẬP */}

            {!isAuthenticated ? (
              <>
                <Link
                  className="vt-header-login"
                  to="/login"
                >
                  <LogIn size={17} />
                  <span>{t("login")}</span>
                </Link>

                <Link
                  className="vt-header-register"
                  to="/register"
                >
                  {t("register")}
                </Link>
              </>
            ) : (

              /* ĐÃ ĐĂNG NHẬP */

              <div className="vt-user-menu">
                <Link
                  to="/profile"
                  className="vt-header-user"
                >
                  <span className="vt-header-user-icon">
                    <User size={17} />
                  </span>

                  <span className="vt-header-user-name">
                    {user?.fullName || t("account")}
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
                  title={t("logout")}
                  aria-label={t("logout")}
                >
                  <LogOut size={17} />
                </button>
              </div>
            )}
          </div>

          {/* NÚT MENU MOBILE */}

          <button
            type="button"
            className={
              mobileOpen
                ? "vt-mobile-toggle active"
                : "vt-mobile-toggle"
            }
            aria-label={
              mobileOpen
                ? extra("closeMenu")
                : extra("openMenu")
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

        {/* ===============================================
            MENU MOBILE
        =============================================== */}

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
                {t("home")}
              </NavLink>

              <NavLink
                to="/properties"
                className={getMobileNavClass}
              >
                {t("properties")}
              </NavLink>

              <NavLink
                to="/projects"
                className={getMobileNavClass}
              >
                {t("projects")}
              </NavLink>

              <NavLink
                to="/consignment"
                className={getMobileNavClass}
              >
                {t("consignment")}
              </NavLink>

              <NavLink
                to="/news"
                className={getMobileNavClass}
              >
                {t("news")}
              </NavLink>

              <NavLink
                to="/team"
                className={getMobileNavClass}
              >
                {t("team")}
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
                {t("consultants")}
              </NavLink>
            </nav>

            {/* MOBILE ACTIONS */}

            <div className="vt-mobile-actions">

              {/* CHỌN NGÔN NGỮ MOBILE */}

              

              {isAuthenticated && (
                <Link to="/favorites">
                  <Heart size={17} />
                  {t("favorites")}
                </Link>
              )}

              {!isAuthenticated ? (
                <>
                  <Link to="/login">
                    <LogIn size={17} />
                    {t("login")}
                  </Link>

                  <Link
                    to="/register"
                    className="primary"
                  >
                    {t("register")}
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/profile">
                    <User size={17} />
                    {user?.fullName || t("account")}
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
                    {t("logout")}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ===============================================
          NỘI DUNG CÁC TRANG USER
      =============================================== */}

      <main>
        <Outlet />
      </main>

      {/* ===============================================
          FOOTER
      =============================================== */}

      {!hideFooter && (
        <footer className="vt-public-footer">
          <div className="vt-footer-accent" />

          <div className="container vt-footer-main">

            {/* FOOTER BRAND */}

            <div className="vt-footer-about">
              <Link
                to="/"
                className="vt-footer-brand"
              >
                <div className="vt-footer-logo">
                  <img
                    src={vanTinLandLogo}
                    alt="VẠN TÍNH LAND"
                  />
                </div>

                <div>
                  <strong>VẠN TÍNH LAND</strong>
                </div>
              </Link>

              <p>
                {extra("footerDescription")}
              </p>

              <Link
                to="/consultants"
                className="vt-footer-consult"
              >
                <MessageCircle size={17} />
                {extra("contactConsultant")}
              </Link>
            </div>

            {/* LIÊN KẾT */}

            <div className="vt-footer-column">
              <strong>
                {extra("quickLinks")}
              </strong>

              <Link to="/">
                {t("home")}
              </Link>

              <Link to="/properties">
                {t("properties")}
              </Link>

              <Link to="/projects">
                {t("projects")}
              </Link>

              <Link to="/consignment">
                {t("consignment")}
              </Link>

              <Link to="/team">
                {t("team")}
              </Link>
            </div>

            {/* LIÊN HỆ */}

            <div className="vt-footer-contact">
              <strong className="vt-footer-title">
                {extra("contact")}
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
                  <small>
                    {extra("office")}
                  </small>

                  <strong>
                    {OFFICE_ADDRESS}
                  </strong>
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
                  <span>
                    {extra("officeLocation")}
                  </span>

                  <strong>
                    {extra("findOffice")}
                  </strong>
                </div>

                <a
                  href={GOOGLE_MAP_OPEN_URL}
                  target="_blank"
                  rel="noreferrer"
                  title={extra("openMaps")}
                  aria-label={extra("openMaps")}
                >
                  <ExternalLink size={17} />
                </a>
              </div>

              <div className="vt-footer-map">
                <iframe
                  title={extra("officeMapTitle")}
                  src={GOOGLE_MAP_EMBED_URL}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>

          {/* COPYRIGHT */}

          <div className="vt-footer-bottom-wrap">
            <div className="container vt-footer-bottom">
              <p>
                © 2026 VẠN TÍNH LAND.{" "}
                {extra("copyright")}
              </p>

              <div>
                <Link to="/properties">
                  {t("properties")}
                </Link>

                <Link to="/projects">
                  {t("projects")}
                </Link>

                <Link to="/consultants">
                  {t("consultants")}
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
   CSS GỐC CỦA PUBLIC LAYOUT
   Chỉ rút gọn cách viết, giữ các class và style.
===================================================== */

const LAYOUT_STYLES = `
.vt-public-header, .vt-public-footer { --vt-red: #d71920; --vt-red-dark: #b20f16; --vt-red-deep: #930b11; --vt-red-soft: #fff1f2; --vt-red-softer: #fff7f7; --vt-dark: #202020; --vt-text: #454545; --vt-muted: #777777; --vt-border: #e9e9e9; font-family: inherit; }
.vt-public-header { position: sticky; z-index: 1000; top: 0; width: 100%; border-bottom: 1px solid rgba(215,25,32,.10); background: rgba(255,255,255,.985); box-shadow: 0 8px 30px rgba(35,35,35,.055); backdrop-filter: blur(18px); }
.vt-header-red-line { width: 100%; height: 3px; background: linear-gradient(90deg,#a70d13 0%,#d71920 35%,#ef3238 60%,#b20f16 100%); }
.vt-public-header-inner { min-height: 75px; display: flex; align-items: center; gap: 28px; }
.vt-public-brand { position: relative; flex-shrink: 0; display: inline-flex; align-items: center; gap: 11px; text-decoration: none; }
.vt-public-brand-logo { position: relative; width: 48px; height: 48px; flex-shrink: 0; display: grid; place-items: center; overflow: hidden; padding: 4px; border: 1px solid #ededed; border-radius: 13px; background: white; box-shadow: 0 7px 20px rgba(0,0,0,.065); transition: transform .22s ease,border-color .22s ease,box-shadow .22s ease; }
.vt-public-brand-logo::after { content: ""; position: absolute; left: 8px; right: 8px; bottom: 0; height: 2px; border-radius: 999px 999px 0 0; background: var(--vt-red); opacity: .8; }
.vt-public-brand:hover .vt-public-brand-logo { transform: translateY(-2px); border-color: rgba(215,25,32,.22); box-shadow: 0 11px 27px rgba(215,25,32,.10); }
.vt-public-brand-logo img { width: 100%; height: 100%; object-fit: contain; }
.vt-public-brand-text { display: flex; flex-direction: column; min-width: 0; }
.vt-public-brand-text > strong { color: #222; font-size: 13px; font-weight: 900; line-height: 1; letter-spacing: .055em; white-space: nowrap; }
.vt-public-brand-text > div { display: flex; align-items: center; gap: 6px; margin-top: 6px; color: var(--vt-red); font-size: 7px; font-weight: 850; letter-spacing: .17em; white-space: nowrap; }
.vt-public-brand-text > div > span { width: 15px; height: 2px; border-radius: 999px; background: var(--vt-red); }
.vt-public-nav { flex: 1; display: flex; align-items: center; justify-content: center; gap: 2px; }
.vt-nav-link { position: relative; min-height: 42px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 0 12px; border: 1px solid transparent; border-radius: 10px; color: #555; font-size: 11px; font-weight: 720; text-decoration: none; white-space: nowrap; transition: color .18s ease,background .18s ease,border-color .18s ease,transform .18s ease; }
.vt-nav-link:hover { color: var(--vt-red); background: var(--vt-red-softer); }
.vt-nav-link.active { border-color: rgba(215,25,32,.10); background: var(--vt-red-soft); color: var(--vt-red); font-weight: 800; }
.vt-nav-link.active::after { content: ""; position: absolute; left: 16px; right: 16px; bottom: -18px; height: 3px; border-radius: 999px 999px 0 0; background: var(--vt-red); }
.vt-consult-nav { margin-left: 4px; border-color: rgba(215,25,32,.30); background: white; color: var(--vt-red); font-weight: 800; }
.vt-consult-nav:hover { border-color: var(--vt-red); background: var(--vt-red); color: white; transform: translateY(-1px); box-shadow: 0 8px 19px rgba(215,25,32,.17); }
.vt-consult-nav.active { border-color: var(--vt-red); background: var(--vt-red); color: white; }
.vt-consult-nav.active::after { display: none; }
.vt-public-actions { flex-shrink: 0; display: flex; align-items: center; gap: 7px; }
.vt-favorite-link { min-height: 40px; display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 0 11px; border: 1px solid #e8e8e8; border-radius: 10px; background: white; color: #666; font-size: 10px; font-weight: 750; text-decoration: none; transition: color .18s ease,background .18s ease,border-color .18s ease,transform .18s ease,box-shadow .18s ease; }
.vt-favorite-link:hover, .vt-favorite-link.active { transform: translateY(-1px); border-color: rgba(215,25,32,.24); background: var(--vt-red-soft); color: var(--vt-red); box-shadow: 0 7px 17px rgba(215,25,32,.07); }
.vt-favorite-link.active svg { fill: currentColor; }
.vt-header-login { min-height: 40px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 0 10px; border-radius: 9px; color: #555; font-size: 10px; font-weight: 750; text-decoration: none; white-space: nowrap; transition: background .18s ease,color .18s ease; }
.vt-header-login svg { color: var(--vt-red); }
.vt-header-login:hover { background: var(--vt-red-softer); color: var(--vt-red); }
.vt-header-register { position: relative; min-height: 41px; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; padding: 0 17px; border-radius: 10px; background: linear-gradient(135deg,#df1b22,#b30e15); color: white; font-size: 10px; font-weight: 850; text-decoration: none; white-space: nowrap; box-shadow: 0 8px 19px rgba(215,25,32,.20); transition: transform .18s ease,box-shadow .18s ease; }
.vt-header-register::before { content: ""; position: absolute; width: 35px; height: 150%; left: -55px; transform: rotate(20deg); background: linear-gradient(90deg,transparent,rgba(255,255,255,.28),transparent); transition: left .55s ease; }
.vt-header-register:hover { transform: translateY(-2px); box-shadow: 0 12px 25px rgba(215,25,32,.27); }
.vt-header-register:hover::before { left: 120%; }
.vt-user-menu { display: flex; align-items: center; gap: 7px; }
.vt-header-user { min-height: 41px; display: inline-flex; align-items: center; gap: 7px; padding: 4px 10px 4px 4px; border: 1px solid #e7e7e7; border-radius: 10px; background: white; color: #4f4f4f; font-size: 10px; font-weight: 750; text-decoration: none; transition: border-color .18s ease,box-shadow .18s ease; }
.vt-header-user:hover { border-color: rgba(215,25,32,.20); box-shadow: 0 7px 18px rgba(0,0,0,.055); }
.vt-header-user-icon { width: 31px; height: 31px; display: grid; place-items: center; border-radius: 8px; background: var(--vt-red-soft); color: var(--vt-red); }
.vt-header-user-name { max-width: 115px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vt-header-admin { min-height: 39px; display: inline-flex; align-items: center; justify-content: center; padding: 0 12px; border-radius: 9px; background: #262626; color: white; font-size: 9px; font-weight: 800; text-decoration: none; }
.vt-header-logout { width: 40px; height: 40px; display: grid; place-items: center; border: 1px solid #e7e7e7; border-radius: 10px; background: white; color: #747474; cursor: pointer; transition: color .18s ease,background .18s ease,border-color .18s ease,transform .18s ease; }
.vt-header-logout:hover { transform: translateY(-1px); border-color: rgba(215,25,32,.25); background: var(--vt-red-soft); color: var(--vt-red); }
.vt-mobile-toggle { width: 43px; height: 43px; display: none; place-items: center; flex-shrink: 0; border: 1px solid #e5e5e5; border-radius: 10px; background: white; color: #333; cursor: pointer; transition: color .18s ease,background .18s ease,border-color .18s ease; }
.vt-mobile-toggle:hover, .vt-mobile-toggle.active { border-color: rgba(215,25,32,.25); background: var(--vt-red-soft); color: var(--vt-red); }
.vt-mobile-menu { display: none; overflow: hidden; max-height: 0; border-top: 1px solid transparent; background: rgba(255,255,255,.99); opacity: 0; transition: max-height .32s ease,opacity .2s ease; }
.vt-mobile-menu.open { max-height: min(900px,calc(100dvh - 78px)); overflow-y: auto; border-top-color: #ededed; opacity: 1; box-shadow: 0 15px 30px rgba(0,0,0,.06); }
.vt-mobile-nav { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 7px; padding: 16px 0 13px; }
.vt-mobile-nav a { min-height: 45px; display: flex; align-items: center; gap: 7px; padding: 0 14px; border: 1px solid transparent; border-radius: 9px; background: #fafafa; color: #4d4d4d; font-size: 11px; font-weight: 750; text-decoration: none; }
.vt-mobile-nav a:hover, .vt-mobile-nav a.active { border-color: rgba(215,25,32,.11); background: var(--vt-red-soft); color: var(--vt-red); }
.vt-mobile-nav .vt-mobile-consult { border-color: rgba(215,25,32,.22); background: white; color: var(--vt-red); }
.vt-mobile-nav .vt-mobile-consult.active { border-color: var(--vt-red); background: var(--vt-red); color: white; }
.vt-mobile-actions { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 0 18px; }
.vt-mobile-actions a, .vt-mobile-actions button { min-height: 42px; display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 0 14px; border: 1px solid #e4e4e4; border-radius: 9px; background: white; color: #555; font-family: inherit; font-size: 10px; font-weight: 750; text-decoration: none; cursor: pointer; }
.vt-mobile-actions a.primary { border-color: var(--vt-red); background: var(--vt-red); color: white; }
.site .vt-public-footer { position: relative; width: 100%; margin-top: 0; overflow: hidden; border-top: 0 !important; background: linear-gradient(125deg,#a30b15 0%,#d71920 48%,#ad0e18 100%) !important; color: #fff !important; isolation: isolate; }
.site .vt-public-footer::before, .site .vt-public-footer::after { display: none !important; }
.site .vt-public-footer .vt-footer-main, .site .vt-public-footer .vt-footer-about, .site .vt-public-footer .vt-footer-column, .site .vt-public-footer .vt-footer-contact, .site .vt-public-footer .vt-footer-map-column { background: transparent !important; background-color: transparent !important; }
.site .vt-public-footer .vt-footer-accent { width: 100%; height: 5px; background: linear-gradient(90deg,#890710 0%,#ec4850 35%,#ffc7cb 50%,#ec4850 65%,#890710 100%); }
.site .vt-public-footer .vt-footer-main { display: grid; grid-template-columns: minmax(230px,1.15fr) minmax(130px,.55fr) minmax(220px,.95fr) minmax(300px,1.35fr); gap: 42px; padding: 55px 0 48px; color: #fff !important; }
.vt-footer-about { min-width: 0; }
.vt-footer-brand { width: fit-content; display: inline-flex; align-items: center; gap: 11px; text-decoration: none; }
.site .vt-public-footer .vt-footer-logo { width: 49px; height: 49px; display: grid; place-items: center; overflow: hidden; padding: 4px; border: 1px solid rgba(255,255,255,.65); border-radius: 11px; background: #fff; box-shadow: 0 8px 22px rgba(70,0,8,.20); }
.vt-footer-logo img { width: 100%; height: 100%; object-fit: contain; }
.vt-footer-brand > div:last-child { display: flex; flex-direction: column; }
.site .vt-public-footer .vt-footer-brand strong { color: #fff !important; font-size: 13px; font-weight: 900; letter-spacing: .065em; }
.site .vt-public-footer .vt-footer-brand span { margin-top: 4px; color: #ffe4e6 !important; font-size: 7px; font-weight: 800; letter-spacing: .18em; text-transform: uppercase; }
.site .vt-public-footer .vt-footer-about > p { max-width: 290px; margin: 18px 0 0; color: rgba(255,255,255,.90) !important; font-size: 11px; line-height: 1.85; }
.site .vt-public-footer .vt-footer-consult { width: fit-content; min-height: 43px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; margin-top: 20px; padding: 0 14px; border: 1px solid rgba(255,255,255,.85); border-radius: 9px; background: rgba(110,0,12,.25); color: #fff !important; font-size: 10px; font-weight: 800; text-decoration: none; box-shadow: 0 7px 20px rgba(73,0,8,.13); transition: background .2s ease,transform .2s ease,box-shadow .2s ease; }
.site .vt-public-footer .vt-footer-consult:hover { transform: translateY(-2px); background: rgba(255,255,255,.17); box-shadow: 0 12px 24px rgba(73,0,8,.20); }
.site .vt-public-footer .vt-footer-consult svg { color: #fff; }
.vt-footer-column { display: flex; flex-direction: column; align-items: flex-start; gap: 11px; }
.site .vt-public-footer .vt-footer-column > strong, .site .vt-public-footer .vt-footer-title { display: block; margin-bottom: 6px; color: #fff !important; font-size: 12px; font-weight: 850; }
.site .vt-public-footer .vt-footer-column > strong::after, .site .vt-public-footer .vt-footer-title::after { content: ""; display: block; width: 34px; height: 2px; margin-top: 8px; border-radius: 999px; background: rgba(255,255,255,.95); }
.site .vt-public-footer .vt-footer-column > a { color: rgba(255,255,255,.87) !important; font-size: 10.5px; font-weight: 600; text-decoration: none; transition: color .18s ease,transform .18s ease; }
.site .vt-public-footer .vt-footer-column > a:hover { transform: translateX(3px); color: #fff !important; text-decoration: underline; text-underline-offset: 4px; }
.vt-footer-contact { min-width: 0; }
.site .vt-public-footer .vt-footer-contact-item { display: flex; align-items: flex-start; gap: 10px; margin-top: 12px; color: #fff !important; text-decoration: none; }
.site .vt-public-footer .vt-footer-contact-item > span { width: 36px; height: 36px; flex-shrink: 0; display: grid; place-items: center; border: 1px solid rgba(255,255,255,.30); border-radius: 9px; background: rgba(255,255,255,.13) !important; color: #fff !important; transition: background .18s ease,transform .18s ease; }
.site .vt-public-footer .vt-footer-contact-item:hover > span { transform: translateY(-2px); background: rgba(255,255,255,.24) !important; }
.vt-footer-contact-item > div { min-width: 0; display: flex; flex-direction: column; }
.site .vt-public-footer .vt-footer-contact-item small { color: rgba(255,255,255,.74) !important; font-size: 8px; }
.site .vt-public-footer .vt-footer-contact-item strong { overflow-wrap: anywhere; margin-top: 3px; color: #fff !important; font-size: 10px; font-weight: 750; line-height: 1.5; }
.site .vt-public-footer .vt-footer-contact-item:hover strong { color: #ffe3e5 !important; }
.vt-footer-map-column { min-width: 0; }
.vt-footer-map-heading { display: flex; align-items: center; justify-content: space-between; gap: 15px; margin-bottom: 12px; }
.vt-footer-map-heading > div { display: flex; flex-direction: column; }
.site .vt-public-footer .vt-footer-map-heading span { color: #ffe4e6 !important; font-size: 8px; font-weight: 850; letter-spacing: .12em; }
.site .vt-public-footer .vt-footer-map-heading strong { margin-top: 4px; color: #fff !important; font-size: 11px; font-weight: 750; }
.site .vt-public-footer .vt-footer-map-heading > a { width: 35px; height: 35px; flex-shrink: 0; display: grid; place-items: center; border: 1px solid rgba(255,255,255,.38); border-radius: 8px; background: rgba(255,255,255,.13) !important; color: #fff !important; text-decoration: none; transition: background .2s ease,transform .2s ease; }
.site .vt-public-footer .vt-footer-map-heading > a:hover { transform: translateY(-2px); background: rgba(255,255,255,.24) !important; }
.site .vt-public-footer .vt-footer-map { height: 190px; overflow: hidden; border: 2px solid rgba(255,255,255,.80); border-radius: 13px; background: #fff; box-shadow: 0 10px 28px rgba(70,0,8,.22); }
.site .vt-public-footer .vt-footer-map iframe { width: 100%; height: 100%; display: block; border: 0; }
.site .vt-public-footer .vt-footer-bottom-wrap { border-top: 1px solid rgba(255,255,255,.20); background: #810912 !important; background-color: #810912 !important; color: #fff !important; }
.site .vt-public-footer .vt-footer-bottom { min-height: 60px; display: flex; align-items: center; justify-content: space-between; gap: 20px; background: transparent !important; }
.site .vt-public-footer .vt-footer-bottom p { margin: 0; color: #fff !important; font-size: 9px; }
.vt-footer-bottom > div { display: flex; align-items: center; gap: 18px; }
.site .vt-public-footer .vt-footer-bottom a { color: rgba(255,255,255,.94) !important; font-size: 9px; font-weight: 700; text-decoration: none; transition: color .18s ease; }
.site .vt-public-footer .vt-footer-bottom a:hover { color: #fff !important; text-decoration: underline; text-underline-offset: 4px; }

/* ===============================================
   RESPONSIVE
=============================================== */

@media (max-width: 1200px) {
  .vt-public-header-inner { gap: 15px; }
  .vt-nav-link { padding: 0 8px; font-size: 10px; }
  .vt-favorite-link > span { display: none; }
  .vt-favorite-link { width: 40px; padding: 0; }
  .site .vt-public-footer .vt-footer-main { grid-template-columns: 1fr .55fr 1fr; gap: 34px; }
  .vt-footer-map-column { grid-column: 1 / -1; }
  .site .vt-public-footer .vt-footer-map { height: 220px; }
}

/* Header cần đủ chỗ cho nút chọn ngôn ngữ */

@media (max-width: 1380px) {
  .vt-public-nav, .vt-public-actions { display: none; }
  .vt-public-header-inner { justify-content: space-between; }
  .vt-mobile-toggle { display: grid; }
  .vt-mobile-menu { display: block; }
}

@media (max-width: 760px) {
  .vt-public-header-inner { min-height: 68px; }
  .vt-public-brand-text > div { display: none; }
  .vt-public-brand-text > strong { font-size: 11px; }
  .vt-public-brand-logo { width: 43px; height: 43px; }
  .site .vt-public-footer .vt-footer-main { grid-template-columns: 1fr 1fr; gap: 34px 24px; padding: 45px 0 38px; }
  .vt-footer-about, .vt-footer-map-column { grid-column: 1 / -1; }
  .vt-footer-about > p { max-width: 520px; }
  .site .vt-public-footer .vt-footer-bottom { align-items: flex-start; flex-direction: column; justify-content: center; padding: 16px 0; }
}

@media (max-width: 520px) {
  .vt-public-header-inner { min-height: 64px; }
  .vt-public-brand-logo { width: 40px; height: 40px; }
  .vt-public-brand-text { display: none; }
  .vt-mobile-nav { grid-template-columns: 1fr; }
  .vt-mobile-actions { flex-direction: column; }
  .vt-mobile-actions a,
  .vt-mobile-actions button,
  .vt-mobile-actions .vt-language-switcher {
    width: 100%;
  }
  .site .vt-public-footer .vt-footer-main { grid-template-columns: 1fr; }
  .vt-footer-about, .vt-footer-map-column { grid-column: auto; }
  .site .vt-public-footer .vt-footer-map { height: 205px; }
  .vt-footer-bottom > div { flex-wrap: wrap; gap: 12px; }
}
`;
