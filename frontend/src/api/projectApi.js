import http from "./http";

export const projectApi = {

  getAll() {
    return http.get(
      "/projects"
    );
  },

  getBySlug(slug) {
    return http.get(
      `/projects/${slug}`
    );
  },

};