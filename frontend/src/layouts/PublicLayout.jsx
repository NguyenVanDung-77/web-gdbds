import {
  Link,
  NavLink,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  Heart,
  LogIn,
  User,
  LogOut,
  Users,
} from "lucide-react";

import {
  useAuth,
} from "../context/AuthContext";

import vanTinLandLogo
  from "../assets/logo.png";


export default function PublicLayout() {

  const {
    user,
    isAuthenticated,
    isAdmin,
    logout,
  } =
    useAuth();


  const location =
    useLocation();


  // =====================================================
  // HIDE FOOTER
  //
  // Chỉ ẩn footer ở:
  // /properties
  //
  // Trang chi tiết /properties/:slug
  // vẫn giữ footer.
  // =====================================================

  const hideFooter =
    location.pathname
    ===
    "/properties";


  return (

    <div className="site">

      <style>
        {LAYOUT_STYLES}
      </style>


      {/* =================================================
          HEADER
      ================================================= */}

      <header className="header">

        <div className="container header-inner">

          {/* =============================================
              BRAND
          ============================================= */}

          <Link
            to="/"
            className="brand vt-public-brand"
            aria-label="Vạn Tín Land"
          >

            <div className="vt-public-brand-logo">

              <img
                src={
                  vanTinLandLogo
                }
                alt="Vạn Tín Land"
              />

            </div>


            <div className="vt-public-brand-text">

              <strong>
                VẠN TÍN LAND
              </strong>

              <span>
                Real Estate
              </span>

            </div>

          </Link>


          {/* =============================================
              NAVIGATION
          ============================================= */}

          <nav className="nav">

            <NavLink
              to="/"
              end
            >
              Trang chủ
            </NavLink>


            <NavLink
              to="/properties"
            >
              Bất động sản
            </NavLink>


            <NavLink
              to="/consignment"
            >
              Ký gửi
            </NavLink>


            <NavLink
              to="/news"
            >
              Tin tức
            </NavLink>


            <NavLink
              to="/team"
            >
              Đội ngũ
            </NavLink>

          </nav>


          {/* =============================================
              HEADER ACTIONS
          ============================================= */}

          <div className="header-actions">

            {/* ===========================================
                FAVORITES

                Chỉ hiển thị khi đã đăng nhập.
            =========================================== */}

            {isAuthenticated && (

              <NavLink
                to="/favorites"
                className={
                  ({
                    isActive,
                  }) =>
                    [
                      "vt-favorite-link",

                      isActive
                        ? "active"
                        : "",
                    ]
                      .filter(
                        Boolean
                      )
                      .join(" ")
                }
                title="Bất động sản yêu thích"
                aria-label="Bất động sản yêu thích"
              >

                <span className="vt-favorite-icon">

                  <Heart
                    size={18}
                  />

                </span>


                <span className="vt-favorite-text">

                  Yêu thích

                </span>

              </NavLink>
            )}


            {/* ===========================================
                NOT LOGIN
            =========================================== */}

            {!isAuthenticated
              ? (

                <>

                  <Link
                    className="header-login"
                    to="/login"
                  >

                    <LogIn
                      size={18}
                    />

                    Đăng nhập

                  </Link>


                  <Link
                    className="button button-primary button-small"
                    to="/register"
                  >

                    Đăng ký

                  </Link>

                </>
              )
              : (

                /* =======================================
                   LOGGED IN
                ======================================= */

                <div className="user-menu">

                  <Link
                    to="/profile"
                    className="header-user"
                  >

                    <User
                      size={18}
                    />


                    <span>

                      {
                        user?.fullName
                        ||
                        "Tài khoản"
                      }

                    </span>

                  </Link>


                  {/* =====================================
                      ADMIN
                  ====================================== */}

                  {isAdmin && (

                    <Link
                      className="button button-dark button-small"
                      to="/admin"
                    >

                      Admin

                    </Link>
                  )}


                  {/* =====================================
                      LOGOUT
                  ====================================== */}

                  <button
                    type="button"
                    className="icon-button"
                    onClick={
                      logout
                    }
                    title="Đăng xuất"
                    aria-label="Đăng xuất"
                  >

                    <LogOut
                      size={18}
                    />

                  </button>

                </div>
              )
            }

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
          FOOTER
      ================================================= */}

      {!hideFooter && (

        <footer className="footer">

          <div className="container footer-grid">

            {/* ===========================================
                BRAND
            =========================================== */}

            <div>

              <Link
                to="/"
                className="vt-footer-brand"
              >

                <div className="vt-footer-logo">

                  <img
                    src={
                      vanTinLandLogo
                    }
                    alt="Vạn Tín Land"
                  />

                </div>


                <div>

                  <strong>
                    VẠN TÍN LAND
                  </strong>

                  <span>
                    Real Estate
                  </span>

                </div>

              </Link>


              <p>

                Nền tảng tìm kiếm và kết nối
                bất động sản hiện đại,
                minh bạch và thuận tiện.

              </p>

            </div>


            {/* ===========================================
                PROPERTY LINKS
            =========================================== */}

            <div>

              <strong>
                Bất động sản
              </strong>


              <Link
                to="/properties?transactionType=SALE&page=0"
              >

                Mua bán

              </Link>


              <Link
                to="/properties?transactionType=RENT&page=0"
              >

                Cho thuê

              </Link>


              {isAuthenticated && (

                <Link
                  to="/favorites"
                  className="vt-footer-favorite"
                >

                  <Heart
                    size={14}
                  />

                  BĐS yêu thích

                </Link>
              )}

            </div>


            {/* ===========================================
                SUPPORT
            =========================================== */}

            <div>

              <strong>
                Hỗ trợ
              </strong>


              <Link
                to="/consignment"
              >

                Ký gửi

              </Link>


              <Link
                to="/news"
              >

                Tin tức

              </Link>


              <Link
                to="/team"
              >

                <Users
                  size={14}
                />

                Đội ngũ Vạn Tín Land

              </Link>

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
   BRAND
===================================================== */

.vt-public-brand {
  display: inline-flex;

  align-items: center;

  gap: 10px;

  text-decoration: none;
}


.vt-public-brand-logo {
  width: 43px;
  height: 43px;

  flex-shrink: 0;

  display: flex;

  align-items: center;

  justify-content: center;

  overflow: hidden;

  padding: 4px;

  border:
    1px solid
    #e5eaf1;

  border-radius: 11px;

  background:
    #ffffff;

  box-shadow:
    0 5px 16px
    rgba(
      15,
      23,
      42,
      .08
    );

  transition:
    transform .25s ease,
    box-shadow .25s ease;
}


.vt-public-brand:hover
.vt-public-brand-logo {
  transform:
    translateY(-2px);

  box-shadow:
    0 9px 23px
    rgba(
      15,
      23,
      42,
      .12
    );
}


.vt-public-brand-logo img {
  width: 100%;
  height: 100%;

  object-fit:
    contain;
}


.vt-public-brand-text {
  display: flex;

  flex-direction: column;

  min-width: 0;
}


.vt-public-brand-text strong {
  color:
    #101828;

  font-size: 12px;

  font-weight: 850;

  line-height: 1.15;

  letter-spacing: .055em;

  white-space: nowrap;
}


.vt-public-brand-text span {
  margin-top: 3px;

  color:
    #98a2b3;

  font-size: 7px;

  font-weight: 700;

  line-height: 1;

  letter-spacing: .16em;

  text-transform: uppercase;
}


/* =====================================================
   FAVORITE HEADER BUTTON
===================================================== */

.vt-favorite-link {
  position: relative;

  min-height: 39px;

  display: inline-flex;

  align-items: center;

  justify-content: center;

  gap: 7px;

  padding:
    0 12px;

  overflow: hidden;

  border:
    1px solid
    #e2e8f0;

  border-radius: 10px;

  background:
    #ffffff;

  color:
    #64748b;

  font-size: 10px;

  font-weight: 750;

  text-decoration: none;

  box-shadow:
    0 5px 14px
    rgba(
      15,
      23,
      42,
      .045
    );

  transition:
    color .22s ease,
    background .22s ease,
    border-color .22s ease,
    transform .22s ease,
    box-shadow .22s ease;
}


.vt-favorite-link::before {
  content: "";

  position: absolute;

  width: 45px;
  height: 140%;

  left: -70px;
  top: -20%;

  transform:
    rotate(20deg);

  background:
    linear-gradient(
      90deg,
      transparent,
      rgba(
        255,
        255,
        255,
        .70
      ),
      transparent
    );

  transition:
    left .55s ease;
}


.vt-favorite-link:hover {
  transform:
    translateY(-2px);

  border-color:
    #fecdd3;

  background:
    #fff8f9;

  color:
    #e11d48;

  box-shadow:
    0 9px 21px
    rgba(
      225,
      29,
      72,
      .09
    );
}


.vt-favorite-link:hover::before {
  left: 125%;
}


.vt-favorite-link.active {
  border-color:
    #fecdd3;

  background:
    linear-gradient(
      135deg,
      #fff1f3,
      #fff8f9
    );

  color:
    #e11d48;

  box-shadow:
    0 8px 20px
    rgba(
      225,
      29,
      72,
      .10
    );
}


.vt-favorite-link.active
.vt-favorite-icon svg {
  fill:
    currentColor;
}


.vt-favorite-icon {
  position: relative;

  z-index: 1;

  display: inline-flex;

  align-items: center;

  justify-content: center;
}


.vt-favorite-text {
  position: relative;

  z-index: 1;

  white-space: nowrap;
}


/* =====================================================
   FOOTER BRAND
===================================================== */

.vt-footer-brand {
  width: fit-content;

  display: inline-flex;

  align-items: center;

  gap: 10px;

  margin-bottom: 13px;

  text-decoration: none;
}


.vt-footer-logo {
  width: 42px;
  height: 42px;

  display: flex;

  align-items: center;

  justify-content: center;

  overflow: hidden;

  padding: 4px;

  border-radius: 10px;

  background:
    #ffffff;
}


.vt-footer-logo img {
  width: 100%;
  height: 100%;

  object-fit:
    contain;
}


.vt-footer-brand > div:last-child {
  display: flex;

  flex-direction: column;
}


.vt-footer-brand strong {
  color:
    inherit;

  font-size: 12px;

  letter-spacing: .06em;
}


.vt-footer-brand span {
  margin-top: 3px;

  opacity: .55;

  color:
    inherit;

  font-size: 7px;

  font-weight: 700;

  letter-spacing: .16em;

  text-transform: uppercase;
}


.vt-footer-favorite {
  display: inline-flex !important;

  align-items: center;

  gap: 6px;
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width: 1050px
) {

  .vt-favorite-text {
    display: none;
  }


  .vt-favorite-link {
    width: 39px;

    padding: 0;
  }

}


@media (
  max-width: 760px
) {

  .vt-public-brand-text span {
    display: none;
  }


  .vt-public-brand-text strong {
    font-size: 10px;
  }


  .vt-public-brand-logo {
    width: 39px;
    height: 39px;
  }

}


@media (
  max-width: 520px
) {

  .vt-public-brand-text {
    display: none;
  }


  .vt-public-brand-logo {
    width: 38px;
    height: 38px;
  }

}

`;