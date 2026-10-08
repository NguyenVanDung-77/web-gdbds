import http from "./http";


export const agentPropertyApi = {

  // =====================================================
  // DANH SÁCH TẤT CẢ BẤT ĐỘNG SẢN
  //
  // GET /api/agent/properties
  // =====================================================

  getAll() {

    return http.get(
      "/agent/properties"
    );
  },


  // =====================================================
  // CHI TIẾT BẤT ĐỘNG SẢN THEO ID
  //
  // GET /api/agent/properties/{id}
  // =====================================================

  getById(id) {

    return http.get(
      `/agent/properties/${id}`
    );
  },


  // =====================================================
  // THÊM BẤT ĐỘNG SẢN
  //
  // POST /api/agent/properties
  //
  // data có thể chứa:
  //
  // {
  //   code,
  //   title,
  //   slug,
  //   projectId,
  //   propertyTypeId,
  //   transactionType,
  //   price,
  //   currency,
  //   priceNegotiable,
  //   area,
  //   bedrooms,
  //   bathrooms,
  //   floor,
  //   direction,
  //   balconyDirection,
  //   propertyView,
  //   furnitureStatus,
  //   legalStatus,
  //   status,
  //   description,
  //   featured,
  //   amenityIds
  // }
  //
  // projectId = null
  // -> BĐS không thuộc dự án.
  //
  // projectId = 5
  // -> BĐS thuộc dự án ID 5.
  // =====================================================

  create(data) {

    return http.post(
      "/agent/properties",
      data
    );
  },


  // =====================================================
  // CẬP NHẬT BẤT ĐỘNG SẢN
  //
  // PUT /api/agent/properties/{id}
  // =====================================================

  update(
    id,
    data
  ) {

    return http.put(
      `/agent/properties/${id}`,
      data
    );
  },


  // =====================================================
  // ẨN / SOFT DELETE BẤT ĐỘNG SẢN
  //
  // DELETE /api/agent/properties/{id}
  //
  // Backend không xóa record khỏi database.
  // =====================================================

  remove(id) {

    return http.delete(
      `/agent/properties/${id}`
    );
  },

};