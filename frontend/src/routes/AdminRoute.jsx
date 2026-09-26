import {
  Navigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function AdminRoute({
  children,
}) {

  const {
    loading,
    isAuthenticated,
    isAdmin,
  } = useAuth();

  if (loading) {

    return (
      <div className="page-loader">
        <div className="spinner" />
        <p>Đang kiểm tra quyền...</p>
      </div>
    );
  }

  if (!isAuthenticated) {

    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  if (!isAdmin) {

    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  return children;
}