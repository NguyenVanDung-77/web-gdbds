import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ArrowLeft,
  Check,
  ExternalLink,
  FileImage,
  ImageIcon,
  LoaderCircle,
  Pencil,
  RefreshCw,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  agentPropertyApi,
} from "../../api/agentPropertyApi";

import {
  agentPropertyImageApi,
} from "../../api/agentPropertyImageApi";


export default function AgentPropertyImagesPage() {

  const {
    propertyId,
  } =
    useParams();


  const navigate =
    useNavigate();


  const [
    property,
    setProperty,
  ] =
    useState(null);


  const [
    images,
    setImages,
  ] =
    useState([]);


  const [
    loading,
    setLoading,
  ] =
    useState(true);


  const [
    uploading,
    setUploading,
  ] =
    useState(false);


  const [
    error,
    setError,
  ] =
    useState("");


  const [
    success,
    setSuccess,
  ] =
    useState("");


  const [
    editingImage,
    setEditingImage,
  ] =
    useState(null);


  const [
    previewImage,
    setPreviewImage,
  ] =
    useState(null);


  const [
    deletingId,
    setDeletingId,
  ] =
    useState(null);


  const [
    savingId,
    setSavingId,
  ] =
    useState(null);


  const [
    editForm,
    setEditForm,
  ] =
    useState({
      altText: "",
      sortOrder: 0,
    });


  /* =====================================================
     LOAD IMAGES
  ===================================================== */

  const fetchImages =
    useCallback(
      async () => {

        const response =
          await agentPropertyImageApi
            .getAll(
              propertyId
            );


        return normalizeImages(
          response.data
        );

      },
      [
        propertyId,
      ]
    );


  /* =====================================================
     LOAD ALL
  ===================================================== */

  const loadData =
    useCallback(
      async () => {

        if (
          !propertyId
        ) {

          setError(
            "Không tìm thấy ID bất động sản."
          );


          setLoading(
            false
          );


          return;
        }


        try {

          setLoading(
            true
          );


          setError(
            ""
          );


          const [
            propertyResponse,
            imageList,
          ] =
            await Promise.all([

              agentPropertyApi
                .getById(
                  propertyId
                ),

              fetchImages(),
            ]);


          setProperty(
            propertyResponse.data
            ||
            null
          );


          setImages(
            imageList
          );


        } catch (
          loadError
        ) {

          console.error(
            "Không tải được ảnh BĐS:",
            loadError
          );


          setError(
            getErrorMessage(
              loadError
            )
          );


        } finally {

          setLoading(
            false
          );
        }
      },
      [
        propertyId,
        fetchImages,
      ]
    );


  useEffect(
    () => {

      loadData();

    },
    [
      loadData,
    ]
  );


  /* =====================================================
     SORTED IMAGES
  ===================================================== */

  const sortedImages =
    useMemo(
      () => {

        return [
          ...images,
        ].sort(
          (a, b) => {

            if (
              Boolean(
                a.primary
              )
              !==
              Boolean(
                b.primary
              )
            ) {

              return a.primary
                ? -1
                : 1;
            }


            const orderDiff =
              Number(
                a.sortOrder
                ??
                0
              )
              -
              Number(
                b.sortOrder
                ??
                0
              );


            if (
              orderDiff
              !==
              0
            ) {

              return orderDiff;
            }


            return (
              Number(
                a.id
                ||
                0
              )
              -
              Number(
                b.id
                ||
                0
              )
            );
          }
        );

      },
      [
        images,
      ]
    );


  /* =====================================================
     PRIMARY IMAGE
  ===================================================== */

  const primaryImage =
    useMemo(
      () => {

        return (
          images.find(
            (image) =>
              image.primary
              ===
              true
          )
          ||
          images[0]
          ||
          null
        );

      },
      [
        images,
      ]
    );


  /* =====================================================
     UPLOAD
  ===================================================== */

  const handleUpload =
    async (
      files
    ) => {

      const selectedFiles =
        Array.from(
          files
          ||
          []
        );


      if (
        selectedFiles.length
        ===
        0
      ) {

        return;
      }


      try {

        setUploading(
          true
        );


        setError(
          ""
        );


        setSuccess(
          ""
        );


        await agentPropertyImageApi
          .upload(
            propertyId,
            selectedFiles
          );


        const refreshed =
          await fetchImages();


        setImages(
          refreshed
        );


        setSuccess(
          selectedFiles.length
          ===
          1

            ? "Đã thêm 1 ảnh bất động sản."

            : `Đã thêm ${selectedFiles.length} ảnh bất động sản.`
        );


      } catch (
        uploadError
      ) {

        console.error(
          "Không upload được ảnh BĐS:",
          uploadError
        );


        setError(
          getErrorMessage(
            uploadError
          )
        );


      } finally {

        setUploading(
          false
        );
      }
    };


  /* =====================================================
     OPEN EDIT
  ===================================================== */

  const openEdit =
    (image) => {

      setEditingImage(
        image
      );


      setEditForm({

        altText:
          image.altText
          ||
          "",

        sortOrder:
          image.sortOrder
          ??
          0,
      });
    };


  /* =====================================================
     CLOSE EDIT
  ===================================================== */

  const closeEdit =
    () => {

      if (
        savingId
      ) {

        return;
      }


      setEditingImage(
        null
      );
    };


  /* =====================================================
     SAVE EDIT
  ===================================================== */

  const saveEdit =
    async () => {

      if (
        !editingImage?.id
      ) {

        return;
      }


      try {

        setSavingId(
          editingImage.id
        );


        setError(
          ""
        );


        setSuccess(
          ""
        );


        await agentPropertyImageApi
          .update(
            propertyId,
            editingImage.id,
            {
              imageUrl:
                editingImage.imageUrl,

              altText:
                editForm.altText
                  .trim()
                ||
                null,

              sortOrder:
                Number(
                  editForm.sortOrder
                  ||
                  0
                ),

              primary:
                Boolean(
                  editingImage.primary
                ),
            }
          );


        const refreshed =
          await fetchImages();


        setImages(
          refreshed
        );


        setEditingImage(
          null
        );


        setSuccess(
          "Đã cập nhật thông tin ảnh."
        );


      } catch (
        saveError
      ) {

        console.error(
          "Không cập nhật được ảnh:",
          saveError
        );


        setError(
          getErrorMessage(
            saveError
          )
        );


      } finally {

        setSavingId(
          null
        );
      }
    };


  /* =====================================================
     SET PRIMARY
  ===================================================== */

  const setAsPrimary =
    async (
      image
    ) => {

      if (
        !image?.id
        ||
        image.primary
      ) {

        return;
      }


      const confirmed =
        window.confirm(
          "Đặt ảnh này làm ảnh đại diện của bất động sản?"
        );


      if (
        !confirmed
      ) {

        return;
      }


      try {

        setSavingId(
          image.id
        );


        setError(
          ""
        );


        setSuccess(
          ""
        );


        await agentPropertyImageApi
          .setPrimary(
            propertyId,
            image
          );


        const refreshed =
          await fetchImages();


        setImages(
          refreshed
        );


        setSuccess(
          "Đã đổi ảnh đại diện bất động sản."
        );


      } catch (
        primaryError
      ) {

        console.error(
          "Không đổi được ảnh đại diện:",
          primaryError
        );


        setError(
          getErrorMessage(
            primaryError
          )
        );


      } finally {

        setSavingId(
          null
        );
      }
    };


  /* =====================================================
     DELETE
  ===================================================== */

  const deleteImage =
    async (
      image
    ) => {

      if (
        !image?.id
      ) {

        return;
      }


      const message =
        image.primary

          ? "Đây là ảnh đại diện hiện tại. Nếu xóa, hệ thống sẽ tự chọn một ảnh còn lại làm ảnh đại diện. Bạn vẫn muốn xóa?"

          : "Bạn có chắc muốn xóa ảnh này khỏi bất động sản?";


      const confirmed =
        window.confirm(
          message
        );


      if (
        !confirmed
      ) {

        return;
      }


      try {

        setDeletingId(
          image.id
        );


        setError(
          ""
        );


        setSuccess(
          ""
        );


        await agentPropertyImageApi
          .remove(
            propertyId,
            image.id
          );


        const refreshed =
          await fetchImages();


        setImages(
          refreshed
        );


        if (
          previewImage?.id
          ===
          image.id
        ) {

          setPreviewImage(
            null
          );
        }


        setSuccess(
          "Đã xóa ảnh khỏi bất động sản."
        );


      } catch (
        deleteError
      ) {

        console.error(
          "Không xóa được ảnh:",
          deleteError
        );


        setError(
          getErrorMessage(
            deleteError
          )
        );


      } finally {

        setDeletingId(
          null
        );
      }
    };


  /* =====================================================
     PUBLIC VIEW
  ===================================================== */

  const openPublic =
    () => {

      if (
        !property?.slug
      ) {

        return;
      }


      window.open(
        `/properties/${property.slug}`,
        "_blank",
        "noopener,noreferrer"
      );
    };


  /* =====================================================
     LOADING
  ===================================================== */

  if (
    loading
  ) {

    return (

      <>

        <style>
          {PROPERTY_IMAGE_STYLES}
        </style>


        <div className="property-images-loading">

          <LoaderCircle
            size={36}
            className="property-images-spin"
          />


          <strong>

            Đang tải hình ảnh bất động sản...

          </strong>

        </div>

      </>
    );
  }


  /* =====================================================
     PAGE
  ===================================================== */

  return (

    <>

      <style>
        {PROPERTY_IMAGE_STYLES}
      </style>


      <div className="property-images-page">

        {/* =================================================
            HEADER
        ================================================= */}

        <section className="property-images-header">

          <div className="property-images-header-left">

            <button
              type="button"
              className="property-images-back"
              onClick={
                () =>
                  navigate(
                    "/agent/properties"
                  )
              }
            >

              <ArrowLeft
                size={18}
              />

              Quay lại BĐS

            </button>


            <div>

              <span className="property-images-eyebrow">

                QUẢN LÝ HÌNH ẢNH

              </span>


              <h1>

                {
                  property?.title
                  ||
                  "Bất động sản"
                }

              </h1>


              <p>

                Thêm, chỉnh sửa, sắp xếp
                và lựa chọn ảnh đại diện
                cho bất động sản.

              </p>

            </div>

          </div>


          <div className="property-images-header-actions">

            {property?.slug && (

              <button
                type="button"
                className="property-images-secondary"
                onClick={
                  openPublic
                }
              >

                <ExternalLink
                  size={17}
                />

                Xem ngoài website

              </button>
            )}


            <button
              type="button"
              className="property-images-secondary"
              onClick={
                loadData
              }
            >

              <RefreshCw
                size={17}
              />

              Làm mới

            </button>

          </div>

        </section>


        {/* =================================================
            OVERVIEW
        ================================================= */}

        <section className="property-images-overview">

          <div className="property-images-cover">

            {primaryImage
              ? (

                <SafeImage
                  image={
                    primaryImage
                  }
                  alt={
                    primaryImage.altText
                    ||
                    property?.title
                    ||
                    "Ảnh đại diện BĐS"
                  }
                />

              )
              : (

                <div className="property-images-cover-empty">

                  <ImageIcon
                    size={38}
                  />


                  <strong>

                    Chưa có ảnh đại diện

                  </strong>

                </div>
              )
            }

          </div>


          <div className="property-images-overview-info">

            <span>

              THÔNG TIN BẤT ĐỘNG SẢN

            </span>


            <h2>

              {
                property?.title
                ||
                "Bất động sản"
              }

            </h2>


            <div className="property-images-meta">

              <div>

                <small>
                  Mã BĐS
                </small>

                <strong>

                  {
                    property?.code
                    ||
                    "-"
                  }

                </strong>

              </div>


              <div>

                <small>
                  Giao dịch
                </small>

                <strong>

                  {
                    property?.transactionType
                    ===
                    "RENT"

                      ? "Cho thuê"

                      : "Bán"
                  }

                </strong>

              </div>


              <div>

                <small>
                  Tổng ảnh
                </small>

                <strong>

                  {
                    images.length
                  }

                </strong>

              </div>


              <div>

                <small>
                  Dự án
                </small>

                <strong>

                  {
                    property?.project?.name
                    ||
                    "Không thuộc dự án"
                  }

                </strong>

              </div>

            </div>


            <p>

              Ảnh đại diện là ảnh xuất hiện
              đầu tiên ở danh sách bất động sản
              và là ảnh chính khách hàng nhìn thấy.
              Nên sử dụng ảnh rõ nét, ngang và
              thể hiện tốt nhất bất động sản.

            </p>

          </div>

        </section>


        {/* =================================================
            ALERT
        ================================================= */}

        {error && (

          <div className="property-images-alert error">

            <X
              size={18}
            />

            <span>
              {error}
            </span>

          </div>
        )}


        {success && (

          <div className="property-images-alert success">

            <Check
              size={18}
            />

            <span>
              {success}
            </span>

          </div>
        )}


        {/* =================================================
            SUMMARY
        ================================================= */}

        <section className="property-images-summary">

          <SummaryCard
            label="Tổng hình ảnh"
            value={
              images.length
            }
          />


          <SummaryCard
            label="Ảnh đại diện"
            value={
              primaryImage
                ? 1
                : 0
            }
            highlighted={
              Boolean(
                primaryImage
              )
            }
          />


          <SummaryCard
            label="Ảnh bổ sung"
            value={
              Math.max(
                images.length
                -
                (
                  primaryImage
                    ? 1
                    : 0
                ),
                0
              )
            }
          />

        </section>


        {/* =================================================
            UPLOAD
        ================================================= */}

        <UploadArea
          uploading={
            uploading
          }
          onUpload={
            handleUpload
          }
        />


        {/* =================================================
            IMAGES
        ================================================= */}

        <section className="property-images-library">

          <div className="property-images-library-head">

            <div>

              <span>

                THƯ VIỆN ẢNH

              </span>


              <h2>

                Hình ảnh bất động sản

              </h2>


              <p>

                Ảnh đại diện được ưu tiên hiển thị đầu tiên.
                Bạn có thể đổi ảnh đại diện bất kỳ lúc nào.

              </p>

            </div>


            <strong>

              {
                images.length
              }

              {" "}
              ảnh

            </strong>

          </div>


          {sortedImages.length
            ===
            0
            ? (

              <div className="property-images-empty">

                <div>

                  <FileImage
                    size={35}
                  />

                </div>


                <strong>

                  Bất động sản chưa có hình ảnh

                </strong>


                <span>

                  Tải ảnh từ máy tính ở khu vực phía trên.
                  Ảnh đầu tiên sẽ tự động trở thành ảnh đại diện.

                </span>

              </div>

            )
            : (

              <div className="property-images-grid">

                {sortedImages.map(
                  (image) => (

                    <ImageCard
                      key={
                        image.id
                      }
                      image={
                        image
                      }
                      saving={
                        savingId
                        ===
                        image.id
                      }
                      deleting={
                        deletingId
                        ===
                        image.id
                      }
                      onPreview={
                        setPreviewImage
                      }
                      onEdit={
                        openEdit
                      }
                      onSetPrimary={
                        setAsPrimary
                      }
                      onDelete={
                        deleteImage
                      }
                    />
                  )
                )}

              </div>
            )
          }

        </section>

      </div>


      {/* =================================================
          EDIT MODAL
      ================================================= */}

      {editingImage && (

        <div
          className="property-images-modal-backdrop"
          onMouseDown={
            (event) => {

              if (
                event.target
                ===
                event.currentTarget
              ) {

                closeEdit();
              }
            }
          }
        >

          <div className="property-images-modal">

            <div className="property-images-modal-header">

              <div>

                <span>

                  CHỈNH SỬA HÌNH ẢNH

                </span>


                <h2>

                  Thông tin ảnh BĐS

                </h2>


                <p>

                  Thay đổi mô tả và thứ tự hiển thị của ảnh.

                </p>

              </div>


              <button
                type="button"
                onClick={
                  closeEdit
                }
                disabled={
                  Boolean(
                    savingId
                  )
                }
              >

                <X
                  size={21}
                />

              </button>

            </div>


            <div className="property-images-modal-preview">

              <SafeImage
                image={
                  editingImage
                }
                alt={
                  editingImage.altText
                  ||
                  "Ảnh BĐS"
                }
              />

            </div>


            <div className="property-images-modal-form">

              <label>

                <span>

                  Mô tả ảnh

                </span>


                <input
                  type="text"
                  value={
                    editForm.altText
                  }
                  onChange={
                    (event) =>
                      setEditForm(
                        (current) => ({
                          ...current,

                          altText:
                            event.target.value,
                        })
                      )
                  }
                  maxLength={255}
                  placeholder="Ví dụ: Phòng khách căn hộ..."
                />

              </label>


              <label>

                <span>

                  Thứ tự hiển thị

                </span>


                <input
                  type="number"
                  min="0"
                  value={
                    editForm.sortOrder
                  }
                  onChange={
                    (event) =>
                      setEditForm(
                        (current) => ({
                          ...current,

                          sortOrder:
                            event.target.value,
                        })
                      )
                  }
                />


                <small>

                  Số nhỏ hơn sẽ được hiển thị trước.

                </small>

              </label>


              <div className="property-images-primary-info">

                <Star
                  size={19}
                />


                <div>

                  <strong>

                    {
                      editingImage.primary

                        ? "Đây đang là ảnh đại diện"

                        : "Ảnh bổ sung"
                    }

                  </strong>


                  <span>

                    {
                      editingImage.primary

                        ? "Bạn có thể chọn ảnh khác làm đại diện ở danh sách ảnh."

                        : "Muốn dùng ảnh này làm ảnh đại diện, hãy bấm nút “Đặt đại diện” bên ngoài."
                    }

                  </span>

                </div>

              </div>

            </div>


            <div className="property-images-modal-actions">

              <button
                type="button"
                className="cancel"
                onClick={
                  closeEdit
                }
                disabled={
                  Boolean(
                    savingId
                  )
                }
              >

                Hủy

              </button>


              <button
                type="button"
                className="save"
                onClick={
                  saveEdit
                }
                disabled={
                  Boolean(
                    savingId
                  )
                }
              >

                {savingId
                  ? (

                    <LoaderCircle
                      size={17}
                      className="property-images-spin"
                    />

                  )
                  : (

                    <Save
                      size={17}
                    />
                  )
                }

                Lưu thay đổi

              </button>

            </div>

          </div>

        </div>
      )}


      {/* =================================================
          PREVIEW
      ================================================= */}

      {previewImage && (

        <div
          className="property-images-preview-backdrop"
          onMouseDown={
            (event) => {

              if (
                event.target
                ===
                event.currentTarget
              ) {

                setPreviewImage(
                  null
                );
              }
            }
          }
        >

          <div className="property-images-preview-modal">

            <button
              type="button"
              className="property-images-preview-close"
              onClick={
                () =>
                  setPreviewImage(
                    null
                  )
              }
            >

              <X
                size={22}
              />

            </button>


            <div className="property-images-preview-image">

              <SafeImage
                image={
                  previewImage
                }
                alt={
                  previewImage.altText
                  ||
                  property?.title
                  ||
                  "Ảnh bất động sản"
                }
              />

            </div>


            <div className="property-images-preview-info">

              <div>

                <span>

                  {
                    previewImage.primary
                      ? "ẢNH ĐẠI DIỆN"
                      : "ẢNH BẤT ĐỘNG SẢN"
                  }

                </span>


                <strong>

                  {
                    previewImage.altText
                    ||
                    property?.title
                    ||
                    "Ảnh bất động sản"
                  }

                </strong>

              </div>


              <small>

                Thứ tự:{" "}

                {
                  previewImage.sortOrder
                  ??
                  0
                }

              </small>

            </div>

          </div>

        </div>
      )}

    </>
  );
}


/* =====================================================
   UPLOAD AREA
===================================================== */

function UploadArea({
  uploading,
  onUpload,
}) {

  const inputRef =
    useRef(
      null
    );


  const [
    dragActive,
    setDragActive,
  ] =
    useState(false);


  const selectFiles =
    () => {

      if (
        uploading
      ) {

        return;
      }


      inputRef.current
        ?.click();
    };


  return (

    <section className="property-images-upload-section">

      <div className="property-images-upload-head">

        <div>

          <span>

            THÊM HÌNH ẢNH

          </span>


          <h2>

            Upload ảnh bất động sản

          </h2>


          <p>

            Có thể chọn nhiều ảnh cùng lúc.
            Hệ thống hỗ trợ tối đa 20 ảnh trong một lần upload.

          </p>

        </div>


        <button
          type="button"
          disabled={
            uploading
          }
          onClick={
            selectFiles
          }
        >

          {uploading
            ? (

              <LoaderCircle
                size={18}
                className="property-images-spin"
              />

            )
            : (

              <Upload
                size={18}
              />
            )
          }


          {
            uploading
              ? "Đang tải ảnh..."
              : "Chọn ảnh từ máy"
          }

        </button>

      </div>


      <input
        ref={
          inputRef
        }
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={
          (event) => {

            onUpload(
              event.target.files
            );


            event.target.value =
              "";
          }
        }
      />


      <div
        className={
          dragActive

            ? "property-images-dropzone active"

            : "property-images-dropzone"
        }
        onDragEnter={
          (event) => {

            event.preventDefault();


            setDragActive(
              true
            );
          }
        }
        onDragOver={
          (event) => {

            event.preventDefault();


            setDragActive(
              true
            );
          }
        }
        onDragLeave={
          (event) => {

            event.preventDefault();


            setDragActive(
              false
            );
          }
        }
        onDrop={
          (event) => {

            event.preventDefault();


            setDragActive(
              false
            );


            if (
              uploading
            ) {

              return;
            }


            onUpload(
              event.dataTransfer.files
            );
          }
        }
        onClick={
          selectFiles
        }
      >

        <div>

          {uploading
            ? (

              <LoaderCircle
                size={32}
                className="property-images-spin"
              />

            )
            : (

              <Upload
                size={32}
              />
            )
          }

        </div>


        <strong>

          {
            uploading
              ? "Đang upload hình ảnh..."
              : "Kéo ảnh vào đây hoặc bấm để chọn ảnh"
          }

        </strong>


        <span>

          Có thể chọn nhiều ảnh JPG, PNG hoặc WebP.

        </span>

      </div>

    </section>
  );
}


/* =====================================================
   IMAGE CARD
===================================================== */

function ImageCard({
  image,
  saving,
  deleting,
  onPreview,
  onEdit,
  onSetPrimary,
  onDelete,
}) {

  return (

    <article
      className={
        image.primary

          ? "property-images-card primary"

          : "property-images-card"
      }
    >

      <button
        type="button"
        className="property-images-card-preview"
        onClick={
          () =>
            onPreview(
              image
            )
        }
      >

        <SafeImage
          image={
            image
          }
          alt={
            image.altText
            ||
            "Ảnh bất động sản"
          }
        />


        {image.primary && (

          <span className="property-images-primary-badge">

            <Star
              size={13}
            />

            Ảnh đại diện

          </span>
        )}


        <span className="property-images-preview-label">

          Xem ảnh lớn

        </span>

      </button>


      <div className="property-images-card-body">

        <div className="property-images-card-title">

          <strong>

            {
              image.altText
              ||
              "Ảnh bất động sản"
            }

          </strong>


          <span>

            Thứ tự:{" "}

            {
              image.sortOrder
              ??
              0
            }

          </span>

        </div>


        <div className="property-images-card-actions">

          {!image.primary && (

            <button
              type="button"
              className="primary-button"
              disabled={
                saving
                ||
                deleting
              }
              onClick={
                () =>
                  onSetPrimary(
                    image
                  )
              }
            >

              {saving
                ? (

                  <LoaderCircle
                    size={15}
                    className="property-images-spin"
                  />

                )
                : (

                  <Star
                    size={15}
                  />
                )
              }

              Đặt đại diện

            </button>
          )}


          <button
            type="button"
            className="edit-button"
            disabled={
              saving
              ||
              deleting
            }
            onClick={
              () =>
                onEdit(
                  image
                )
            }
          >

            <Pencil
              size={15}
            />

            Chỉnh sửa

          </button>


          <button
            type="button"
            className="delete-button"
            disabled={
              saving
              ||
              deleting
            }
            onClick={
              () =>
                onDelete(
                  image
                )
            }
          >

            {deleting
              ? (

                <LoaderCircle
                  size={15}
                  className="property-images-spin"
                />

              )
              : (

                <Trash2
                  size={15}
                />
              )
            }

            Xóa

          </button>

        </div>

      </div>

    </article>
  );
}


/* =====================================================
   SAFE IMAGE
===================================================== */

function SafeImage({
  image,
  alt,
}) {

  const [
    broken,
    setBroken,
  ] =
    useState(false);


  const src =
    resolveImageUrl(
      image?.imageUrl
    );


  useEffect(
    () => {

      setBroken(
        false
      );

    },
    [
      src,
    ]
  );


  if (
    !src
    ||
    broken
  ) {

    return (

      <div className="property-images-broken">

        <ImageIcon
          size={30}
        />


        <span>

          Không tải được ảnh

        </span>

      </div>
    );
  }


  return (

    <img
      src={
        src
      }
      alt={
        alt
      }
      loading="lazy"
      onError={
        () =>
          setBroken(
            true
          )
      }
    />
  );
}


/* =====================================================
   SUMMARY
===================================================== */

function SummaryCard({
  label,
  value,
  highlighted = false,
}) {

  return (

    <div
      className={
        highlighted

          ? "property-images-summary-card highlighted"

          : "property-images-summary-card"
      }
    >

      <span>

        {label}

      </span>


      <strong>

        {value}

      </strong>

    </div>
  );
}


/* =====================================================
   NORMALIZE
===================================================== */

function normalizeImages(
  data
) {

  if (
    !Array.isArray(
      data
    )
  ) {

    return [];
  }


  return data.map(
    (image) => ({
      ...image,

      sortOrder:
        image.sortOrder
        ??
        0,

      primary:
        Boolean(
          image.primary
        ),
    })
  );
}


/* =====================================================
   IMAGE URL
===================================================== */

function resolveImageUrl(
  imageUrl
) {

  if (
    !imageUrl
  ) {

    return "";
  }


  if (
    imageUrl.startsWith(
      "http://"
    )
    ||
    imageUrl.startsWith(
      "https://"
    )
    ||
    imageUrl.startsWith(
      "data:"
    )
    ||
    imageUrl.startsWith(
      "blob:"
    )
  ) {

    return imageUrl;
  }


  const normalized =
    imageUrl.startsWith(
      "/"
    )

      ? imageUrl

      : `/${imageUrl}`;


  const apiBase =
    import.meta.env
      .VITE_API_BASE_URL
    ||
    "";


  if (
    apiBase
  ) {

    try {

      const url =
        new URL(
          apiBase,
          window.location.origin
        );


      return (
        `${url.origin}${normalized}`
      );


    } catch {

      // fallback
    }
  }


  return normalized;
}


/* =====================================================
   ERROR
===================================================== */

function getErrorMessage(
  error
) {

  const data =
    error?.response?.data;


  if (
    typeof data
    ===
    "string"
    &&
    data.trim()
  ) {

    return data;
  }


  if (
    data?.message
  ) {

    return data.message;
  }


  if (
    data?.error
  ) {

    return data.error;
  }


  if (
    data?.errors
    &&
    typeof data.errors
    ===
    "object"
  ) {

    const firstError =
      Object.values(
        data.errors
      )[0];


    if (
      firstError
    ) {

      return String(
        firstError
      );
    }
  }


  return (
    error?.message
    ||
    "Đã xảy ra lỗi. Vui lòng thử lại."
  );
}


/* =====================================================
   STYLES
===================================================== */

const PROPERTY_IMAGE_STYLES = `

.property-images-page {
  display: flex;
  flex-direction: column;

  gap: 22px;

  font-size: 14px;
}


/* =====================================================
   HEADER
===================================================== */

.property-images-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;

  gap: 24px;

  padding: 29px 31px;

  border: 1px solid #e3eae7;
  border-radius: 20px;

  background:
    linear-gradient(
      135deg,
      #ffffff,
      #f3fbf7
    );

  box-shadow:
    0 10px 30px
    rgba(22, 70, 56, .055);
}


.property-images-header-left {
  min-width: 0;

  display: flex;
  align-items: flex-start;

  gap: 18px;
}


.property-images-back {
  min-height: 43px;

  flex-shrink: 0;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  padding: 0 14px;

  border: 1px solid #dce6e2;
  border-radius: 11px;

  background: white;

  color: #53675f;

  font-size: 12px;
  font-weight: 800;

  cursor: pointer;
}


.property-images-back:hover {
  border-color: #9fcdbf;

  background: #f7fcfa;

  color: #08785a;
}


.property-images-eyebrow {
  display: block;

  color: #08785a;

  font-size: 11px;
  font-weight: 850;
  letter-spacing: 1.25px;
}


.property-images-header h1 {
  margin: 7px 0;

  color: #243b33;

  font-size: 29px;
  line-height: 1.25;
}


.property-images-header p {
  max-width: 680px;

  margin: 0;

  color: #71857d;

  font-size: 13px;
  line-height: 1.7;
}


.property-images-header-actions {
  flex-shrink: 0;

  display: flex;
  flex-wrap: wrap;

  gap: 9px;
}


.property-images-secondary {
  min-height: 43px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  padding: 0 14px;

  border: 1px solid #dce6e2;
  border-radius: 10px;

  background: white;

  color: #52665f;

  font-size: 11px;
  font-weight: 800;

  cursor: pointer;
}


.property-images-secondary:hover {
  border-color: #9ccabc;

  background: #f7fbf9;

  color: #08785a;
}


/* =====================================================
   OVERVIEW
===================================================== */

.property-images-overview {
  display: grid;

  grid-template-columns:
    320px
    minmax(0, 1fr);

  gap: 23px;

  padding: 20px;

  border: 1px solid #e4ebe8;
  border-radius: 18px;

  background: white;

  box-shadow:
    0 8px 26px
    rgba(24, 65, 53, .04);
}


.property-images-cover {
  height: 210px;

  overflow: hidden;

  border: 1px solid #dfe8e4;
  border-radius: 14px;

  background: #eef4f1;
}


.property-images-cover img {
  width: 100%;
  height: 100%;

  display: block;

  object-fit: cover;
}


.property-images-cover-empty {
  width: 100%;
  height: 100%;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 9px;

  color: #7c8e87;
}


.property-images-cover-empty strong {
  font-size: 12px;
}


.property-images-overview-info {
  min-width: 0;

  display: flex;
  flex-direction: column;
  justify-content: center;
}


.property-images-overview-info > span {
  color: #08785a;

  font-size: 10px;
  font-weight: 850;
  letter-spacing: 1px;
}


.property-images-overview-info h2 {
  margin: 6px 0 12px;

  color: #2d443c;

  font-size: 22px;
}


.property-images-meta {
  display: grid;

  grid-template-columns:
    repeat(
      4,
      minmax(0, 1fr)
    );

  gap: 8px;
}


.property-images-meta > div {
  padding: 10px 11px;

  border: 1px solid #e1e9e6;
  border-radius: 9px;

  background: #f9fbfa;
}


.property-images-meta small {
  display: block;

  color: #81918b;

  font-size: 9px;
}


.property-images-meta strong {
  display: block;

  overflow: hidden;

  margin-top: 3px;

  color: #3d554c;

  font-size: 11px;

  text-overflow: ellipsis;
  white-space: nowrap;
}


.property-images-overview-info > p {
  max-width: 720px;

  margin: 12px 0 0;

  color: #7c8d86;

  font-size: 11px;
  line-height: 1.65;
}


/* =====================================================
   ALERT
===================================================== */

.property-images-alert {
  display: flex;
  align-items: flex-start;

  gap: 8px;

  padding: 13px 15px;

  border-radius: 11px;

  font-size: 12px;
  font-weight: 700;
  line-height: 1.55;
}


.property-images-alert svg {
  flex-shrink: 0;

  margin-top: 1px;
}


.property-images-alert.error {
  border: 1px solid #fecaca;

  background: #fff5f5;

  color: #b42318;
}


.property-images-alert.success {
  border: 1px solid #bbf7d0;

  background: #f0fdf4;

  color: #166534;
}


/* =====================================================
   SUMMARY
===================================================== */

.property-images-summary {
  display: grid;

  grid-template-columns:
    repeat(
      3,
      minmax(0, 1fr)
    );

  gap: 12px;
}


.property-images-summary-card {
  padding: 19px 20px;

  border: 1px solid #e4ebe8;
  border-radius: 14px;

  background: white;

  box-shadow:
    0 5px 18px
    rgba(24, 65, 53, .025);
}


.property-images-summary-card.highlighted {
  border-color: #b7dcd1;

  background:
    linear-gradient(
      135deg,
      #ffffff,
      #f0faf6
    );
}


.property-images-summary-card span {
  display: block;

  color: #7d8f87;

  font-size: 11px;
  font-weight: 750;
}


.property-images-summary-card strong {
  display: block;

  margin-top: 6px;

  color: #294139;

  font-size: 26px;
}


.property-images-summary-card.highlighted strong {
  color: #08785a;
}


/* =====================================================
   UPLOAD
===================================================== */

.property-images-upload-section {
  overflow: hidden;

  border: 1px solid #e4ebe8;
  border-radius: 17px;

  background: white;

  box-shadow:
    0 8px 26px
    rgba(24, 65, 53, .04);
}


.property-images-upload-head {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 20px;

  padding: 20px 22px;

  border-bottom: 1px solid #edf1f0;

  background: #fcfefd;
}


.property-images-upload-head > div > span,
.property-images-library-head > div > span {
  color: #08785a;

  font-size: 10px;
  font-weight: 850;
  letter-spacing: 1px;
}


.property-images-upload-head h2,
.property-images-library-head h2 {
  margin: 4px 0 0;

  color: #30463e;

  font-size: 18px;
}


.property-images-upload-head p,
.property-images-library-head p {
  margin: 6px 0 0;

  color: #7d8f88;

  font-size: 11px;
  line-height: 1.6;
}


.property-images-upload-head > button {
  min-height: 43px;

  flex-shrink: 0;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  padding: 0 15px;

  border: 0;
  border-radius: 10px;

  background: #08785a;

  color: white;

  font-size: 11px;
  font-weight: 800;

  cursor: pointer;
}


.property-images-upload-head > button:hover {
  background: #06694f;
}


.property-images-upload-head > button:disabled {
  opacity: .55;

  cursor: not-allowed;
}


.property-images-dropzone {
  min-height: 190px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 8px;

  margin: 16px;
  padding: 25px;

  border: 2px dashed #cbdad4;
  border-radius: 13px;

  background: #fafcfb;

  color: #7c8e87;

  text-align: center;

  cursor: pointer;

  transition:
    border-color .2s ease,
    background .2s ease,
    color .2s ease;
}


.property-images-dropzone.active {
  border-color: #4fae90;

  background: #edf9f4;

  color: #08785a;
}


.property-images-dropzone > div {
  width: 58px;
  height: 58px;

  display: grid;
  place-items: center;

  border-radius: 16px;

  background: #e9f6f1;

  color: #08785a;
}


.property-images-dropzone strong {
  color: #435c53;

  font-size: 13px;
}


.property-images-dropzone span {
  color: #82928c;

  font-size: 10px;
}


/* =====================================================
   LIBRARY
===================================================== */

.property-images-library {
  overflow: hidden;

  border: 1px solid #e4ebe8;
  border-radius: 17px;

  background: white;

  box-shadow:
    0 8px 26px
    rgba(24, 65, 53, .04);
}


.property-images-library-head {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 20px;

  padding: 20px 22px;

  border-bottom: 1px solid #edf1f0;

  background: #fcfefd;
}


.property-images-library-head > strong {
  min-width: 72px;

  padding: 8px 10px;

  border-radius: 999px;

  background: #edf7f3;

  color: #08785a;

  font-size: 11px;

  text-align: center;
}


/* =====================================================
   IMAGE GRID
===================================================== */

.property-images-grid {
  display: grid;

  grid-template-columns:
    repeat(
      3,
      minmax(0, 1fr)
    );

  gap: 16px;

  padding: 16px;
}


.property-images-card {
  overflow: hidden;

  border: 1px solid #e2e9e6;
  border-radius: 13px;

  background: white;

  transition:
    border-color .2s ease,
    box-shadow .2s ease,
    transform .2s ease;
}


.property-images-card.primary {
  border-color: #8fc9b7;

  box-shadow:
    0 0 0 2px
    rgba(8, 120, 90, .06);
}


.property-images-card:hover {
  border-color: #bad7ce;

  transform: translateY(-2px);

  box-shadow:
    0 10px 28px
    rgba(18, 70, 54, .08);
}


.property-images-card-preview {
  position: relative;

  width: 100%;

  aspect-ratio: 16 / 10;

  display: block;

  overflow: hidden;

  padding: 0;

  border: 0;

  background: #eef2f0;

  cursor: zoom-in;
}


.property-images-card-preview img {
  width: 100%;
  height: 100%;

  display: block;

  object-fit: cover;

  transition: transform .3s ease;
}


.property-images-card:hover
.property-images-card-preview img {
  transform: scale(1.035);
}


.property-images-primary-badge {
  position: absolute;

  left: 10px;
  top: 10px;

  display: inline-flex;
  align-items: center;

  gap: 5px;

  padding: 6px 9px;

  border-radius: 999px;

  background:
    rgba(8, 120, 90, .92);

  color: white;

  font-size: 9px;
  font-weight: 850;

  backdrop-filter: blur(6px);
}


.property-images-preview-label {
  position: absolute;

  left: 50%;
  bottom: 11px;

  padding: 6px 9px;

  border-radius: 999px;

  background:
    rgba(20, 34, 29, .72);

  color: white;

  font-size: 9px;
  font-weight: 800;

  opacity: 0;

  transform:
    translate(-50%, 5px);

  transition:
    opacity .2s ease,
    transform .2s ease;
}


.property-images-card-preview:hover
.property-images-preview-label {
  opacity: 1;

  transform:
    translate(-50%, 0);
}


.property-images-card-body {
  padding: 14px;
}


.property-images-card-title strong {
  overflow: hidden;

  display: block;

  color: #3d524a;

  font-size: 12px;
  line-height: 1.45;

  text-overflow: ellipsis;
  white-space: nowrap;
}


.property-images-card-title span {
  display: block;

  margin-top: 4px;

  color: #87968f;

  font-size: 10px;
}


.property-images-card-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;

  gap: 7px;

  margin-top: 12px;
  padding-top: 12px;

  border-top: 1px solid #edf1ef;
}


.property-images-card-actions button {
  min-height: 35px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 5px;

  padding: 0 10px;

  border: 1px solid #e0e7e4;
  border-radius: 8px;

  background: white;

  color: #5d726a;

  font-size: 10px;
  font-weight: 800;

  cursor: pointer;
}


.property-images-card-actions button:hover {
  border-color: #9bc9bb;

  background: #f6fbf9;

  color: #08785a;
}


.property-images-card-actions
.primary-button {
  border-color: #b7dcd1;

  background: #eff9f5;

  color: #08785a;
}


.property-images-card-actions
.delete-button {
  color: #b42318;
}


.property-images-card-actions
.delete-button:hover {
  border-color: #fecaca;

  background: #fff5f5;

  color: #d92d20;
}


.property-images-card-actions button:disabled {
  opacity: .45;

  cursor: not-allowed;
}


/* =====================================================
   EMPTY
===================================================== */

.property-images-empty {
  min-height: 280px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  padding: 32px;

  color: #879690;

  text-align: center;
}


.property-images-empty > div {
  width: 64px;
  height: 64px;

  display: grid;
  place-items: center;

  border-radius: 17px;

  background: #edf7f3;

  color: #08785a;
}


.property-images-empty strong {
  margin-top: 12px;

  color: #536960;

  font-size: 14px;
}


.property-images-empty span {
  max-width: 500px;

  margin-top: 6px;

  font-size: 11px;
  line-height: 1.65;
}


/* =====================================================
   BROKEN IMAGE
===================================================== */

.property-images-broken {
  width: 100%;
  height: 100%;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 7px;

  background: #f1f4f3;

  color: #87958f;
}


.property-images-broken span {
  font-size: 10px;
  font-weight: 700;
}


/* =====================================================
   MODAL
===================================================== */

.property-images-modal-backdrop,
.property-images-preview-backdrop {
  position: fixed;

  inset: 0;

  z-index: 1100;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 20px;

  background:
    rgba(16, 27, 23, .66);

  backdrop-filter: blur(5px);
}


.property-images-modal {
  width: min(680px, 100%);

  max-height: calc(100vh - 40px);

  overflow-y: auto;

  border-radius: 18px;

  background: white;

  box-shadow:
    0 30px 90px
    rgba(0, 0, 0, .29);
}


.property-images-modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;

  gap: 16px;

  padding: 20px 22px;

  border-bottom: 1px solid #e8eeec;
}


.property-images-modal-header span {
  color: #08785a;

  font-size: 10px;
  font-weight: 850;
  letter-spacing: 1px;
}


.property-images-modal-header h2 {
  margin: 4px 0 0;

  color: #31473f;

  font-size: 19px;
}


.property-images-modal-header p {
  margin: 5px 0 0;

  color: #7c8e87;

  font-size: 11px;
  line-height: 1.55;
}


.property-images-modal-header > button,
.property-images-preview-close {
  width: 39px;
  height: 39px;

  flex-shrink: 0;

  display: grid;
  place-items: center;

  border: 1px solid #e0e7e4;
  border-radius: 9px;

  background: white;

  color: #64756f;

  cursor: pointer;
}


.property-images-modal-preview {
  height: 320px;

  overflow: hidden;

  background: #eef2f0;
}


.property-images-modal-preview img {
  width: 100%;
  height: 100%;

  display: block;

  object-fit: contain;
}


.property-images-modal-form {
  display: flex;
  flex-direction: column;

  gap: 15px;

  padding: 21px 22px;
}


.property-images-modal-form label {
  display: flex;
  flex-direction: column;

  gap: 8px;
}


.property-images-modal-form label > span {
  color: #556861;

  font-size: 12px;
  font-weight: 800;
}


.property-images-modal-form input {
  width: 100%;
  min-height: 45px;

  box-sizing: border-box;

  padding: 0 12px;

  border: 1px solid #dfe7e4;
  border-radius: 9px;

  outline: none;

  background: #fbfcfc;

  color: #3b5048;

  font-family: inherit;
  font-size: 12px;
}


.property-images-modal-form input:focus {
  border-color: #8ac6b5;

  box-shadow:
    0 0 0 3px
    rgba(8, 120, 90, .07);
}


.property-images-modal-form label > small {
  color: #899891;

  font-size: 10px;
}


.property-images-primary-info {
  display: flex;
  align-items: flex-start;

  gap: 10px;

  padding: 13px;

  border: 1px solid #dce9e4;
  border-radius: 10px;

  background: #f6fbf9;

  color: #08785a;
}


.property-images-primary-info svg {
  flex-shrink: 0;
}


.property-images-primary-info strong {
  display: block;

  color: #40574f;

  font-size: 11px;
}


.property-images-primary-info span {
  display: block;

  margin-top: 4px;

  color: #788b83;

  font-size: 10px;
  line-height: 1.55;
}


.property-images-modal-actions {
  display: flex;
  justify-content: flex-end;

  gap: 9px;

  padding:
    16px 22px 21px;

  border-top: 1px solid #edf1ef;
}


.property-images-modal-actions button {
  min-height: 43px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  padding: 0 16px;

  border-radius: 9px;

  font-size: 11px;
  font-weight: 800;

  cursor: pointer;
}


.property-images-modal-actions
.cancel {
  border: 1px solid #dde5e2;

  background: white;

  color: #60736c;
}


.property-images-modal-actions
.save {
  border: 0;

  background: #08785a;

  color: white;
}


.property-images-modal-actions
.save:hover {
  background: #06694f;
}


.property-images-modal-actions
button:disabled {
  opacity: .55;

  cursor: not-allowed;
}


/* =====================================================
   PREVIEW
===================================================== */

.property-images-preview-backdrop {
  z-index: 1200;
}


.property-images-preview-modal {
  position: relative;

  width: min(1050px, 100%);

  max-height: calc(100vh - 40px);

  overflow: hidden;

  border-radius: 18px;

  background: #17211d;

  box-shadow:
    0 30px 100px
    rgba(0, 0, 0, .38);
}


.property-images-preview-close {
  position: absolute;

  z-index: 3;

  right: 14px;
  top: 14px;

  border-color:
    rgba(255, 255, 255, .24);

  background:
    rgba(20, 32, 28, .72);

  color: white;
}


.property-images-preview-image {
  height: min(70vh, 700px);

  display: flex;
  align-items: center;
  justify-content: center;

  background: #111915;
}


.property-images-preview-image img {
  max-width: 100%;
  max-height: 100%;

  display: block;

  object-fit: contain;
}


.property-images-preview-info {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 20px;

  padding: 16px 19px;

  background: white;
}


.property-images-preview-info span {
  display: block;

  color: #08785a;

  font-size: 9px;
  font-weight: 850;
}


.property-images-preview-info strong {
  display: block;

  margin-top: 3px;

  color: #31463f;

  font-size: 13px;
}


.property-images-preview-info small {
  color: #7e9088;

  font-size: 10px;
}


/* =====================================================
   LOADING
===================================================== */

.property-images-loading {
  min-height: 500px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 12px;

  color: #08785a;
}


.property-images-loading strong {
  color: #5c7068;

  font-size: 13px;
}


.property-images-spin {
  animation:
    propertyImagesSpin
    .8s
    linear
    infinite;
}


@keyframes propertyImagesSpin {

  to {
    transform: rotate(360deg);
  }
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width: 1100px
) {

  .property-images-grid {
    grid-template-columns:
      repeat(
        2,
        minmax(0, 1fr)
      );
  }


  .property-images-meta {
    grid-template-columns:
      repeat(
        2,
        minmax(0, 1fr)
      );
  }
}


@media (
  max-width: 900px
) {

  .property-images-header {
    flex-direction: column;
  }


  .property-images-header-actions {
    width: 100%;
  }


  .property-images-overview {
    grid-template-columns:
      260px
      minmax(0, 1fr);
  }
}


@media (
  max-width: 720px
) {

  .property-images-header-left {
    flex-direction: column;
  }


  .property-images-overview {
    grid-template-columns: 1fr;
  }


  .property-images-cover {
    height: 250px;
  }


  .property-images-upload-head,
  .property-images-library-head {
    align-items: flex-start;

    flex-direction: column;
  }


  .property-images-upload-head > button {
    width: 100%;
  }


  .property-images-grid {
    grid-template-columns: 1fr;
  }
}


@media (
  max-width: 520px
) {

  .property-images-header {
    padding: 21px;
  }


  .property-images-header h1 {
    font-size: 25px;
  }


  .property-images-header-actions,
  .property-images-secondary {
    width: 100%;
  }


  .property-images-summary {
    grid-template-columns: 1fr;
  }


  .property-images-meta {
    grid-template-columns: 1fr 1fr;
  }


  .property-images-card-actions button {
    flex: 1;
  }


  .property-images-modal-backdrop,
  .property-images-preview-backdrop {
    padding: 8px;
  }


  .property-images-preview-info {
    align-items: flex-start;

    flex-direction: column;
  }
}

`;