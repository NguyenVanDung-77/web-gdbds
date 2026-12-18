import {
  Heart,
  Home,
  LogOut,
  MessageSquare,
  Send,
  UserRound,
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

export default function UserLayout() {

  const {
    user,
    logout,
  } =
    useAuth();

  const navigate =
    useNavigate();

  const handleLogout =
    async () => {

      await logout();

      navigate(
        "/",
        {
          replace: true,
        }
      );
    };

  return (

    <div className="role-layout">

      {/* SIDEBAR */}

      <aside className="role-sidebar user-sidebar">

        <Link
          to="/user"
          className="role-brand"
        >

          <div className="role-brand-logo">
            G
          </div>

          <div>

            <strong>
              VẠN TÍNH LAND
            </strong>

            <span>
              USER
            </span>

          </div>

        </Link>


        <nav className="role-nav">

          <NavLink
            to="/user"
            end
          >
            <Home />
            Tổng quan
          </NavLink>

          <NavLink
            to="/user/favorites"
          >
            <Heart />
            BĐS yêu thích
          </NavLink>

          <NavLink
            to="/user/inquiries"
          >
            <MessageSquare />
            Yêu cầu tư vấn
          </NavLink>

          <NavLink
            to="/user/consignments"
          >
            <Send />
            Ký gửi của tôi
          </NavLink>

          <NavLink
            to="/user/profile"
          >
            <UserRound />
            Hồ sơ cá nhân
          </NavLink>

        </nav>


        <div className="role-sidebar-bottom">

          <Link
            to="/"
            className="role-website-link"
          >
            Xem website
          </Link>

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


      {/* MAIN */}

      <div className="role-main">

        <header className="role-topbar">

          <div>

            <span>
              Tài khoản khách hàng
            </span>

            <strong>
              Xin chào, {user?.fullName}
            </strong>

          </div>

          <div className="role-user">

            <div className="role-avatar">

              {getInitial(
                user?.fullName
              )}

            </div>

            <div>

              <strong>
                {user?.fullName}
              </strong>

              <span>
                Khách hàng
              </span>

            </div>

          </div>

        </header>

        <main className="role-content">

          <Outlet />

        </main>

      </div>

    </div>
  );
}

function getInitial(name) {

  return (
    name
      ?.trim()
      ?.charAt(0)
      ?.toUpperCase()
    ||
    "U"
  );
}