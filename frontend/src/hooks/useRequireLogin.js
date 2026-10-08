
import { useCallback } from "react";
import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  useAuth,
} from "../context/AuthContext";

// =====================================================
// KIEM TRA DANG NHAP TRUOC KHI THUC HIEN HANH DONG
// =====================================================

export default function useRequireLogin() {
  const {
    isAuthenticated,
    loading,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  // ===================================================
  // REQUIRE LOGIN
  //
  // Tra ve:
  // true  -> da dang nhap, duoc tiep tuc
  // false -> chua dang nhap, chuyen den Login
  // ===================================================

  const requireLogin = useCallback(
    (options = {}) => {
      // Dang kiem tra phien dang nhap
      if (loading) {
        return false;
      }

      // Da dang nhap
      if (isAuthenticated) {
        return true;
      }

      // Dia chi mac dinh: trang hien tai
      let returnTo = {
        pathname: location.pathname,
        search: location.search,
        hash: location.hash,
      };

      // Co the chi dinh trang can quay lai.
      // Chi chap nhan duong dan noi bo.
      const requestedPath = options.returnTo;

      if (
        typeof requestedPath === "string" &&
        requestedPath.startsWith("/") &&
        !requestedPath.startsWith("//")
      ) {
        returnTo = requestedPath;
      }

      // Chua dang nhap: mo Login
      navigate("/login", {
        state: {
          from: returnTo,
          message:
            "Vui lòng đăng nhập để tiếp tục sử dụng chức năng này.",
        },
      });

      return false;
    },
    [
      isAuthenticated,
      loading,
      navigate,
      location.pathname,
      location.search,
      location.hash,
    ]
  );

  return {
    requireLogin,
    isAuthenticated,
    authLoading: loading,
  };
}
