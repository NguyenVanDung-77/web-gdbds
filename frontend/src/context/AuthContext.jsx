
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { authApi } from "../api/authApi";

import {
  getAccessToken,
  setAccessToken,
  clearAccessToken,
} from "../utils/authToken";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [user, setUser] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const isAuthenticated =
    Boolean(user);

  const isAdmin =
    user?.role === "ADMIN";

  const isAgent =
    user?.role === "AGENT";

  // ====================================================
  // RESTORE LOGIN
  // ====================================================

  useEffect(() => {

    let active = true;

    async function initializeAuth() {

      const token =
        getAccessToken();

      if (!token) {

        setLoading(false);

        return;
      }

      try {

        const response =
          await authApi.getMe();

        if (
          active
          && getAccessToken() === token
        ) {

          setUser(response.data);
        }

      } catch (error) {

        if (
          active
          && getAccessToken() === token
        ) {

          if (
            error.response?.status === 401
          ) {

            clearAccessToken();
          }

          setUser(null);
        }

      } finally {

        if (active) {

          setLoading(false);
        }
      }
    }

    initializeAuth();

    return () => {

      active = false;
    };

  }, []);

  // ====================================================
  // HANDLE UNAUTHORIZED
  // ====================================================

  useEffect(() => {

    function handleUnauthorized() {

      clearAccessToken();

      setUser(null);
    }

    window.addEventListener(

      "auth:unauthorized",

      handleUnauthorized
    );

    return () => {

      window.removeEventListener(

        "auth:unauthorized",

        handleUnauthorized
      );
    };

  }, []);

  // ====================================================
  // LOGIN
  // ====================================================

  const login = async (

    email,

    password

  ) => {

    const response =
      await authApi.login({

        email,

        password,
      });

    const {

      accessToken,

      user,

    } = response.data;

    setAccessToken(accessToken);

    setUser(user);

    return user;
  };

  // ====================================================
  // REGISTER
  // ====================================================

  const register =
    async (formData) => {

      const response =
        await authApi.register(formData);

      return response.data;
    };

  // ====================================================
  // LOGOUT
  // ====================================================

  const logout = async () => {

    try {

      await authApi.logout();

    } catch {

      console.warn(
        "Không thể xác nhận đăng xuất tại máy chủ."
      );

    } finally {

      clearAccessToken();

      setUser(null);
    }
  };

  return (

    <AuthContext.Provider

      value={{

        user,

        loading,

        isAuthenticated,

        isAdmin,

        isAgent,

        login,

        register,

        logout,

        setUser,
      }}

    >

      {children}

    </AuthContext.Provider>
  );
}

export function useAuth() {

  const context =
    useContext(AuthContext);

  if (!context) {

    throw new Error(
      "useAuth phải được sử dụng bên trong AuthProvider"
    );
  }

  return context;
}
