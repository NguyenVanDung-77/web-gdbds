import {
  ClipboardList,
  Home,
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


export default function AgentLayout() {

  const {
    user,
    logout,
  } =
    useAuth();


  const navigate =
    useNavigate();


  // =====================================================
  // LOGOUT
  // =====================================================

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

    <div className="role-layout">

      {/* ===============================================
          SIDEBAR
      =============================================== */}

      <aside className="role-sidebar agent-sidebar">

        {/* =============================================
            BRAND
        ============================================= */}

        <Link
          to="/agent"
          className="role-brand"
        >

          <div className="role-brand-logo">

            G

          </div>


          <div>

            <strong>

              GDBDS

            </strong>


            <span>

              AGENT

            </span>

          </div>

        </Link>


        {/* =============================================
            MENU
        ============================================= */}

        <nav className="role-nav">

          {/* ===========================================
              TỔNG QUAN
          =========================================== */}

          <NavLink
            to="/agent"
            end
          >

            <Home />

            Tổng quan

          </NavLink>


          {/* ===========================================
              KÝ GỬI
          =========================================== */}

          <NavLink
            to="/agent/consignments"
          >

            <ClipboardList />

            Ký gửi khách hàng

          </NavLink>


          {/* ===========================================
              YÊU CẦU TƯ VẤN
          =========================================== */}

          <NavLink
            to="/agent/inquiries"
          >

            <MessageSquare />

            Yêu cầu tư vấn

          </NavLink>

        </nav>


        {/* =============================================
            SIDEBAR BOTTOM
        ============================================= */}

        <div className="role-sidebar-bottom">

          {/* ===========================================
              VỀ WEBSITE
          =========================================== */}

          <Link
            to="/"
            className="role-website-link"
          >

            <Home />

            Về website

          </Link>


          {/* ===========================================
              ĐĂNG XUẤT
          =========================================== */}

          <button
            type="button"
            onClick={
              handleLogout
            }
          >

            <LogOut />

            Đăng xuất

          </button>

        </div>

      </aside>


      {/* ===============================================
          MAIN
      =============================================== */}

      <div className="role-main">

        {/* =============================================
            TOPBAR
        ============================================= */}

        <header className="role-topbar">

          <div>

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


          {/* ===========================================
              AGENT INFO
          =========================================== */}

          <div className="role-user">

            <div className="role-avatar">

              {
                getInitial(
                  user?.fullName
                )
              }

            </div>


            <div>

              <strong>

                {
                  user?.fullName
                  ||
                  "Agent"
                }

              </strong>


              <span>

                Agent

              </span>

            </div>

          </div>

        </header>


        {/* =============================================
            CHILD ROUTES
        ============================================= */}

        <main className="role-content">

          <Outlet />

        </main>

      </div>

    </div>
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