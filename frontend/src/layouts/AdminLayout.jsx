import {
  NavLink,
  Outlet,
  Link,
} from "react-router-dom";

import {
  Building2,
  LayoutDashboard,
  Users,
  ArrowLeft,
} from "lucide-react";

import {
  useAuth,
} from "../context/AuthContext";


export default function AdminLayout() {

  const {
    user,
  } =
    useAuth();


  return (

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

          <Building2
            size={26}
          />


          <div>

            <strong>
              GDBDS
            </strong>

            <span>
              ADMIN
            </span>

          </div>

        </Link>


        {/* =======================================
            MENU
        ======================================= */}

        <nav className="admin-nav">

          {/* DASHBOARD */}

          <NavLink
            to="/admin"
            end
          >

            <LayoutDashboard />

            Dashboard

          </NavLink>


          {/* USERS */}

          <NavLink
            to="/admin/users"
          >

            <Users />

            Người dùng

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


            <div>

              <strong>

                {
                  user?.fullName
                  ||
                  "Administrator"
                }

              </strong>


              <span>

                Administrator

              </span>

            </div>

          </div>


          {/* BACK WEBSITE */}

          <Link
            to="/"
            className="back-site"
          >

            <ArrowLeft
              size={17}
            />

            Về website

          </Link>

        </div>

      </aside>


      {/* =========================================
          CONTENT
      ========================================= */}

      <div className="admin-content">

        <Outlet />

      </div>

    </div>
  );
}