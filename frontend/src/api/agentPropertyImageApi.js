import http from "./http";


export const agentPropertyImageApi = {

  // =====================================================
  // LẤY TOÀN BỘ ẢNH CỦA BĐS
  // =====================================================

  getAll(propertyId) {

    return http.get(
      `/agent/properties/${propertyId}/images`
    );
  },


  // =====================================================
  // THÊM ẢNH BẰNG URL
  // =====================================================

  add(propertyId, data) {

    return http.post(
      `/agent/properties/${propertyId}/images`,
      data
    );
  },


  // =====================================================
  // UPLOAD NHIỀU ẢNH TỪ MÁY
  // =====================================================

  upload(propertyId, files) {

    const formData =
      new FormData();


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


    return http.post(
      `/agent/properties/${propertyId}/images/upload`,
      formData
    );
  },


  // =====================================================
  // CẬP NHẬT ẢNH
  //
  // data:
  // {
  //   imageUrl,
  //   altText,
  //   sortOrder,
  //   primary
  // }
  // =====================================================

  update(
    propertyId,
    imageId,
    data
  ) {

    return http.put(
      `/agent/properties/${propertyId}/images/${imageId}`,
      data
    );
  },


  // =====================================================
  // ĐẶT ẢNH ĐẠI DIỆN
  // =====================================================

  setPrimary(
    propertyId,
    image
  ) {

    return http.put(
      `/agent/properties/${propertyId}/images/${image.id}`,
      {
        imageUrl:
          image.imageUrl,

        altText:
          image.altText
          || null,

        sortOrder:
          image.sortOrder
          ?? 0,

        primary:
          true,
      }
    );
  },


  // =====================================================
  // XÓA ẢNH
  // =====================================================

  remove(
    propertyId,
    imageId
  ) {

    return http.delete(
      `/agent/properties/${propertyId}/images/${imageId}`
    );
  },
};