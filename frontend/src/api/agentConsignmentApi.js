import http from "./http";


export const agentConsignmentApi = {

  getAll(status = "") {

    const params = {};

    if (status) {
      params.status = status;
    }

    return http.get(
      "/agent/consignments",
      {
        params,
      }
    );
  },


  getById(id) {

    return http.get(
      `/agent/consignments/${id}`
    );
  },


  claim(id) {

    return http.post(
      `/agent/consignments/${id}/claim`
    );
  },


  verify(id) {

    return http.post(
      `/agent/consignments/${id}/verify`
    );
  },


  // ================================================
  // ĐĂNG BẤT ĐỘNG SẢN
  // ================================================

  publish(id) {

    return http.post(
      `/agent/consignments/${id}/publish`
    );
  },


  reject(id) {

    return http.post(
      `/agent/consignments/${id}/reject`
    );
  },

};