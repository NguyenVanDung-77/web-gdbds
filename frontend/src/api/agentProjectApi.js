import http from "./http";


export const agentProjectApi = {

  // =====================================================
  // PROJECT
  // =====================================================


  // =====================================================
  // LẤY TẤT CẢ DỰ ÁN
  //
  // GET /api/agent/projects
  //
  // Agent được xem cả:
  // - ACTIVE
  // - INACTIVE
  // =====================================================

  getAll() {

    return http.get(
      "/agent/projects"
    );
  },


  // =====================================================
  // LẤY CHI TIẾT DỰ ÁN THEO ID
  //
  // GET /api/agent/projects/{id}
  // =====================================================

  getById(id) {

    return http.get(
      `/agent/projects/${id}`
    );
  },


  // =====================================================
  // THÊM DỰ ÁN
  //
  // POST /api/agent/projects
  // =====================================================

  create(data) {

    return http.post(
      "/agent/projects",
      data
    );
  },


  // =====================================================
  // CẬP NHẬT DỰ ÁN
  //
  // PUT /api/agent/projects/{id}
  // =====================================================

  update(
    id,
    data
  ) {

    return http.put(
      `/agent/projects/${id}`,
      data
    );
  },


  // =====================================================
  // ẨN DỰ ÁN
  //
  // DELETE /api/agent/projects/{id}
  //
  // Đây là soft delete.
  //
  // Backend chỉ chuyển:
  //
  // ACTIVE
  //   ↓
  // INACTIVE
  //
  // Không xóa record khỏi database.
  // =====================================================

  deactivate(id) {

    return http.delete(
      `/agent/projects/${id}`
    );
  },


  // =====================================================
  // PROJECT IMAGES
  // =====================================================


  // =====================================================
  // LẤY TOÀN BỘ ẢNH CỦA DỰ ÁN
  //
  // GET
  // /api/agent/projects/{projectId}/images
  //
  // Bao gồm:
  // - COVER
  // - OVERVIEW
  // - FLOOR_PLAN
  // - GALLERY
  // =====================================================

  getImages(projectId) {

    return http.get(
      `/agent/projects/${projectId}/images`
    );
  },


  // =====================================================
  // LẤY ẢNH THEO LOẠI
  //
  // GET
  // /api/agent/projects/{projectId}/images/type/{imageType}
  //
  // imageType:
  // - COVER
  // - OVERVIEW
  // - FLOOR_PLAN
  // - GALLERY
  // =====================================================

  getImagesByType(
    projectId,
    imageType
  ) {

    return http.get(
      `/agent/projects/${projectId}/images/type/${imageType}`
    );
  },


  // =====================================================
  // UPLOAD ẢNH
  //
  // POST
  // /api/agent/projects/{projectId}/images/upload
  //
  // imageType:
  // - COVER
  // - OVERVIEW
  // - FLOOR_PLAN
  // - GALLERY
  //
  // files:
  // File[]
  // hoặc FileList
  // =====================================================

  uploadImages(
    projectId,
    imageType,
    files
  ) {

    const formData =
      new FormData();


    formData.append(
      "imageType",
      imageType
    );


    Array
      .from(
        files || []
      )
      .forEach(
        (file) => {

          formData.append(
            "files",
            file
          );
        }
      );


    // Không tự set Content-Type.
    //
    // Browser + Axios sẽ tự tạo:
    // multipart/form-data
    // kèm boundary chính xác.

    return http.post(
      `/agent/projects/${projectId}/images/upload`,
      formData
    );
  },


  // =====================================================
  // CẬP NHẬT METADATA ẢNH
  //
  // PATCH
  // /api/agent/projects/{projectId}/images/{imageId}
  //
  // data có thể chứa:
  //
  // {
  //   imageType,
  //   altText,
  //   sortOrder,
  //   primary
  // }
  //
  // Field nào không truyền thì không cập nhật.
  // =====================================================

  updateImageMetadata(
    projectId,
    imageId,
    data = {}
  ) {

    const params = {};


    if (
      data.imageType
      !== undefined
      &&
      data.imageType
      !== null
    ) {

      params.imageType =
        data.imageType;
    }


    if (
      data.altText
      !== undefined
      &&
      data.altText
      !== null
    ) {

      params.altText =
        data.altText;
    }


    if (
      data.sortOrder
      !== undefined
      &&
      data.sortOrder
      !== null
    ) {

      params.sortOrder =
        data.sortOrder;
    }


    if (
      data.primary
      !== undefined
      &&
      data.primary
      !== null
    ) {

      params.primary =
        data.primary;
    }


    return http.patch(
      `/agent/projects/${projectId}/images/${imageId}`,
      null,
      {
        params,
      }
    );
  },


  // =====================================================
  // XÓA ẢNH
  //
  // DELETE
  // /api/agent/projects/{projectId}/images/{imageId}
  // =====================================================

  deleteImage(
    projectId,
    imageId
  ) {

    return http.delete(
      `/agent/projects/${projectId}/images/${imageId}`
    );
  },

};