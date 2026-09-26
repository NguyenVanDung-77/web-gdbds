import http from "./http";

export const authApi = {

  register(data) {
    return http.post(
      "/auth/register",
      data
    );
  },

  login(data) {
    return http.post(
      "/auth/login",
      data
    );
  },

  logout() {
    return http.post(
      "/auth/logout"
    );
  },

  getMe() {
    return http.get(
      "/users/me"
    );
  },

  changePassword(data) {
    return http.put(
      "/users/change-password",
      data
    );
  },

};