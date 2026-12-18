import {
  Building2,
  ClipboardList,
  Home,
  House,
  LogOut,
  MessageSquare,
} from "lucide-react";

import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import {
  useAuth,
} from "../context/AuthContext";

import vanTinLandLogo
  from "../assets/logo.png";


export default function AgentLayout() {

  const {
    user,
    logout,
  } =
    useAuth();


  const navigate =
    useNavigate();


  /* =====================================================
     LOGOUT
  ===================================================== */

  const handleLogout =
    async () => {

      try {

        await logout();

      } finally {

        navigate(
          "/",
          {
            replace: true,
          }
        );
      }
    };


  return (

    <>

      <style>
        {AGENT_LAYOUT_STYLES}
      </style>


      <div className="role-layout agent-role-layout">

        {/* =================================================
            SIDEBAR
        ================================================= */}

        <aside className="role-sidebar agent-sidebar">

          {/* ===============================================
              BRAND
          =============================================== */}

          <Link
            to="/agent"
            className="role-brand agent-brand"
          >

            <div className="agent-brand-logo-wrap">

              <img
                src={
                  vanTinLandLogo
                }
                alt="VẠN TÍNH LAND"
                className="agent-brand-logo"
              />

            </div>


            <div className="agent-brand-text">

              <strong>
                VẠN TÍNH LAND
              </strong>


              <span>
                Agent Workspace
              </span>

            </div>

          </Link>


          {/* ===============================================
              MENU TITLE
          =============================================== */}

          <div className="agent-menu-title">

            <span>
              QUẢN LÝ
            </span>

          </div>


          {/* ===============================================
              MENU
          =============================================== */}

          <nav className="role-nav agent-nav">

            <NavLink
              to="/agent"
              end
              className={
                (
                  {
                    isActive,
                  }
                ) =>
                  isActive
                    ? "active"
                    : ""
              }
            >

              <span className="agent-nav-icon">

                <Home />

              </span>


              <span className="agent-nav-label">
                Tổng quan
              </span>

            </NavLink>


            <NavLink
              to="/agent/properties"
              className={
                (
                  {
                    isActive,
                  }
                ) =>
                  isActive
                    ? "active"
                    : ""
              }
            >

              <span className="agent-nav-icon">

                <House />

              </span>


              <span className="agent-nav-label">
                Bất động sản
              </span>

            </NavLink>


            <NavLink
              to="/agent/projects"
              className={
                (
                  {
                    isActive,
                  }
                ) =>
                  isActive
                    ? "active"
                    : ""
              }
            >

              <span className="agent-nav-icon">

                <Building2 />

              </span>


              <span className="agent-nav-label">
                Dự án
              </span>

            </NavLink>


            <NavLink
              to="/agent/consignments"
              className={
                (
                  {
                    isActive,
                  }
                ) =>
                  isActive
                    ? "active"
                    : ""
              }
            >

              <span className="agent-nav-icon">

                <ClipboardList />

              </span>


              <span className="agent-nav-label">
                Ký gửi khách hàng
              </span>

            </NavLink>


            <NavLink
              to="/agent/inquiries"
              className={
                (
                  {
                    isActive,
                  }
                ) =>
                  isActive
                    ? "active"
                    : ""
              }
            >

              <span className="agent-nav-icon">

                <MessageSquare />

              </span>


              <span className="agent-nav-label">
                Yêu cầu tư vấn
              </span>

            </NavLink>

          </nav>


          {/* ===============================================
              SIDEBAR BOTTOM
          =============================================== */}

          <div className="role-sidebar-bottom agent-sidebar-bottom">

            <div className="agent-sidebar-user">

              <div className="agent-sidebar-avatar">

                {
                  getInitial(
                    user?.fullName
                  )
                }

              </div>


              <div className="agent-sidebar-user-info">

                <strong>

                  {
                    user?.fullName
                    ||
                    "Agent"
                  }

                </strong>


                <span>

                  Nhân viên môi giới

                </span>

              </div>

            </div>


            <button
              type="button"
              className="agent-logout-button"
              onClick={
                handleLogout
              }
            >

              <LogOut />

              <span>
                Đăng xuất
              </span>

            </button>

          </div>

        </aside>


        {/* =================================================
            MAIN
        ================================================= */}

        <div className="role-main agent-main">

          {/* ===============================================
              TOPBAR
          =============================================== */}

          <header className="role-topbar agent-topbar">

            <div className="agent-topbar-heading">

              <span>
                KHU VỰC MÔI GIỚI
              </span>


              <strong>

                Xin chào,{" "}

                {
                  user?.fullName
                  ||
                  "Agent"
                }

              </strong>

            </div>


            <div className="role-user agent-topbar-user">

              <div className="role-avatar agent-topbar-avatar">

                {
                  getInitial(
                    user?.fullName
                  )
                }

              </div>


              <div className="agent-topbar-user-info">

                <strong>

                  {
                    user?.fullName
                    ||
                    "Agent"
                  }

                </strong>


                <span>

                  Agent VẠN TÍNH LAND

                </span>

              </div>

            </div>

          </header>


          {/* ===============================================
              CHILD ROUTES
          =============================================== */}

          <main className="role-content agent-content">

            <Outlet />

          </main>

        </div>

      </div>

    </>
  );
}


/* =====================================================
   GET INITIAL
===================================================== */

function getInitial(
  name
) {

  return (
    name
      ?.trim()
      ?.charAt(0)
      ?.toUpperCase()
    ||
    "A"
  );
}


/* =====================================================
   STYLES
===================================================== */

const AGENT_LAYOUT_STYLES = `

/* =====================================================
   ROOT
===================================================== */

.agent-role-layout {

  --agent-red:
    #d71920;

  --agent-red-dark:
    #b10e15;

  --agent-red-deep:
    #8f0d13;

  --agent-red-soft:
    #fff1f2;

  --agent-red-softer:
    #fff8f8;

  --agent-red-border:
    #efcfd2;

  --agent-dark:
    #252525;

  --agent-text:
    #525252;

  --agent-muted:
    #888888;

  --agent-border:
    #e8e8e8;

  --agent-bg:
    #f8f8f8;

  min-height:
    100vh;

  display:
    flex;

  background:
    var(--agent-bg);
}


/* =====================================================
   SIDEBAR
===================================================== */

.agent-sidebar {

  position:
    sticky;

  top:
    0;

  width:
    268px;

  min-width:
    268px;

  height:
    100vh;

  display:
    flex;

  flex-direction:
    column;

  overflow:
    hidden;

  border-right:
    1px solid
    #ebebeb;

  background:
    #ffffff;

  box-shadow:
    8px 0 30px
    rgba(
      40,
      28,
      29,
      .035
    );

  z-index:
    50;
}


/* =====================================================
   BRAND
===================================================== */

.agent-brand {

  position:
    relative;

  min-height:
    112px;

  display:
    flex;

  align-items:
    center;

  gap:
    14px;

  padding:
    18px 20px;

  color:
    inherit;

  text-decoration:
    none;

  background:
    linear-gradient(
      135deg,
      #ffffff 0%,
      #ffffff 66%,
      #fff8f8 100%
    );
}


.agent-brand::after {

  content:
    "";

  position:
    absolute;

  width:
    115px;

  height:
    115px;

  right:
    -55px;

  top:
    -58px;

  border:
    22px solid
    rgba(
      215,
      25,
      32,
      .03
    );

  border-radius:
    50%;

  pointer-events:
    none;
}


.agent-brand-logo-wrap {

  position:
    relative;

  z-index:
    2;

  width:
    68px;

  height:
    68px;

  flex-shrink:
    0;

  display:
    grid;

  place-items:
    center;

  padding:
    5px;

  box-sizing:
    border-box;

  border:
    1px solid
    #efd5d7;

  border-radius:
    17px;

  background:
    #ffffff;

  box-shadow:
    0 8px 22px
    rgba(
      79,
      24,
      27,
      .09
    );

  transition:
    transform .2s ease,
    box-shadow .2s ease;
}


.agent-brand:hover
.agent-brand-logo-wrap {

  transform:
    translateY(-1px);

  box-shadow:
    0 11px 25px
    rgba(
      79,
      24,
      27,
      .13
    );
}


.agent-brand-logo {

  width:
    100%;

  height:
    100%;

  display:
    block;

  object-fit:
    contain;
}


.agent-brand-text {

  position:
    relative;

  z-index:
    2;

  min-width:
    0;
}


.agent-brand-text strong {

  display:
    block;

  color:
    #2e2e2e;

  font-size:
    16px;

  font-weight:
    900;

  line-height:
    1.25;

  letter-spacing:
    -.025em;
}


.agent-brand-text span {

  display:
    block;

  margin-top:
    5px;

  color:
    var(--agent-red);

  font-size:
    8px;

  font-weight:
    900;

  letter-spacing:
    .12em;

  text-transform:
    uppercase;
}


/* =====================================================
   MENU TITLE
===================================================== */

.agent-menu-title {

  padding:
    16px
    20px
    8px;
}


.agent-menu-title span {

  color:
    #aaaaaa;

  font-size:
    8px;

  font-weight:
    900;

  letter-spacing:
    .16em;
}


/* =====================================================
   NAVIGATION
===================================================== */

.agent-nav {

  display:
    flex;

  flex-direction:
    column;

  gap:
    5px;

  padding:
    0
    12px;
}


.agent-nav > a {

  position:
    relative;

  min-height:
    48px;

  display:
    flex;

  align-items:
    center;

  gap:
    11px;

  padding:
    0
    12px;

  border:
    1px solid
    transparent;

  border-radius:
    10px;

  color:
    #707070;

  font-size:
    11px;

  font-weight:
    750;

  text-decoration:
    none;

  transition:
    color .18s ease,
    background .18s ease,
    border-color .18s ease,
    transform .18s ease,
    box-shadow .18s ease;
}


.agent-nav > a::after {

  content:
    "";

  position:
    absolute;

  right:
    0;

  top:
    11px;

  bottom:
    11px;

  width:
    3px;

  border-radius:
    999px;

  background:
    var(--agent-red);

  opacity:
    0;

  transform:
    scaleY(.35);

  transition:
    opacity .18s ease,
    transform .18s ease;
}


.agent-nav > a:hover {

  transform:
    translateX(2px);

  border-color:
    #efdddd;

  background:
    var(--agent-red-softer);

  color:
    var(--agent-red);
}


.agent-nav > a.active {

  border-color:
    #efcfd2;

  background:
    linear-gradient(
      90deg,
      #fff1f2 0%,
      #fff8f8 100%
    );

  color:
    var(--agent-red);

  box-shadow:
    0 5px 14px
    rgba(
      215,
      25,
      32,
      .07
    );
}


.agent-nav > a.active::after {

  opacity:
    1;

  transform:
    scaleY(1);
}


/* =====================================================
   NAV ICON
===================================================== */

.agent-nav-icon {

  width:
    32px;

  height:
    32px;

  flex-shrink:
    0;

  display:
    grid;

  place-items:
    center;

  border:
    1px solid
    #eeeeee;

  border-radius:
    8px;

  background:
    #fafafa;

  color:
    #8b8b8b;

  transition:
    color .18s ease,
    background .18s ease,
    border-color .18s ease,
    transform .18s ease;
}


.agent-nav-icon svg {

  width:
    17px;

  height:
    17px;

  stroke-width:
    2;
}


.agent-nav > a:hover
.agent-nav-icon {

  border-color:
    #efcfd2;

  background:
    var(--agent-red-soft);

  color:
    var(--agent-red);
}


.agent-nav > a.active
.agent-nav-icon {

  border-color:
    var(--agent-red);

  background:
    var(--agent-red);

  color:
    #ffffff;

  box-shadow:
    0 5px 12px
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

.agent-sidebar-bottom {

  margin-top:
    auto;

  padding:
    14px
    12px
    15px;

  border-top:
    1px solid
    #eeeeee;

  background:
    linear-gradient(
      180deg,
      #ffffff,
      #fffafa
    );
}


/* =====================================================
   SIDEBAR USER
===================================================== */

.agent-sidebar-user {

  display:
    flex;

  align-items:
    center;

  gap:
    10px;

  margin-bottom:
    9px;

  padding:
    10px;

  border:
    1px solid
    #eeeeee;

  border-radius:
    10px;

  background:
    #ffffff;
}


.agent-sidebar-avatar {

  width:
    38px;

  height:
    38px;

  flex-shrink:
    0;

  display:
    grid;

  place-items:
    center;

  border-radius:
    10px;

  background:
    linear-gradient(
      135deg,
      #e2232b,
      var(--agent-red-dark)
    );

  color:
    #ffffff;

  font-size:
    12px;

  font-weight:
    900;

  box-shadow:
    0 5px 12px
    rgba(
      215,
      25,
      32,
      .15
    );
}


.agent-sidebar-user-info {

  min-width:
    0;
}


.agent-sidebar-user-info strong {

  display:
    block;

  overflow:
    hidden;

  color:
    #424242;

  font-size:
    10.5px;

  font-weight:
    850;

  white-space:
    nowrap;

  text-overflow:
    ellipsis;
}


.agent-sidebar-user-info span {

  display:
    block;

  margin-top:
    3px;

  color:
    #999999;

  font-size:
    8px;
}


/* =====================================================
   LOGOUT
===================================================== */

.agent-logout-button {

  width:
    100%;

  min-height:
    40px;

  display:
    flex;

  align-items:
    center;

  justify-content:
    flex-start;

  gap:
    9px;

  padding:
    0
    11px;

  border:
    1px solid
    #efcfd2;

  border-radius:
    9px;

  background:
    #ffffff;

  color:
    #b01820;

  font-family:
    inherit;

  font-size:
    9.5px;

  font-weight:
    800;

  cursor:
    pointer;

  transition:
    color .18s ease,
    border-color .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.agent-logout-button svg {

  width:
    16px;

  height:
    16px;
}


.agent-logout-button:hover {

  border-color:
    var(--agent-red);

  background:
    var(--agent-red);

  color:
    #ffffff;

  box-shadow:
    0 6px 14px
    rgba(
      215,
      25,
      32,
      .14
    );
}


/* =====================================================
   MAIN
===================================================== */

.agent-main {

  min-width:
    0;

  flex:
    1;

  background:
    #f8f8f8;
}


/* =====================================================
   TOPBAR
===================================================== */

.agent-topbar {

  position:
    sticky;

  top:
    0;

  z-index:
    40;

  min-height:
    72px;

  display:
    flex;

  align-items:
    center;

  justify-content:
    space-between;

  gap:
    25px;

  padding:
    0
    28px;

  border-bottom:
    1px solid
    #ebebeb;

  background:
    rgba(
      255,
      255,
      255,
      .96
    );

  backdrop-filter:
    blur(
      12px
    );

  box-shadow:
    0 3px 16px
    rgba(
      35,
      25,
      25,
      .03
    );
}


.agent-topbar-heading span {

  display:
    block;

  margin-bottom:
    3px;

  color:
    var(--agent-red);

  font-size:
    8px;

  font-weight:
    900;

  letter-spacing:
    .13em;
}


.agent-topbar-heading strong {

  display:
    block;

  color:
    #383838;

  font-size:
    13px;

  font-weight:
    850;
}


/* =====================================================
   TOPBAR USER
===================================================== */

.agent-topbar-user {

  display:
    flex;

  align-items:
    center;

  gap:
    9px;

  padding:
    6px
    9px;

  border:
    1px solid
    #eeeeee;

  border-radius:
    10px;

  background:
    #ffffff;
}


.agent-topbar-avatar {

  width:
    36px;

  height:
    36px;

  display:
    grid;

  place-items:
    center;

  flex-shrink:
    0;

  border-radius:
    9px;

  background:
    var(--agent-red-soft);

  color:
    var(--agent-red);

  font-size:
    11px;

  font-weight:
    900;
}


.agent-topbar-user-info {

  min-width:
    0;
}


.agent-topbar-user-info strong {

  display:
    block;

  max-width:
    180px;

  overflow:
    hidden;

  color:
    #454545;

  font-size:
    10px;

  font-weight:
    850;

  white-space:
    nowrap;

  text-overflow:
    ellipsis;
}


.agent-topbar-user-info span {

  display:
    block;

  margin-top:
    2px;

  color:
    #999999;

  font-size:
    7.5px;
}


/* =====================================================
   CONTENT
===================================================== */

.agent-content {

  padding:
    24px
    28px
    32px;
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width:
    1100px
) {

  .agent-sidebar {

    width:
      225px;

    min-width:
      225px;
  }


  .agent-brand-text strong {

    font-size:
      14px;
  }


  .agent-brand-logo-wrap {

    width:
      56px;

    height:
      56px;
  }
}


@media (
  max-width:
    820px
) {

  .agent-role-layout {

    display:
      block;
  }


  .agent-sidebar {

    position:
      relative;

    width:
      100%;

    min-width:
      0;

    height:
      auto;

    border-right:
      0;

    border-bottom:
      1px solid
      #ebebeb;
  }


  .agent-brand {

    min-height:
      auto;
  }


  .agent-nav {

    display:
      grid;

    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );

    padding-bottom:
      13px;
  }


  .agent-menu-title {

    padding-top:
      13px;
  }


  .agent-sidebar-bottom {

    display:
      none;
  }


  .agent-topbar {

    position:
      relative;
  }


  .agent-content {

    padding:
      20px;
  }
}


@media (
  max-width:
    520px
) {

  .agent-brand-logo-wrap {

    width:
      52px;

    height:
      52px;
  }


  .agent-nav {

    grid-template-columns:
      1fr;
  }


  .agent-topbar {

    min-height:
      64px;

    padding:
      0
      16px;
  }


  .agent-topbar-user-info {

    display:
      none;
  }


  .agent-content {

    padding:
      16px;
  }
}

`;