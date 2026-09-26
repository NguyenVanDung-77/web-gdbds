import axios from "axios";

const http =
  axios.create({

    baseURL:
      import.meta.env
        .VITE_API_BASE_URL
      || "/api",
  });

http.interceptors.request.use(

  (config) => {

    const token =
      localStorage.getItem(
        "accessToken"
      );

    if (token) {

      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },

  (error) =>
    Promise.reject(error)
);

http.interceptors.response.use(

  (response) =>
    response,

  (error) => {

    const status =
      error.response?.status;

    const url =
      error.config?.url
      || "";

    const isLoginRequest =
      url.includes(
        "/auth/login"
      );

    const isRegisterRequest =
      url.includes(
        "/auth/register"
      );

    if (
      status === 401
      &&
      !isLoginRequest
      &&
      !isRegisterRequest
    ) {

      localStorage.removeItem(
        "accessToken"
      );

      window.dispatchEvent(
        new Event(
          "auth:unauthorized"
        )
      );
    }

    return Promise.reject(
      error
    );
  }
);

export default http;