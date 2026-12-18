import {
  NavLink,
  Outlet,
  Link,
} from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  ArrowLeft,
} from "lucide-react";

import {
  useAuth,
} from "../context/AuthContext";

import logo from "../assets/logo.png";


export default function AdminLayout() {

  const {
    user,
  } =
    useAuth();


  return (

    <>

      <style>
        {ADMIN_LAYOUT_STYLES}
      </style>


      <div className="admin-shell">

        {/* =========================================
            SIDEBAR
        ========================================= */}

        <aside className="admin-sidebar">

          {/* =======================================
              LOGO
          ======================================= */}

          <Link
            to="/admin"
            className="admin-logo"
          >

            <div className="admin-logo-image">

              <img
                src={logo}
                alt="VẠN TÍNH LAND"
              />

            </div>


            <div className="admin-logo-text">

              <strong>
                VẠN TÍNH LAND
              </strong>

              <span>
                Admin Workspace
              </span>

            </div>

          </Link>


          {/* =======================================
              MENU TITLE
          ======================================= */}

          <div className="admin-menu-label">

            QUẢN LÝ

          </div>


          {/* =======================================
              MENU
          ======================================= */}

          <nav className="admin-nav">

            {/* DASHBOARD */}

            <NavLink
              to="/admin"
              end
              className={
                ({ isActive }) =>
                  isActive
                    ? "active"
                    : ""
              }
            >

              <span className="admin-nav-icon">

                <LayoutDashboard
                  size={19}
                />

              </span>

              <span>
                Tổng quan
              </span>

            </NavLink>


            {/* USERS */}

            <NavLink
              to="/admin/users"
              className={
                ({ isActive }) =>
                  isActive
                    ? "active"
                    : ""
              }
            >

              <span className="admin-nav-icon">

                <Users
                  size={19}
                />

              </span>

              <span>
                Người dùng
              </span>

            </NavLink>

          </nav>


          {/* =======================================
              SIDEBAR BOTTOM
          ======================================= */}

          <div className="admin-sidebar-bottom">

            {/* ADMIN INFO */}

            <div className="admin-user">

              <div className="mini-avatar">

                {
                  user?.fullName
                    ?.charAt(0)
                    ?.toUpperCase()
                  ||
                  "A"
                }

              </div>


              <div className="admin-user-info">

                <strong>

                  {
                    user?.fullName
                    ||
                    "Administrator"
                  }

                </strong>


                <span>
                  Quản trị viên
                </span>

              </div>

            </div>


            {/* BACK WEBSITE */}

            

          </div>

        </aside>


        {/* =========================================
            CONTENT
        ========================================= */}

        <div className="admin-content">

          <Outlet />

        </div>

      </div>

    </>
  );
}


/* =====================================================
   STYLE
===================================================== */

const ADMIN_LAYOUT_STYLES = `

* {
  box-sizing: border-box;
}


.admin-shell {

  --admin-red:
    #d71920;

  --admin-red-dark:
    #ae1016;

  --admin-red-soft:
    #fff1f2;

  --admin-red-softer:
    #fff8f8;

  --admin-border:
    #ececec;

  --admin-text:
    #333333;

  --admin-muted:
    #888888;


  width:
    100%;

  min-height:
    100vh;


  display:
    flex;


  background:
    #f8f8f8;


  color:
    var(--admin-text);
}


/* =====================================================
   SIDEBAR
===================================================== */

.admin-sidebar {

  position:
    fixed;


  top:
    0;

  left:
    0;

  bottom:
    0;


  z-index:
    100;


  width:
    250px;


  display:
    flex;

  flex-direction:
    column;


  padding:
    20px 14px;


  border-right:
    1px solid
    #eadfe0;


  background:
    #ffffff;


  box-shadow:
    5px 0 24px
    rgba(
      68,
      25,
      27,
      .045
    );
}


/* =====================================================
   LOGO
===================================================== */

.admin-logo {

  display:
    flex;


  align-items:
    center;


  gap:
    11px;


  min-height:
    68px;


  padding:
    9px 10px 17px;


  border-bottom:
    1px solid
    #eeeeee;


  color:
    inherit;


  text-decoration:
    none;
}


.admin-logo-image {

  width:
    48px;

  height:
    48px;


  flex-shrink:
    0;


  display:
    grid;


  place-items:
    center;


  overflow:
    hidden;


  border:
    1px solid
    #efcfd2;


  border-radius:
    12px;


  background:
    #ffffff;


  box-shadow:
    0 5px 15px
    rgba(
      215,
      25,
      32,
      .09
    );
}


.admin-logo-image img {

  width:
    100%;

  height:
    100%;


  display:
    block;


  object-fit:
    contain;


  padding:
    3px;
}


.admin-logo-text {

  min-width:
    0;


  display:
    flex;

  flex-direction:
    column;
}


.admin-logo-text strong {

  overflow:
    hidden;


  color:
    #272727;


  font-size:
    14px;


  font-weight:
    900;


  line-height:
    1.3;


  text-overflow:
    ellipsis;

  white-space:
    nowrap;
}


.admin-logo-text span {

  margin-top:
    3px;


  color:
    var(--admin-red);


  font-size:
    8px;


  font-weight:
    850;


  letter-spacing:
    .07em;


  text-transform:
    uppercase;
}


/* =====================================================
   MENU LABEL
===================================================== */

.admin-menu-label {

  margin:
    22px 10px 8px;


  color:
    #aaaaaa;


  font-size:
    8px;


  font-weight:
    900;


  letter-spacing:
    .13em;
}


/* =====================================================
   NAV
===================================================== */

.admin-nav {

  display:
    flex;

  flex-direction:
    column;


  gap:
    5px;
}


.admin-nav a {

  position:
    relative;


  min-height:
    46px;


  display:
    flex;


  align-items:
    center;


  gap:
    10px;


  padding:
    0 11px;


  overflow:
    hidden;


  border:
    1px solid
    transparent;


  border-radius:
    10px;


  color:
    #5f5f5f;


  font-size:
    11px;


  font-weight:
    750;


  text-decoration:
    none;


  transition:
    color .18s ease,
    border-color .18s ease,
    background .18s ease,
    transform .18s ease;
}


.admin-nav a::before {

  content:
    "";


  position:
    absolute;


  left:
    0;


  top:
    10px;

  bottom:
    10px;


  width:
    3px;


  border-radius:
    0 999px 999px 0;


  background:
    var(--admin-red);


  opacity:
    0;


  transform:
    scaleY(.4);


  transition:
    opacity .18s ease,
    transform .18s ease;
}


.admin-nav a:hover {

  border-color:
    #f1d6d8;


  background:
    var(--admin-red-softer);


  color:
    var(--admin-red);


  transform:
    translateX(2px);
}


.admin-nav a.active {

  border-color:
    #efcfd2;


  background:
    linear-gradient(
      90deg,
      #fff0f1,
      #fff8f8
    );


  color:
    var(--admin-red);


  font-weight:
    850;
}


.admin-nav a.active::before {

  opacity:
    1;


  transform:
    scaleY(1);
}


.admin-nav-icon {

  width:
    31px;

  height:
    31px;


  flex-shrink:
    0;


  display:
    grid;


  place-items:
    center;


  border-radius:
    8px;


  background:
    #f7f7f7;


  color:
    #797979;


  transition:
    background .18s ease,
    color .18s ease;
}


.admin-nav a:hover
.admin-nav-icon {

  background:
    var(--admin-red-soft);


  color:
    var(--admin-red);
}


.admin-nav a.active
.admin-nav-icon {

  background:
    var(--admin-red);


  color:
    #ffffff;


  box-shadow:
    0 5px 13px
    rgba(
      215,
      25,
      32,
      .15
    );
}


/* =====================================================
   SIDEBAR BOTTOM
===================================================== */

.admin-sidebar-bottom {

  margin-top:
    auto;


  padding-top:
    14px;


  border-top:
    1px solid
    #eeeeee;
}


/* =====================================================
   ADMIN USER
===================================================== */

.admin-user {

  display:
    flex;


  align-items:
    center;


  gap:
    10px;


  padding:
    10px;


  border:
    1px solid
    #eeeeee;


  border-radius:
    11px;


  background:
    #fafafa;
}


.mini-avatar {

  width:
    37px;

  height:
    37px;


  flex-shrink:
    0;


  display:
    grid;


  place-items:
    center;


  border:
    1px solid
    var(--admin-red);


  border-radius:
    10px;


  background:
    var(--admin-red);


  color:
    #ffffff;


  font-size:
    13px;


  font-weight:
    900;


  box-shadow:
    0 5px 14px
    rgba(
      215,
      25,
      32,
      .15
    );
}


.admin-user-info {

  min-width:
    0;


  display:
    flex;

  flex-direction:
    column;
}


.admin-user-info strong {

  overflow:
    hidden;


  color:
    #333333;


  font-size:
    10.5px;


  font-weight:
    850;


  text-overflow:
    ellipsis;

  white-space:
    nowrap;
}


.admin-user-info span {

  margin-top:
    3px;


  color:
    #929292;


  font-size:
    8px;
}


/* =====================================================
   BACK WEBSITE
===================================================== */

.back-site {

  min-height:
    40px;


  display:
    flex;


  align-items:
    center;


  justify-content:
    center;


  gap:
    7px;


  margin-top:
    9px;


  border:
    1px solid
    #efcfd2;


  border-radius:
    9px;


  background:
    #ffffff;


  color:
    var(--admin-red);


  font-size:
    9.5px;


  font-weight:
    800;


  text-decoration:
    none;


  transition:
    color .18s ease,
    background .18s ease,
    border-color .18s ease,
    transform .18s ease;
}


.back-site:hover {

  border-color:
    var(--admin-red);


  background:
    var(--admin-red);


  color:
    #ffffff;


  transform:
    translateY(-1px);
}


/* =====================================================
   CONTENT
===================================================== */

.admin-content {

  width:
    calc(
      100% - 250px
    );


  min-height:
    100vh;


  margin-left:
    250px;


  padding:
    26px;


  background:
    linear-gradient(
      180deg,
      #fafafa,
      #f7f7f7
    );
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width:
    850px
) {

  .admin-sidebar {

    width:
      210px;
  }


  .admin-content {

    width:
      calc(
        100% - 210px
      );


    margin-left:
      210px;


    padding:
      18px;
  }


  .admin-logo-text strong {

    font-size:
      12px;
  }
}


@media (
  max-width:
    650px
) {

  .admin-sidebar {

    width:
      76px;


    padding:
      15px 9px;
  }


  .admin-content {

    width:
      calc(
        100% - 76px
      );


    margin-left:
      76px;


    padding:
      13px;
  }


  .admin-logo {

    justify-content:
      center;


    padding:
      8px 0 16px;
  }


  .admin-logo-image {

    width:
      45px;


    height:
      45px;
  }


  .admin-logo-text,
  .admin-menu-label,
  .admin-nav a > span:not(.admin-nav-icon),
  .admin-user-info,
  .back-site span {

    display:
      none;
  }


  .admin-nav a {

    justify-content:
      center;


    padding:
      0;
  }


  .admin-user {

    justify-content:
      center;


    padding:
      8px 0;
  }


  .back-site {

    padding:
      0;
  }
}

`;