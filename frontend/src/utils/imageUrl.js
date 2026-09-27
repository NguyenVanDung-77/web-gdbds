const API_BASE_URL =
  (
    import.meta.env.VITE_API_BASE_URL
    || "/api"
  )
    .trim()
    .replace(/\/+$/, "");


function getBackendOrigin() {

  if (
    !API_BASE_URL
    ||
    !/^https?:\/\//i.test(
      API_BASE_URL
    )
  ) {

    return "";
  }


  try {

    const url =
      new URL(
        API_BASE_URL
      );

    return url.origin;

  } catch {

    return "";
  }
}


export function resolveImageUrl(
  value
) {

  if (!value) {
    return "";
  }


  const imageUrl =
    String(value)
      .trim();


  if (!imageUrl) {
    return "";
  }


  /*
   * Cloudinary hoặc URL online đầy đủ.
   */
  if (
    /^https?:\/\//i.test(
      imageUrl
    )
    ||
    imageUrl.startsWith("//")
    ||
    imageUrl.startsWith("data:")
    ||
    imageUrl.startsWith("blob:")
  ) {

    return imageUrl;
  }


  /*
   * Ảnh local cũ trong DB.
   *
   * Localhost:
   * /uploads/... vẫn đi qua Vite proxy.
   *
   * Render:
   * chuyển thành:
   * https://gdbds-backend.onrender.com/uploads/...
   */
  if (
    imageUrl.startsWith(
      "/uploads/"
    )
  ) {

    const backendOrigin =
      getBackendOrigin();


    if (backendOrigin) {

      return (
        backendOrigin
        + imageUrl
      );
    }


    return imageUrl;
  }


  /*
   * Hỗ trợ trường hợp DB lưu:
   * uploads/...
   */
  if (
    imageUrl.startsWith(
      "uploads/"
    )
  ) {

    return resolveImageUrl(
      "/"
      + imageUrl
    );
  }


  return imageUrl;
}