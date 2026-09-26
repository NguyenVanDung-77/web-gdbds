import http from "./http";

export const propertyApi = {

  search(params = {}) {
    return http.get("/properties", {
      params,
    });
  },

  getBySlug(slug) {
    return http.get(
      `/properties/${slug}`
    );
  },

  getSimilar(slug, limit = 4) {
    return http.get(
      `/properties/${slug}/similar`,
      {
        params: {
          limit,
        },
      }
    );
  },

};