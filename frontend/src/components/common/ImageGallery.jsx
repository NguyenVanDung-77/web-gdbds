import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  X,
} from "lucide-react";

import {
  resolveImageUrl,
} from "../../utils/imageUrl";


export default function ImageGallery({
  images = [],
  title = "Bất động sản",
}) {

  const sortedImages =
    useMemo(() => {

      if (!Array.isArray(images)) {
        return [];
      }

      return images.filter((image) => image && resolveImageUrl(image.imageUrl)).sort(
        (a, b) => {

          if (
            Boolean(a.primary)
            !== Boolean(b.primary)
          ) {

            return a.primary
              ? -1
              : 1;
          }

          return (
            (a.sortOrder ?? 0)
            -
            (b.sortOrder ?? 0)
          );
        }
      );

    }, [images]);


  const [selectedIndex, setSelectedIndex] =
    useState(0);

  const [lightboxOpen, setLightboxOpen] =
    useState(false);


  useEffect(() => {

    setSelectedIndex(0);

  }, [sortedImages.length]);


  const handleImageError = (event) => {
    const image = event.currentTarget;
    if (image.dataset.fallback === "true") return;
    image.dataset.fallback = "true";
    image.src = "/image-unavailable.svg";
  };

  const selectedImage =
    sortedImages[selectedIndex]
    || null;

  const total =
    sortedImages.length;


  const selectedImageUrl =
    selectedImage?.imageUrl
      ? resolveImageUrl(
          selectedImage.imageUrl
        )
      : "";


  const previousImage = () => {

    if (total <= 1) {
      return;
    }

    setSelectedIndex(
      (current) =>
        current === 0
          ? total - 1
          : current - 1
    );
  };


  const nextImage = () => {

    if (total <= 1) {
      return;
    }

    setSelectedIndex(
      (current) =>
        current === total - 1
          ? 0
          : current + 1
    );
  };


  /*
   * Keyboard trong lightbox.
   */
  useEffect(() => {

    if (!lightboxOpen) {
      return;
    }


    const handleKeyDown =
      (event) => {

        if (
          event.key === "Escape"
        ) {

          setLightboxOpen(
            false
          );
        }


        if (
          event.key === "ArrowLeft"
        ) {

          previousImage();
        }


        if (
          event.key === "ArrowRight"
        ) {

          nextImage();
        }
      };


    window.addEventListener(
      "keydown",
      handleKeyDown
    );


    const oldOverflow =
      document.body.style
        .overflow;


    document.body.style
      .overflow = "hidden";


    return () => {

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );


      document.body.style
        .overflow =
          oldOverflow;
    };

  }, [
    lightboxOpen,
    total,
  ]);


  /*
   * Không có ảnh.
   */
  if (!total) {

    return (

      <div className="property-gallery-empty">

        <Building2 size={58} />

        <div>

          <strong>
            Chưa có hình ảnh
          </strong>

          <span>
            Hình ảnh bất động sản
            đang được cập nhật
          </span>

        </div>

      </div>
    );
  }


  return (

    <>
      <div className="property-gallery">

        {/* ======================
            MAIN IMAGE
        ====================== */}

        <div className="property-gallery-main">

          <button
            type="button"
            className="property-gallery-main-button"
            onClick={() =>
              setLightboxOpen(true)
            }
          >

            <img onError={handleImageError}
              src={
                selectedImageUrl
              }
              alt={
                selectedImage.altText
                || title
              }
            />

            <span className="gallery-expand">

              <Expand size={17} />

              Xem ảnh

            </span>

          </button>


          {/* COUNTER */}

          <div className="gallery-counter">

            <Images size={15} />

            {selectedIndex + 1}
            {" / "}
            {total}

          </div>


          {/* MAIN ARROWS */}

          {total > 1 && (

            <>
              <button
                type="button"
                className="
                  gallery-arrow
                  gallery-arrow-left
                "
                onClick={
                  previousImage
                }
                aria-label="Ảnh trước"
              >
                <ChevronLeft />
              </button>


              <button
                type="button"
                className="
                  gallery-arrow
                  gallery-arrow-right
                "
                onClick={
                  nextImage
                }
                aria-label="Ảnh tiếp theo"
              >
                <ChevronRight />
              </button>
            </>
          )}

        </div>


        {/* ======================
            THUMBNAILS
        ====================== */}

        {total > 1 && (

          <div className="property-gallery-thumbnails">

            {sortedImages.map(
              (
                image,
                index
              ) => {

                const imageUrl =
                  resolveImageUrl(
                    image.imageUrl
                  );


                return (

                  <button
                    type="button"
                    key={
                      image.id
                      ?? `${image.imageUrl}-${index}`
                    }
                    className={
                      `gallery-thumbnail ${
                        selectedIndex
                          === index
                          ? "active"
                          : ""
                      }`
                    }
                    onClick={() =>
                      setSelectedIndex(
                        index
                      )
                    }
                  >

                    <img onError={handleImageError}
                      src={
                        imageUrl
                      }
                      alt={
                        image.altText
                        || `${title} ${index + 1}`
                      }
                      loading="lazy"
                    />

                    {image.primary && (

                      <span className="gallery-primary-mark">
                        Đại diện
                      </span>
                    )}

                  </button>
                );
              }
            )}

          </div>
        )}

      </div>


      {/* =========================
          LIGHTBOX
      ========================= */}

      {lightboxOpen && (

        <div
          className="property-lightbox"
          onClick={() =>
            setLightboxOpen(
              false
            )
          }
        >

          {/* CLOSE */}

          <button
            type="button"
            className="lightbox-close"
            onClick={() =>
              setLightboxOpen(
                false
              )
            }
            aria-label="Đóng"
          >
            <X />
          </button>


          {/* IMAGE COUNT */}

          <div className="lightbox-counter">

            {selectedIndex + 1}
            {" / "}
            {total}

          </div>


          {/* PREVIOUS */}

          {total > 1 && (

            <button
              type="button"
              className="
                lightbox-arrow
                lightbox-arrow-left
              "
              onClick={(event) => {

                event.stopPropagation();

                previousImage();
              }}
              aria-label="Ảnh trước"
            >
              <ChevronLeft />
            </button>
          )}


          {/* FULL IMAGE */}

          <div
            className="lightbox-content"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <img onError={handleImageError}
              src={
                selectedImageUrl
              }
              alt={
                selectedImage.altText
                || title
              }
            />


            {selectedImage.altText && (

              <div className="lightbox-caption">
                {selectedImage.altText}
              </div>
            )}

          </div>


          {/* NEXT */}

          {total > 1 && (

            <button
              type="button"
              className="
                lightbox-arrow
                lightbox-arrow-right
              "
              onClick={(event) => {

                event.stopPropagation();

                nextImage();
              }}
              aria-label="Ảnh tiếp theo"
            >
              <ChevronRight />
            </button>
          )}


          {/* BOTTOM THUMBNAILS */}

          {total > 1 && (

            <div
              className="lightbox-thumbnails"
              onClick={(event) =>
                event.stopPropagation()
              }
            >

              {sortedImages.map(
                (
                  image,
                  index
                ) => {

                  const imageUrl =
                    resolveImageUrl(
                      image.imageUrl
                    );


                  return (

                    <button
                      type="button"
                      key={
                        image.id
                        ?? `${image.imageUrl}-${index}`
                      }
                      className={
                        selectedIndex
                          === index
                          ? "active"
                          : ""
                      }
                      onClick={() =>
                        setSelectedIndex(
                          index
                        )
                      }
                    >

                      <img onError={handleImageError}
                        src={
                          imageUrl
                        }
                        alt={
                          image.altText
                          || ""
                        }
                      />

                    </button>
                  );
                }
              )}

            </div>
          )}

        </div>
      )}
    </>
  );
}