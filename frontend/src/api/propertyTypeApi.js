import http from "./http";

export const propertyTypeApi = {

  getAll() {
    return http.get(
      "/property-types"
    );
  },

};