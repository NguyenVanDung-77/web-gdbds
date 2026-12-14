
import axios from "axios";

import {
  getTurnstileToken,
} from "../utils/turnstile";

import {
  getAccessToken,
  clearAccessToken,
} from "../utils/authToken";

// ======================================================
// AXIOS INSTANCE
// ======================================================

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL
  || "/api";

const trustedApi = new URL(
  API_BASE_URL,
  window.location.origin
);

const trustedPath =
  trustedApi.pathname.replace(/\/+$/, "");

const http = axios.create({

  baseURL: API_BASE_URL,

  timeout: 60000,

  withCredentials: false,
});

// ======================================================
// CAPTCHA
// ======================================================

const protectedActions = new Map([

  ["/auth/register", "register"],

  ["/inquiries", "inquiry"],

  ["/consignments", "consignment"],

]);

const publicAuthPaths = new Set([

  "/auth/login",

  "/auth/register",

  "/auth/google",

]);

// ======================================================
// VALIDATE REQUEST DESTINATION
// ======================================================

function getTrustedRequestPath(config) {

  const target = new URL(

    http.getUri(config),

    window.location.origin
  );

  if (
    target.origin !== trustedApi.origin

    || target.username

    || target.password

    || !(
      target.pathname === trustedPath
      || target.pathname.startsWith(
        trustedPath + "/"
      )
    )
  ) {

    throw new Error(
      "Địa chỉ API không được phép"
    );
  }

  return target.pathname

    .slice(trustedPath.length)

    .replace(/\/+$/, "");
}

// ======================================================
// REQUEST INTERCEPTOR
// ======================================================

http.interceptors.request.use(

  async (config) => {

    const requestPath =
      getTrustedRequestPath(config);

    const method =
      (config.method || "GET")
        .toUpperCase();

    // CAPTCHA

    if (method === "POST") {

      const action =
        protectedActions.get(
          requestPath
        );

      if (action) {

        const captchaToken =
          await getTurnstileToken(
            action
          );

        config.headers.set(

          "X-Turnstile-Token",

          captchaToken
        );
      }
    }

    // JWT

    config.headers.delete(
      "Authorization"
    );

    const token =
      getAccessToken();

    if (
      token
      && !publicAuthPaths.has(
        requestPath
      )
    ) {

      config.headers.set(

        "Authorization",

        `Bearer ${token}`
      );
    }

    return config;
  },

  (error) =>
    Promise.reject(error)
);

// ======================================================
// RESPONSE INTERCEPTOR
// ======================================================

http.interceptors.response.use(

  (response) => response,

  (error) => {

    const status =
      error.response?.status;

    if (
      status === 401
      && error.config
    ) {

      const sentAuthorization =
        error.config.headers?.get?.(
          "Authorization"
        );

      const currentToken =
        getAccessToken();

      // Không xóa phiên mới nếu lỗi 401
      // đến từ một request sử dụng token cũ.

      if (
        currentToken
        && sentAuthorization
          === `Bearer ${currentToken}`
      ) {

        clearAccessToken();

        window.dispatchEvent(
          new Event("auth:unauthorized")
        );
      }
    }

    return Promise.reject(error);
  }
);

export default http;
