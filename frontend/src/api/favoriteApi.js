import http from "./http";

export const favoriteApi = {

  getAll() {
    return http.get(
      "/favorites"
    );
  },

  add(propertyId) {
    return http.post(
      `/favorites/${propertyId}`
    );
  },

  remove(propertyId) {
    return http.delete(
      `/favorites/${propertyId}`
    );
  },

  check(propertyId) {
    return http.get(
      `/favorites/check/${propertyId}`
    );
  },

};