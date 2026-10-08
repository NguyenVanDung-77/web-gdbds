import http from "./http";


export const projectApi = {

  // =====================================================
  // PUBLIC - DANH SÁCH DỰ ÁN
  //
  // GET /api/projects
  // =====================================================

  getAll() {
    return http.get(
      "/projects"
    );
  },


  // =====================================================
  // PUBLIC - CHI TIẾT DỰ ÁN THEO SLUG
  //
  // GET /api/projects/{slug}
  // =====================================================

  getBySlug(slug) {
    return http.get(
      `/projects/${slug}`
    );
  },


  // =====================================================
  // PUBLIC - TẤT CẢ ẢNH CỦA DỰ ÁN
  //
  // GET /api/projects/{projectId}/images
  //
  // Bao gồm:
  // COVER
  // OVERVIEW
  // FLOOR_PLAN
  // GALLERY
  // =====================================================

  getImages(projectId) {
    return http.get(
      `/projects/${projectId}/images`
    );
  },


  // =====================================================
  // PUBLIC - ẢNH THEO LOẠI
  //
  // imageType:
  //
  // COVER
  // OVERVIEW
  // FLOOR_PLAN
  // GALLERY
  //
  // GET
  // /api/projects/{projectId}/images/type/{imageType}
  // =====================================================

  getImagesByType(
    projectId,
    imageType
  ) {

    return http.get(
      `/projects/${projectId}/images/type/${imageType}`
    );
  },

};