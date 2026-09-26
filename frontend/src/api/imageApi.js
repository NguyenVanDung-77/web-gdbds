import http from "./http";

export const imageApi = {

  getPropertyImages(propertyId) {

    return http.get(
      `/properties/${propertyId}/images`
    );
  },

  getProjectImages(projectId) {

    return http.get(
      `/projects/${projectId}/images`
    );
  },

};