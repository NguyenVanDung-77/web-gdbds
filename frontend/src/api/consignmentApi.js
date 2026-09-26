import http from "./http";


export const consignmentApi = {

  create(payload, images) {

    const formData =
      new FormData();


    // ==========================================
    // PHẦN JSON
    // Backend nhận:
    // @RequestPart("request")
    // ==========================================

    const requestBlob =
      new Blob(
        [
          JSON.stringify(
            payload
          ),
        ],
        {
          type: "application/json",
        }
      );


    formData.append(
      "request",
      requestBlob
    );


    // ==========================================
    // PHẦN ẢNH
    // Backend nhận:
    // @RequestPart("images")
    // ==========================================

    images.forEach(
      (file) => {

        formData.append(
          "images",
          file
        );
      }
    );


    // KHÔNG tự set Content-Type.
    // Browser/Axios sẽ tự tạo multipart boundary.

    return http.post(
      "/consignments",
      formData
    );
  },

};