import {
  Navigate,
  useLocation,
} from "react-router-dom";

import {
  useAuth,
} from "../context/AuthContext";

import {
  getRoleHome,
} from "../utils/roleNavigation";

export default function RoleRoute({
  allowedRoles = [],
  children,
}) {

  const {
    user,
    loading,
    isAuthenticated,
  } = useAuth();

  const location =
    useLocation();

  if (loading) {

    return (

      <div className="page-loader-inline">

        <div className="spinner" />

        <p>
          Đang kiểm tra quyền truy cập...
        </p>

      </div>
    );
  }

  /*
   * Chưa login
   */
  if (!isAuthenticated) {

    return (

      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
        }}
      />
    );
  }

  const role =
    user?.role;

  /*
   * Login rồi nhưng không đúng Role.
   *
   * Ví dụ:
   * USER nhập /admin
   * -> tự chuyển /user.
   */
  if (
    !allowedRoles.includes(
      role
    )
  ) {

    return (

      <Navigate
        to={
          getRoleHome(role)
        }
        replace
      />
    );
  }

  return children;
}