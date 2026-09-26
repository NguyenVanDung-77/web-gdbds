import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { authApi } from "../api/authApi";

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

  // =====================================
  // RESTORE LOGIN
  // =====================================

  useEffect(() => {

    const initializeAuth =
      async () => {

        const token =
          localStorage.getItem(
            "accessToken"
          );

        if (!token) {
          setLoading(false);
          return;
        }

        try {

          const response =
            await authApi.getMe();

          setUser(
            response.data
          );

        } catch (error) {

          localStorage.removeItem(
            "accessToken"
          );

          setUser(null);

        } finally {

          setLoading(false);
        }
      };

    initializeAuth();

  }, []);

  // =====================================
  // LISTEN 401
  // =====================================

  useEffect(() => {

    const handleUnauthorized =
      () => {

        localStorage.removeItem(
          "accessToken"
        );

        setUser(null);
      };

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

  // =====================================
  // LOGIN
  // =====================================

  const login =
  async (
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
    } =
      response.data;

    localStorage.setItem(
      "accessToken",
      accessToken
    );

    setUser(user);

    return user;
  };
  // =====================================
  // REGISTER
  // =====================================

  const register =
    async (formData) => {

      const response =
        await authApi.register(
          formData
        );

      return response.data;
    };

  // =====================================
  // LOGOUT
  // =====================================

  const logout =
    async () => {

      try {

        await authApi.logout();

      } catch (error) {

        console.error(
          "Logout request failed",
          error
        );

      } finally {

        localStorage.removeItem(
          "accessToken"
        );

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