
const API_BASE_URL =

  (
    import.meta.env.VITE_API_BASE_URL
    || "/api"
  )

    .trim()

    .replace(/\/+$/, "");

function getBackendOrigin() {

  try {

    return new URL(

      API_BASE_URL,

      window.location.origin

    ).origin;

  } catch {

    return window.location.origin;
  }
}

export function resolveImageUrl(value) {

  if (
    typeof value !== "string"
    || !value.trim()
  ) {
    return "";
  }

  let imageUrl = value.trim();

  // Chỉ cho phép data URL của ảnh raster.

  if (
    /^data:image\/(?:png|jpeg|webp|gif);base64,/i
      .test(imageUrl)
  ) {

    return imageUrl;
  }

  // Cho phép blob phục vụ preview ảnh local.

  if (imageUrl.startsWith("blob:")) {

    try {

      const url = new URL(imageUrl);

      return url.origin === window.location.origin

        ? url.href

        : "";

    } catch {

      return "";
    }
  }

  if (imageUrl.startsWith("uploads/")) {

    imageUrl = "/" + imageUrl;
  }

  // Ảnh trong Backend.

  if (imageUrl.startsWith("/uploads/")) {

    try {

      const backendOrigin =
        getBackendOrigin();

      const url = new URL(

        imageUrl,

        backendOrigin
      );

      if (

        url.origin !== backendOrigin

        || !url.pathname.startsWith("/uploads/")
      ) {

        return "";
      }

      return url.href;

    } catch {

      return "";
    }
  }

  // Ảnh thuộc tài nguyên Frontend.

  if (
    imageUrl.startsWith("/")
    && !imageUrl.startsWith("//")
  ) {

    try {

      const url = new URL(

        imageUrl,

        window.location.origin
      );

      return url.origin === window.location.origin

        ? url.href

        : "";

    } catch {

      return "";
    }
  }

  // Ảnh HTTPS bên ngoài.

  try {

    const url = new URL(imageUrl);

    if (url.username || url.password) {

      return "";
    }

    if (url.protocol === "https:") {

      return url.href;
    }

    // Chỉ cho phép HTTP local khi phát triển.

    if (

      import.meta.env.DEV

      && url.protocol === "http:"

      && (
        url.hostname === "localhost"
        || url.hostname === "127.0.0.1"
      )
    ) {

      return url.href;
    }

    return "";

  } catch {

    return "";
  }
}
