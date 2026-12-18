import {
  useEffect,
  useState,
} from "react";

import {
  Building2,
} from "lucide-react";

import {
  imageApi,
} from "../../api/imageApi";

import {
  resolveImageUrl,
} from "../../utils/imageUrl";


export default function EntityCoverImage({
  type,
  entityId,
  alt = "",
  fallbackText = "Bất động sản",
}) {

  const [image, setImage] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [imageError, setImageError] =
    useState(false);


  useEffect(() => {

    let cancelled = false;


    const loadImage =
      async () => {

        try {

          setLoading(true);
          setImageError(false);

          let response;


          if (type === "project") {

            response =
              await imageApi
                .getProjectImages(
                  entityId
                );

          } else {

            response =
              await imageApi
                .getPropertyImages(
                  entityId
                );
          }


          if (cancelled) {
            return;
          }


          const images =
            Array.isArray(
              response.data
            )
              ? response.data
              : [];


          /*
           * Ưu tiên ảnh primary.
           * Nếu không có thì lấy
           * ảnh đầu tiên.
           */
          const coverImages = type === "project"
            ? images.filter((item) => item.imageType === "COVER" && resolveImageUrl(item.imageUrl))
            : [];
          const candidates = coverImages.length ? coverImages
            : images.filter((item) => resolveImageUrl(item.imageUrl));
          const primaryImage =
            candidates.find(
              (item) =>
                item.primary === true
            )
            ||
            candidates[0]
            ||
            null;


          setImage(
            primaryImage
          );


        } catch (error) {

          if (!cancelled) {

            console.error(
              `Không tải được ảnh ${type} #${entityId}`,
              error
            );

            setImage(null);
          }


        } finally {

          if (!cancelled) {

            setLoading(false);
          }
        }
      };


    if (entityId) {

      loadImage();

    } else {

      setImage(null);
      setLoading(false);
    }


    return () => {

      cancelled = true;
    };

  }, [
    type,
    entityId,
  ]);


  /*
   * Chuyển URL ảnh về đúng dạng:
   *
   * Cloudinary:
   * https://res.cloudinary.com/...
   *
   * Ảnh cũ:
   * /uploads/...
   * ->
   * backend Render /uploads/...
   */
  const resolvedImageUrl =
    image?.imageUrl
      ? resolveImageUrl(
          image.imageUrl
        )
      : "";


  /*
   * Có ảnh và browser
   * load được ảnh.
   */
  if (
    resolvedImageUrl
    &&
    !imageError
  ) {

    return (

      <div className="entity-cover-media">

        <img
          src={
            resolvedImageUrl
          }
          alt={
            image.altText
            ||
            alt
          }
          loading="lazy"
          onError={() =>
            setImageError(true)
          }
        />

      </div>
    );
  }


  /*
   * Loading vẫn dùng placeholder
   * để card không bị nhảy layout.
   */
  return (

    <div
      className={
        `entity-cover-fallback ${
          loading
            ? "loading"
            : ""
        }`
      }
    >

      <Building2 size={48} />

      <span>
        {
          loading
            ? "Đang tải ảnh..."
            : fallbackText
        }
      </span>

    </div>
  );
}