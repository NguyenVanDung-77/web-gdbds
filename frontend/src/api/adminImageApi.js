import http from "./http";

function getConfig(type) {

  if (type === "property") {

    return {
      adminBase: "/admin/properties",
      publicBase: "/properties",
    };
  }

  if (type === "project") {

    return {
      adminBase: "/admin/projects",
      publicBase: "/projects",
    };
  }

  throw new Error(
    "Loại đối tượng không hợp lệ"
  );
}

export const adminImageApi = {

  getAdminImages(
    type,
    entityId
  ) {

    const config =
      getConfig(type);

    return http.get(
      `${config.adminBase}/${entityId}/images`
    );
  },

  getPublicImages(
    type,
    entityId
  ) {

    const config =
      getConfig(type);

    return http.get(
      `${config.publicBase}/${entityId}/images`
    );
  },

  uploadImages(
    type,
    entityId,
    files
  ) {

    const config =
      getConfig(type);

    const formData =
      new FormData();

    files.forEach(
      (file) => {

        formData.append(
          "files",
          file
        );
      }
    );

    return http.post(
      `${config.adminBase}/${entityId}/images/upload`,
      formData
    );
  },

  updateImage(
    type,
    entityId,
    imageId,
    data
  ) {

    const config =
      getConfig(type);

    return http.put(
      `${config.adminBase}/${entityId}/images/${imageId}`,
      data
    );
  },

  deleteImage(
    type,
    entityId,
    imageId
  ) {

    const config =
      getConfig(type);

    return http.delete(
      `${config.adminBase}/${entityId}/images/${imageId}`
    );
  },

};