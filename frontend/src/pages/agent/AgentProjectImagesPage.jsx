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
  ChevronDown,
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
  agentProjectApi,
} from "../../api/agentProjectApi";


const IMAGE_TYPES = [
  {
    value: "COVER",
    label: "Ảnh đại diện",
    description:
      "Ảnh chính của dự án, dùng ở danh sách dự án và khu vực đầu trang chi tiết.",
    multiple: false,
  },
  {
    value: "OVERVIEW",
    label: "Ảnh Tổng quan",
    description:
      "Hình ảnh minh họa cho phần Tổng quan dự án mà khách hàng nhìn thấy.",
    multiple: true,
  },
  {
    value: "FLOOR_PLAN",
    label: "Ảnh Mặt bằng",
    description:
      "Bản vẽ, sơ đồ và hình ảnh mặt bằng của dự án.",
    multiple: true,
  },
  {
    value: "GALLERY",
    label: "Thư viện ảnh",
    description:
      "Các hình ảnh bổ sung khác của dự án để tăng độ đầy đủ khi hiển thị.",
    multiple: true,
  },
];


export default function AgentProjectImagesPage() {

  const {
    projectId,
  } =
    useParams();


  const navigate =
    useNavigate();


  const [
    project,
    setProject,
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
    uploadType,
    setUploadType,
  ] =
    useState(null);


  const [
    uploading,
    setUploading,
  ] =
    useState(false);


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
      imageType: "GALLERY",
      altText: "",
      sortOrder: 0,
      primary: false,
    });


  /* =====================================================
     FETCH IMAGES
  ===================================================== */

  const fetchImages =
    useCallback(
      async () => {

        const response =
          await agentProjectApi
            .getImages(
              projectId
            );


        return normalizeImages(
          response.data
        );

      },
      [
        projectId,
      ]
    );


  /* =====================================================
     LOAD DATA
  ===================================================== */

  const loadData =
    useCallback(
      async () => {

        if (
          !projectId
        ) {

          setError(
            "Không tìm thấy ID dự án."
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
            projectResponse,
            normalizedImages,
          ] =
            await Promise.all([

              agentProjectApi
                .getById(
                  projectId
                ),

              fetchImages(),
            ]);


          setProject(
            projectResponse.data
            ||
            null
          );


          setImages(
            normalizedImages
          );


        } catch (
          loadError
        ) {

          console.error(
            "Không tải được ảnh dự án:",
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
        projectId,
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
     GROUP IMAGES
  ===================================================== */

  const groupedImages =
    useMemo(
      () => {

        const result = {

          COVER: [],

          OVERVIEW: [],

          FLOOR_PLAN: [],

          GALLERY: [],
        };


        images.forEach(
          (image) => {

            const type =
              image.imageType
              ||
              "GALLERY";


            if (
              result[type]
            ) {

              result[type].push(
                image
              );


            } else {

              result.GALLERY.push(
                image
              );
            }
          }
        );


        Object
          .values(
            result
          )
          .forEach(
            (list) => {

              list.sort(
                (a, b) => {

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
            }
          );


        return result;

      },
      [
        images,
      ]
    );


  /* =====================================================
     CURRENT COVER
  ===================================================== */

  const currentCover =
    useMemo(
      () => {

        return (
          groupedImages.COVER.find(
            (image) =>
              image.primary
          )
          ||
          groupedImages.COVER[0]
          ||
          images.find(
            (image) =>
              image.primary
          )
          ||
          null
        );

      },
      [
        groupedImages,
        images,
      ]
    );


  /* =====================================================
     EXCLUSIVE COVER
  ===================================================== */

  const makeExclusiveCover =
    async (
      targetImage,
      sourceImages = images,
      metadata = null
    ) => {

      const otherCovers =
        sourceImages.filter(
          (item) =>
            item.id
            !==
            targetImage.id
            &&
            (
              item.imageType
              ===
              "COVER"
              ||
              item.primary
            )
        );


      for (
        const item
        of otherCovers
      ) {

        await agentProjectApi
          .updateImageMetadata(
            projectId,
            item.id,
            {
              imageType:
                "GALLERY",

              primary:
                false,
            }
          );
      }


      await agentProjectApi
        .updateImageMetadata(
          projectId,
          targetImage.id,
          {
            imageType:
              "COVER",

            altText:
              metadata?.altText
              !==
              undefined

                ? metadata.altText

                : targetImage.altText,

            sortOrder:
              metadata?.sortOrder
              !==
              undefined

                ? metadata.sortOrder

                : targetImage.sortOrder
                  ??
                  0,

            primary:
              true,
          }
        );
    };


  /* =====================================================
     UPLOAD
  ===================================================== */

  const handleUpload =
    async (
      imageType,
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


      const typeConfig =
        IMAGE_TYPES.find(
          (item) =>
            item.value
            ===
            imageType
        );


      if (
        !typeConfig?.multiple
        &&
        selectedFiles.length
        >
        1
      ) {

        setError(
          "Ảnh đại diện chỉ được chọn 1 ảnh mỗi lần."
        );


        return;
      }


      if (
        imageType
        ===
        "COVER"
        &&
        currentCover
      ) {

        const confirmed =
          window.confirm(
            "Dự án đã có ảnh đại diện. Ảnh mới sẽ được đặt làm ảnh đại diện và ảnh cũ sẽ chuyển vào Thư viện ảnh. Bạn muốn tiếp tục?"
          );


        if (
          !confirmed
        ) {

          return;
        }
      }


      try {

        setUploading(
          true
        );


        setUploadType(
          imageType
        );


        setError(
          ""
        );


        setSuccess(
          ""
        );


        const previousIds =
          new Set(
            images.map(
              (image) =>
                image.id
            )
          );


        await agentProjectApi
          .uploadImages(
            projectId,
            imageType,
            selectedFiles
          );


        let refreshedImages =
          await fetchImages();


        /*
         * Nếu upload ảnh đại diện mới:
         * - tìm ảnh vừa upload
         * - đặt làm COVER + primary
         * - cover cũ chuyển sang GALLERY.
         */
        if (
          imageType
          ===
          "COVER"
        ) {

          const newCover =
            refreshedImages
              .filter(
                (image) =>
                  !previousIds.has(
                    image.id
                  )
                  &&
                  image.imageType
                  ===
                  "COVER"
              )
              .sort(
                (a, b) =>
                  Number(
                    b.id
                    ||
                    0
                  )
                  -
                  Number(
                    a.id
                    ||
                    0
                  )
              )[0]
            ||
            refreshedImages
              .filter(
                (image) =>
                  image.imageType
                  ===
                  "COVER"
              )
              .sort(
                (a, b) =>
                  Number(
                    b.id
                    ||
                    0
                  )
                  -
                  Number(
                    a.id
                    ||
                    0
                  )
              )[0];


          if (
            newCover
          ) {

            await makeExclusiveCover(
              newCover,
              refreshedImages
            );


            refreshedImages =
              await fetchImages();
          }
        }


        setImages(
          refreshedImages
        );


        setSuccess(

          selectedFiles.length
          ===
          1

            ? `Đã thêm ảnh vào mục “${typeConfig?.label || "Ảnh dự án"}”.`

            : `Đã thêm ${selectedFiles.length} ảnh vào mục “${typeConfig?.label || "Ảnh dự án"}”.`
        );


      } catch (
        uploadError
      ) {

        console.error(
          "Upload ảnh dự án thất bại:",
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


        setUploadType(
          null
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

        imageType:
          image.imageType
          ||
          "GALLERY",

        altText:
          image.altText
          ||
          "",

        sortOrder:
          image.sortOrder
          ??
          0,

        primary:
          Boolean(
            image.primary
            ||
            image.imageType
            ===
            "COVER"
          ),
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
     SAVE IMAGE METADATA
  ===================================================== */

  const saveImageMetadata =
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


        let nextType =
          editForm.imageType
          ||
          "GALLERY";


        let nextPrimary =
          Boolean(
            editForm.primary
          );


        if (
          nextPrimary
        ) {

          nextType =
            "COVER";
        }


        if (
          nextType
          ===
          "COVER"
        ) {

          nextPrimary =
            true;


          await makeExclusiveCover(
            editingImage,
            images,
            {
              altText:
                editForm.altText.trim(),

              sortOrder:
                Number(
                  editForm.sortOrder
                  ||
                  0
                ),
            }
          );


        } else {

          await agentProjectApi
            .updateImageMetadata(
              projectId,
              editingImage.id,
              {
                imageType:
                  nextType,

                altText:
                  editForm.altText.trim(),

                sortOrder:
                  Number(
                    editForm.sortOrder
                    ||
                    0
                  ),

                primary:
                  false,
              }
            );
        }


        const refreshedImages =
          await fetchImages();


        setImages(
          refreshedImages
        );


        setEditingImage(
          null
        );


        setSuccess(
          "Đã cập nhật thông tin ảnh thành công."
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
     SET COVER
  ===================================================== */

  const setAsCover =
    async (
      image
    ) => {

      if (
        !image?.id
      ) {

        return;
      }


      if (
        image.imageType
        ===
        "COVER"
        &&
        image.primary
      ) {

        return;
      }


      const confirmed =
        window.confirm(
          `Đặt ảnh này làm ảnh đại diện cho dự án “${project?.name || "Dự án"}”?`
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


        await makeExclusiveCover(
          image,
          images
        );


        const refreshedImages =
          await fetchImages();


        setImages(
          refreshedImages
        );


        setSuccess(
          "Đã đổi ảnh đại diện của dự án. Ảnh đại diện cũ đã được chuyển vào Thư viện ảnh."
        );


      } catch (
        coverError
      ) {

        console.error(
          "Không đặt được ảnh đại diện:",
          coverError
        );


        setError(
          getErrorMessage(
            coverError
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


      const isCover =
        image.imageType
        ===
        "COVER"
        ||
        image.primary;


      const confirmed =
        window.confirm(

          isCover

            ? "Đây là ảnh đại diện hiện tại. Nếu xóa, dự án sẽ tạm thời không có ảnh đại diện cho đến khi bạn chọn ảnh khác. Bạn vẫn muốn xóa?"

            : "Bạn có chắc muốn xóa ảnh này khỏi dự án?"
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


        await agentProjectApi
          .deleteImage(
            projectId,
            image.id
          );


        setImages(
          (current) =>
            current.filter(
              (item) =>
                item.id
                !==
                image.id
            )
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
          "Đã xóa ảnh khỏi dự án."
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
     PUBLIC
  ===================================================== */

  const openPublic =
    () => {

      if (
        !project?.slug
        ||
        project?.status
        !==
        "ACTIVE"
      ) {

        return;
      }


      window.open(
        `/projects/${project.slug}`,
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
          {IMAGE_MANAGER_STYLES}
        </style>


        <div className="project-images-loading">

          <LoaderCircle
            size={34}
            className="project-images-spin"
          />


          <strong>

            Đang tải ảnh dự án...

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
        {IMAGE_MANAGER_STYLES}
      </style>


      <div className="project-images-page">

        {/* =================================================
            HEADER
        ================================================= */}

        <section className="project-images-top">

          <div className="project-images-top-left">

            <button
              type="button"
              className="project-images-back"
              onClick={
                () =>
                  navigate(
                    "/agent/projects"
                  )
              }
            >

              <ArrowLeft
                size={18}
              />

              Quay lại Dự án

            </button>


            <div className="project-images-heading">

              <span className="project-images-eyebrow">

                QUẢN LÝ HÌNH ẢNH DỰ ÁN

              </span>


              <h1>

                {
                  project?.name
                  ||
                  "Dự án"
                }

              </h1>


              <p>

                Quản lý ảnh đại diện, ảnh Tổng quan,
                ảnh Mặt bằng và Thư viện ảnh hiển thị
                cho khách hàng trên website.

              </p>

            </div>

          </div>


          <div className="project-images-top-actions">

            {project?.status
              ===
              "ACTIVE"
              &&
              project?.slug
              && (

                <button
                  type="button"
                  className="project-images-secondary-button"
                  onClick={
                    openPublic
                  }
                >

                  <ExternalLink
                    size={17}
                  />

                  Xem ngoài website

                </button>
              )
            }


            <button
              type="button"
              className="project-images-secondary-button"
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
            PROJECT COVER PREVIEW
        ================================================= */}

        <section className="project-images-project-overview">

          <div className="project-images-project-cover">

            {currentCover
              ? (

                <SafeImage
                  image={
                    currentCover
                  }
                  alt={
                    currentCover.altText
                    ||
                    project?.name
                    ||
                    "Ảnh đại diện dự án"
                  }
                />

              )
              : (

                <div className="project-images-project-cover-empty">

                  <ImageIcon
                    size={32}
                  />

                  <span>

                    Chưa có ảnh đại diện

                  </span>

                </div>
              )
            }

          </div>


          <div className="project-images-project-info">

            <span className="project-images-project-label">

              THÔNG TIN NHANH

            </span>


            <h2>

              {
                project?.name
                ||
                "Dự án"
              }

            </h2>


            <div className="project-images-project-meta">

              <span>

                Mã dự án:{" "}

                <strong>

                  {
                    project?.projectCode
                    ||
                    "Chưa cập nhật"
                  }

                </strong>

              </span>


              <span>

                Tình trạng:{" "}

                <strong>

                  {
                    translateSaleStatus(
                      project?.saleStatus
                    )
                  }

                </strong>

              </span>


              <span>

                Website:{" "}

                <strong>

                  {
                    project?.status
                    ===
                    "ACTIVE"

                      ? "Đang hiển thị"

                      : "Đang ẩn"
                  }

                </strong>

              </span>

            </div>


            <p>

              Ảnh đại diện là ảnh khách hàng nhìn thấy đầu tiên
              ở danh sách dự án. Bạn nên ưu tiên ảnh ngang,
              rõ nét và thể hiện tốt nhất tổng thể dự án.

            </p>

          </div>

        </section>


        {/* =================================================
            MESSAGE
        ================================================= */}

        {error && (

          <div className="project-images-alert error">

            <X
              size={18}
            />

            <span>

              {error}

            </span>

          </div>
        )}


        {success && (

          <div className="project-images-alert success">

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

        <section className="project-images-summary">

          <SummaryCard
            label="Tổng ảnh"
            value={
              images.length
            }
          />


          <SummaryCard
            label="Ảnh đại diện"
            value={
              groupedImages.COVER.length
            }
            highlighted={
              groupedImages.COVER.length
              >
              0
            }
          />


          <SummaryCard
            label="Ảnh Tổng quan"
            value={
              groupedImages.OVERVIEW.length
            }
          />


          <SummaryCard
            label="Ảnh Mặt bằng"
            value={
              groupedImages.FLOOR_PLAN.length
            }
          />


          <SummaryCard
            label="Thư viện ảnh"
            value={
              groupedImages.GALLERY.length
            }
          />

        </section>


        {/* =================================================
            GUIDE
        ================================================= */}

        <section className="project-images-guide">

          <div className="project-images-guide-icon">

            <ImageIcon
              size={24}
            />

          </div>


          <div>

            <strong>

              Cách sử dụng hình ảnh dự án

            </strong>


            <p>

              Thêm ảnh đúng vào từng nhóm bên dưới.
              Nếu muốn thay ảnh đại diện, bạn có thể tải ảnh mới
              vào mục “Ảnh đại diện” hoặc bấm “Đặt đại diện”
              trên bất kỳ ảnh nào đang có.

            </p>

          </div>

        </section>


        {/* =================================================
            IMAGE SECTIONS
        ================================================= */}

        {IMAGE_TYPES.map(
          (type) => (

            <ImageSection
              key={
                type.value
              }
              type={
                type
              }
              images={
                groupedImages[
                  type.value
                ]
              }
              uploading={
                uploading
                &&
                uploadType
                ===
                type.value
              }
              savingId={
                savingId
              }
              deletingId={
                deletingId
              }
              onUpload={
                handleUpload
              }
              onEdit={
                openEdit
              }
              onDelete={
                deleteImage
              }
              onSetCover={
                setAsCover
              }
              onPreview={
                setPreviewImage
              }
            />
          )
        )}

      </div>


      {/* =================================================
          EDIT MODAL
      ================================================= */}

      {editingImage && (

        <div
          className="project-images-modal-backdrop"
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

          <div className="project-images-modal">

            <div className="project-images-modal-head">

              <div>

                <span>

                  CHỈNH SỬA ẢNH

                </span>


                <h2>

                  Điều chỉnh ảnh dự án

                </h2>


                <p>

                  Đổi nhóm ảnh, mô tả, thứ tự hiển thị
                  hoặc đặt ảnh này làm ảnh đại diện.

                </p>

              </div>


              <button
                type="button"
                onClick={
                  closeEdit
                }
                aria-label="Đóng"
              >

                <X
                  size={20}
                />

              </button>

            </div>


            <div className="project-images-modal-preview">

              <SafeImage
                image={
                  editingImage
                }
                alt={
                  editingImage.altText
                  ||
                  "Ảnh dự án"
                }
              />

            </div>


            <div className="project-images-modal-form">

              <label>

                <span>
                  Loại ảnh
                </span>


                <div className="project-images-select-wrap">

                  <select
                    value={
                      editForm.imageType
                    }
                    onChange={
                      (event) =>
                        setEditForm(
                          (current) => ({

                            ...current,

                            imageType:
                              event.target.value,

                            primary:
                              event.target.value
                              ===
                              "COVER"

                                ? true

                                : current.primary,
                          })
                        )
                    }
                  >

                    {IMAGE_TYPES.map(
                      (type) => (

                        <option
                          key={
                            type.value
                          }
                          value={
                            type.value
                          }
                        >

                          {
                            type.label
                          }

                        </option>
                      )
                    )}

                  </select>


                  <ChevronDown
                    size={16}
                  />

                </div>

              </label>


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
                  placeholder="Ví dụ: Toàn cảnh khu căn hộ nhìn từ công viên..."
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

                  Số nhỏ hơn sẽ được ưu tiên hiển thị trước.

                </small>

              </label>


              <label className="project-images-checkbox">

                <input
                  type="checkbox"
                  checked={
                    editForm.primary
                    ||
                    editForm.imageType
                    ===
                    "COVER"
                  }
                  onChange={
                    (event) =>
                      setEditForm(
                        (current) => ({

                          ...current,

                          primary:
                            event.target.checked,

                          imageType:
                            event.target.checked

                              ? "COVER"

                              : current.imageType
                                ===
                                "COVER"

                                ? "GALLERY"

                                : current.imageType,
                        })
                      )
                  }
                />


                <span className="project-images-checkbox-box">

                  {(
                    editForm.primary
                    ||
                    editForm.imageType
                    ===
                    "COVER"
                  ) && (

                    <Check
                      size={14}
                    />
                  )}

                </span>


                <div>

                  <strong>

                    Đặt làm ảnh đại diện

                  </strong>


                  <small>

                    Khi bật, ảnh đại diện cũ sẽ tự chuyển sang Thư viện ảnh.

                  </small>

                </div>

              </label>

            </div>


            <div className="project-images-modal-actions">

              <button
                type="button"
                className="project-images-cancel"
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
                className="project-images-save"
                onClick={
                  saveImageMetadata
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
                      className="project-images-spin"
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
          IMAGE PREVIEW
      ================================================= */}

      {previewImage && (

        <div
          className="project-images-preview-backdrop"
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

          <div className="project-images-preview-modal">

            <button
              type="button"
              className="project-images-preview-close"
              onClick={
                () =>
                  setPreviewImage(
                    null
                  )
              }
              aria-label="Đóng ảnh"
            >

              <X
                size={21}
              />

            </button>


            <div className="project-images-preview-image">

              <SafeImage
                image={
                  previewImage
                }
                alt={
                  previewImage.altText
                  ||
                  "Ảnh dự án"
                }
              />

            </div>


            <div className="project-images-preview-info">

              <div>

                <span>

                  {
                    getTypeLabel(
                      previewImage.imageType
                    )
                  }

                </span>


                <strong>

                  {
                    previewImage.altText
                    ||
                    "Ảnh dự án"
                  }

                </strong>

              </div>


              <small>

                Thứ tự hiển thị:{" "}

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
   IMAGE SECTION
===================================================== */

function ImageSection({
  type,
  images,
  uploading,
  savingId,
  deletingId,
  onUpload,
  onEdit,
  onDelete,
  onSetCover,
  onPreview,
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


  const handleDrop =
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
        type.value,
        event.dataTransfer.files
      );
    };


  return (

    <section
      className={
        `project-images-section type-${type.value.toLowerCase()}`
      }
    >

      <div className="project-images-section-head">

        <div className="project-images-section-title">

          <div className="project-images-section-icon">

            {type.value
              ===
              "COVER"

              ? (

                <Star
                  size={21}
                />

              )
              : (

                <ImageIcon
                  size={21}
                />
              )
            }

          </div>


          <div>

            <div className="project-images-section-name">

              <h2>

                {
                  type.label
                }

              </h2>


              <span>

                {
                  images.length
                }

                {" "}
                ảnh

              </span>

            </div>


            <p>

              {
                type.description
              }

            </p>

          </div>

        </div>


        <div>

          <input
            ref={
              inputRef
            }
            type="file"
            accept="image/jpeg,image/png,image/webp,image/*"
            multiple={
              type.multiple
            }
            hidden
            onChange={
              (event) => {

                onUpload(
                  type.value,
                  event.target.files
                );


                event.target.value =
                  "";
              }
            }
          />


          <button
            type="button"
            className="project-images-upload-button"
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
                  size={17}
                  className="project-images-spin"
                />

              )
              : (

                <Upload
                  size={17}
                />
              )
            }


            {
              uploading

                ? "Đang tải ảnh..."

                : type.value
                  ===
                  "COVER"
                  &&
                  images.length
                  >
                  0

                  ? "Thay ảnh đại diện"

                  : "Thêm ảnh"
            }

          </button>

        </div>

      </div>


      {/* ===============================================
          DRAG DROP
      =============================================== */}

      <div
        className={
          dragActive

            ? "project-images-dropzone active"

            : "project-images-dropzone"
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


            if (
              event.currentTarget
                .contains(
                  event.relatedTarget
                )
            ) {

              return;
            }


            setDragActive(
              false
            );
          }
        }
        onDrop={
          handleDrop
        }
      >

        <Upload
          size={18}
        />


        <span>

          Kéo ảnh vào khu vực này để thêm nhanh vào{" "}

          <strong>

            {
              type.label
            }

          </strong>

        </span>

      </div>


      {/* ===============================================
          EMPTY / IMAGES
      =============================================== */}

      {images.length
        ===
        0

        ? (

          <div className="project-images-empty">

            <div className="project-images-empty-icon">

              <FileImage
                size={31}
              />

            </div>


            <strong>

              Chưa có {
                type.label.toLowerCase()
              }

            </strong>


            <span>

              Bấm “Thêm ảnh” hoặc kéo ảnh từ máy tính vào khu vực phía trên.

            </span>


            <button
              type="button"
              onClick={
                selectFiles
              }
              disabled={
                uploading
              }
            >

              <Upload
                size={16}
              />

              Chọn ảnh từ máy tính

            </button>

          </div>

        )
        : (

          <div className="project-images-grid">

            {images.map(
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
                  onEdit={
                    onEdit
                  }
                  onDelete={
                    onDelete
                  }
                  onSetCover={
                    onSetCover
                  }
                  onPreview={
                    onPreview
                  }
                />
              )
            )}

          </div>
        )
      }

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
  onEdit,
  onDelete,
  onSetCover,
  onPreview,
}) {

  const isCover =
    image.imageType
    ===
    "COVER"
    ||
    image.primary;


  return (

    <article className="project-images-card">

      <button
        type="button"
        className="project-images-card-preview"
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
            "Ảnh dự án"
          }
        />


        <span className="project-images-type-badge">

          {
            getTypeLabel(
              image.imageType
            )
          }

        </span>


        {isCover && (

          <span className="project-images-cover-badge">

            <Star
              size={13}
            />

            Ảnh đại diện

          </span>
        )}


        <span className="project-images-view-overlay">

          Xem ảnh lớn

        </span>

      </button>


      <div className="project-images-card-body">

        <div className="project-images-card-info">

          <strong>

            {
              image.altText
              ||
              getTypeLabel(
                image.imageType
              )
            }

          </strong>


          <span>

            Thứ tự hiển thị:{" "}

            {
              image.sortOrder
              ??
              0
            }

          </span>

        </div>


        <div className="project-images-card-actions">

          {!isCover && (

            <button
              type="button"
              className="cover"
              disabled={
                saving
                ||
                deleting
              }
              onClick={
                () =>
                  onSetCover(
                    image
                  )
              }
            >

              {saving
                ? (

                  <LoaderCircle
                    size={15}
                    className="project-images-spin"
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
            className="edit"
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
            className="danger"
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
                  className="project-images-spin"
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

      <div className="project-images-broken-image">

        <ImageIcon
          size={28}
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
   SUMMARY CARD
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

          ? "project-images-summary-card highlighted"

          : "project-images-summary-card"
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

      imageType:
        image.imageType
        ||
        "GALLERY",

      primary:
        Boolean(
          image.primary
        ),
    })
  );
}


/* =====================================================
   TYPE LABEL
===================================================== */

function getTypeLabel(
  value
) {

  return (
    IMAGE_TYPES.find(
      (item) =>
        item.value
        ===
        value
    )?.label
    ||
    "Ảnh dự án"
  );
}


/* =====================================================
   SALE STATUS
===================================================== */

function translateSaleStatus(
  value
) {

  const map = {

    UPCOMING:
      "Sắp mở bán",

    SELLING:
      "Đang mở bán",

    HANDED_OVER:
      "Đã bàn giao",
  };


  return (
    map[value]
    ||
    "Chưa cập nhật"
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

      // fallback phía dưới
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
      Array.isArray(
        data.errors
      )

        ? data.errors[0]

        : Object.values(
            data.errors
          )[0];


    if (
      typeof firstError
      ===
      "string"
    ) {

      return firstError;
    }


    if (
      firstError?.message
    ) {

      return firstError.message;
    }


    if (
      firstError?.defaultMessage
    ) {

      return firstError.defaultMessage;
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

const IMAGE_MANAGER_STYLES = `

.project-images-page {
  display: flex;
  flex-direction: column;
  gap: 22px;

  font-size: 14px;
}


/* =====================================================
   TOP
===================================================== */

.project-images-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;

  gap: 24px;

  padding: 28px 30px;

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


.project-images-top-left {
  min-width: 0;

  display: flex;
  align-items: flex-start;

  gap: 17px;
}


.project-images-back {
  min-height: 42px;

  flex-shrink: 0;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  padding: 0 13px;

  border: 1px solid #dce6e2;
  border-radius: 11px;

  background: white;

  color: #53675f;

  font-size: 12px;
  font-weight: 800;

  cursor: pointer;
}


.project-images-back:hover {
  border-color: #9fcdbf;

  background: #f7fcfa;

  color: #08785a;
}


.project-images-heading {
  min-width: 0;
}


.project-images-eyebrow {
  display: block;

  color: #08785a;

  font-size: 10px;
  font-weight: 850;
  letter-spacing: 1.25px;
}


.project-images-top h1 {
  margin: 7px 0;

  color: #243b33;

  font-size: 29px;
  line-height: 1.25;
}


.project-images-top p {
  max-width: 680px;

  margin: 0;

  color: #71857d;

  font-size: 13px;
  line-height: 1.7;
}


.project-images-top-actions {
  flex-shrink: 0;

  display: flex;
  align-items: center;
  flex-wrap: wrap;

  gap: 9px;
}


.project-images-secondary-button {
  min-height: 42px;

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


.project-images-secondary-button:hover {
  border-color: #9ccabc;

  background: #f7fbf9;

  color: #08785a;
}


/* =====================================================
   PROJECT OVERVIEW
===================================================== */

.project-images-project-overview {
  display: grid;

  grid-template-columns:
    260px
    minmax(0, 1fr);

  gap: 22px;

  padding: 20px;

  border: 1px solid #e4ebe8;
  border-radius: 18px;

  background: white;

  box-shadow:
    0 8px 26px
    rgba(24, 65, 53, .04);
}


.project-images-project-cover {
  height: 165px;

  overflow: hidden;

  border: 1px solid #dfe8e4;
  border-radius: 14px;

  background: #eef4f1;
}


.project-images-project-cover img {
  width: 100%;
  height: 100%;

  display: block;

  object-fit: cover;
}


.project-images-project-cover-empty {
  width: 100%;
  height: 100%;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 8px;

  color: #82928c;
}


.project-images-project-cover-empty span {
  font-size: 11px;
  font-weight: 750;
}


.project-images-project-info {
  min-width: 0;

  display: flex;
  flex-direction: column;
  justify-content: center;
}


.project-images-project-label {
  color: #08785a;

  font-size: 9px;
  font-weight: 850;
  letter-spacing: 1px;
}


.project-images-project-info h2 {
  margin: 6px 0 10px;

  color: #2d443c;

  font-size: 21px;
}


.project-images-project-meta {
  display: flex;
  flex-wrap: wrap;

  gap: 8px;
}


.project-images-project-meta > span {
  padding: 7px 9px;

  border: 1px solid #e1e9e6;
  border-radius: 8px;

  background: #f9fbfa;

  color: #71847c;

  font-size: 11px;
}


.project-images-project-meta strong {
  color: #3d554c;
}


.project-images-project-info > p {
  max-width: 700px;

  margin: 11px 0 0;

  color: #7c8d86;

  font-size: 11px;
  line-height: 1.65;
}


/* =====================================================
   ALERT
===================================================== */

.project-images-alert {
  display: flex;
  align-items: flex-start;

  gap: 8px;

  padding: 13px 15px;

  border-radius: 11px;

  font-size: 12px;
  font-weight: 700;
  line-height: 1.55;
}


.project-images-alert svg {
  flex-shrink: 0;

  margin-top: 1px;
}


.project-images-alert.error {
  border: 1px solid #fecaca;

  background: #fff5f5;

  color: #b42318;
}


.project-images-alert.success {
  border: 1px solid #bbf7d0;

  background: #f0fdf4;

  color: #166534;
}


/* =====================================================
   SUMMARY
===================================================== */

.project-images-summary {
  display: grid;

  grid-template-columns:
    repeat(
      5,
      minmax(0, 1fr)
    );

  gap: 12px;
}


.project-images-summary-card {
  padding: 18px 19px;

  border: 1px solid #e4ebe8;
  border-radius: 14px;

  background: white;

  box-shadow:
    0 5px 18px
    rgba(24, 65, 53, .025);
}


.project-images-summary-card.highlighted {
  border-color: #b7dcd1;

  background:
    linear-gradient(
      135deg,
      #ffffff,
      #f0faf6
    );
}


.project-images-summary-card span {
  display: block;

  color: #7d8f87;

  font-size: 11px;
  font-weight: 750;
}


.project-images-summary-card strong {
  display: block;

  margin-top: 6px;

  color: #294139;

  font-size: 25px;
}


.project-images-summary-card.highlighted strong {
  color: #08785a;
}


/* =====================================================
   GUIDE
===================================================== */

.project-images-guide {
  display: flex;
  align-items: flex-start;

  gap: 13px;

  padding: 16px 18px;

  border: 1px solid #dbeae4;
  border-radius: 14px;

  background: #f5fbf8;
}


.project-images-guide-icon {
  width: 43px;
  height: 43px;

  flex-shrink: 0;

  display: grid;
  place-items: center;

  border-radius: 11px;

  background: #08785a;

  color: white;
}


.project-images-guide strong {
  color: #324a41;

  font-size: 13px;
}


.project-images-guide p {
  margin: 5px 0 0;

  color: #71867d;

  font-size: 11px;
  line-height: 1.7;
}


/* =====================================================
   SECTION
===================================================== */

.project-images-section {
  overflow: hidden;

  border: 1px solid #e4ebe8;
  border-radius: 17px;

  background: white;

  box-shadow:
    0 8px 26px
    rgba(24, 65, 53, .04);
}


.project-images-section.type-cover {
  border-color: #cfe5dd;
}


.project-images-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 20px;

  padding: 19px 21px;

  border-bottom: 1px solid #edf1f0;

  background: #fcfefd;
}


.project-images-section.type-cover
.project-images-section-head {
  background:
    linear-gradient(
      135deg,
      #f9fdfb,
      #edf8f4
    );
}


.project-images-section-title {
  display: flex;
  align-items: flex-start;

  gap: 12px;
}


.project-images-section-icon {
  width: 43px;
  height: 43px;

  flex-shrink: 0;

  display: grid;
  place-items: center;

  border-radius: 11px;

  background: #eaf7f2;

  color: #08785a;
}


.project-images-section.type-cover
.project-images-section-icon {
  background: #08785a;

  color: white;
}


.project-images-section-name {
  display: flex;
  align-items: center;
  flex-wrap: wrap;

  gap: 8px;
}


.project-images-section-name h2 {
  margin: 0;

  color: #30463e;

  font-size: 17px;
}


.project-images-section-name span {
  padding: 4px 8px;

  border-radius: 999px;

  background: #edf5f2;

  color: #60756d;

  font-size: 9px;
  font-weight: 800;
}


.project-images-section-title p {
  max-width: 680px;

  margin: 6px 0 0;

  color: #7d8f88;

  font-size: 11px;
  line-height: 1.6;
}


.project-images-upload-button {
  min-height: 41px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  padding: 0 14px;

  border: 0;
  border-radius: 10px;

  background: #08785a;

  color: white;

  font-size: 11px;
  font-weight: 800;

  cursor: pointer;
}


.project-images-upload-button:hover {
  background: #06694f;
}


.project-images-upload-button:disabled {
  opacity: .55;

  cursor: not-allowed;
}


/* =====================================================
   DROPZONE
===================================================== */

.project-images-dropzone {
  display: flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  margin: 15px 15px 0;
  padding: 11px 14px;

  border: 1px dashed #cbdad4;
  border-radius: 10px;

  background: #fafcfb;

  color: #778a82;

  font-size: 10px;

  transition:
    border-color .2s ease,
    background .2s ease,
    color .2s ease;
}


.project-images-dropzone strong {
  color: #486158;
}


.project-images-dropzone.active {
  border-color: #63b89e;

  background: #edf9f4;

  color: #08785a;
}


/* =====================================================
   GRID
===================================================== */

.project-images-grid {
  display: grid;

  grid-template-columns:
    repeat(
      3,
      minmax(0, 1fr)
    );

  gap: 15px;

  padding: 15px;
}


.project-images-card {
  overflow: hidden;

  border: 1px solid #e2e9e6;
  border-radius: 13px;

  background: #fff;

  transition:
    border-color .2s ease,
    box-shadow .2s ease,
    transform .2s ease;
}


.project-images-card:hover {
  border-color: #bad7ce;

  transform: translateY(-2px);

  box-shadow:
    0 10px 28px
    rgba(18, 70, 54, .08);
}


.project-images-card-preview {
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


.project-images-card-preview img {
  width: 100%;
  height: 100%;

  display: block;

  object-fit: cover;

  transition:
    transform .3s ease;
}


.project-images-card:hover
.project-images-card-preview img {
  transform: scale(1.035);
}


.project-images-type-badge,
.project-images-cover-badge {
  position: absolute;

  top: 9px;

  display: inline-flex;
  align-items: center;

  gap: 4px;

  padding: 5px 8px;

  border-radius: 999px;

  font-size: 8px;
  font-weight: 850;

  backdrop-filter: blur(6px);
}


.project-images-type-badge {
  right: 9px;

  background: rgba(255, 255, 255, .88);

  color: #3d564d;
}


.project-images-cover-badge {
  left: 9px;

  background: rgba(8, 120, 90, .9);

  color: white;
}


.project-images-view-overlay {
  position: absolute;

  left: 50%;
  bottom: 10px;

  padding: 6px 9px;

  border-radius: 999px;

  background: rgba(20, 34, 29, .72);

  color: white;

  font-size: 8px;
  font-weight: 800;

  opacity: 0;

  transform:
    translate(-50%, 5px);

  transition:
    opacity .2s ease,
    transform .2s ease;
}


.project-images-card-preview:hover
.project-images-view-overlay {
  opacity: 1;

  transform:
    translate(-50%, 0);
}


.project-images-card-body {
  padding: 13px;
}


.project-images-card-info strong {
  overflow: hidden;

  display: block;

  color: #3d524a;

  font-size: 12px;
  line-height: 1.45;

  text-overflow: ellipsis;
  white-space: nowrap;
}


.project-images-card-info span {
  display: block;

  margin-top: 4px;

  color: #87968f;

  font-size: 10px;
}


.project-images-card-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;

  gap: 6px;

  margin-top: 12px;

  padding-top: 11px;

  border-top: 1px solid #edf1ef;
}


.project-images-card-actions button {
  min-height: 34px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 5px;

  padding: 0 9px;

  border: 1px solid #e0e7e4;
  border-radius: 8px;

  background: white;

  color: #5d726a;

  font-size: 9px;
  font-weight: 800;

  cursor: pointer;
}


.project-images-card-actions button:hover {
  border-color: #9bc9bb;

  background: #f6fbf9;

  color: #08785a;
}


.project-images-card-actions button.cover {
  border-color: #b7dcd1;

  background: #eff9f5;

  color: #08785a;
}


.project-images-card-actions button.danger {
  color: #b42318;
}


.project-images-card-actions button.danger:hover {
  border-color: #fecaca;

  background: #fff5f5;

  color: #d92d20;
}


.project-images-card-actions button:disabled {
  opacity: .45;

  cursor: not-allowed;
}


/* =====================================================
   EMPTY
===================================================== */

.project-images-empty {
  min-height: 230px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  padding: 30px;

  color: #8c9a95;

  text-align: center;
}


.project-images-empty-icon {
  width: 58px;
  height: 58px;

  display: grid;
  place-items: center;

  border-radius: 16px;

  background: #edf7f3;

  color: #08785a;
}


.project-images-empty strong {
  margin-top: 11px;

  color: #536960;

  font-size: 13px;
}


.project-images-empty span {
  max-width: 480px;

  margin-top: 5px;

  font-size: 10px;
  line-height: 1.6;
}


.project-images-empty button {
  min-height: 38px;

  display: inline-flex;
  align-items: center;

  gap: 6px;

  margin-top: 13px;
  padding: 0 12px;

  border: 1px solid #bfdbd1;
  border-radius: 9px;

  background: #f4fbf8;

  color: #08785a;

  font-size: 10px;
  font-weight: 800;

  cursor: pointer;
}


/* =====================================================
   SAFE IMAGE
===================================================== */

.project-images-broken-image {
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


.project-images-broken-image span {
  font-size: 9px;
  font-weight: 700;
}


/* =====================================================
   LOADING
===================================================== */

.project-images-loading {
  min-height: 480px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 11px;

  color: #08785a;
}


.project-images-loading strong {
  color: #5c7068;

  font-size: 13px;
}


.project-images-spin {
  animation:
    projectImagesSpin
    .8s
    linear
    infinite;
}


@keyframes projectImagesSpin {

  to {
    transform:
      rotate(360deg);
  }
}


/* =====================================================
   EDIT MODAL
===================================================== */

.project-images-modal-backdrop,
.project-images-preview-backdrop {
  position: fixed;

  inset: 0;

  z-index: 1100;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 20px;

  background:
    rgba(
      16,
      27,
      23,
      .66
    );

  backdrop-filter:
    blur(5px);
}


.project-images-modal {
  width:
    min(
      680px,
      100%
    );

  max-height:
    calc(
      100vh - 40px
    );

  overflow-y: auto;

  border-radius: 18px;

  background: white;

  box-shadow:
    0 30px 90px
    rgba(0, 0, 0, .29);
}


.project-images-modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;

  gap: 16px;

  padding: 19px 21px;

  border-bottom:
    1px solid
    #e8eeec;
}


.project-images-modal-head span {
  color: #08785a;

  font-size: 9px;
  font-weight: 850;
  letter-spacing: 1px;
}


.project-images-modal-head h2 {
  margin: 4px 0 0;

  color: #31473f;

  font-size: 18px;
}


.project-images-modal-head p {
  margin: 5px 0 0;

  color: #7c8e87;

  font-size: 10px;
  line-height: 1.55;
}


.project-images-modal-head > button,
.project-images-preview-close {
  width: 38px;
  height: 38px;

  flex-shrink: 0;

  display: grid;
  place-items: center;

  border:
    1px solid
    #e0e7e4;

  border-radius: 9px;

  background: white;

  color: #64756f;

  cursor: pointer;
}


.project-images-modal-preview {
  height: 310px;

  overflow: hidden;

  background: #eef2f0;
}


.project-images-modal-preview img {
  width: 100%;
  height: 100%;

  display: block;

  object-fit: contain;
}


.project-images-modal-form {
  display: grid;

  grid-template-columns:
    1fr
    1fr;

  gap: 14px;

  padding: 20px 21px;
}


.project-images-modal-form label {
  display: flex;
  flex-direction: column;

  gap: 7px;
}


.project-images-modal-form label > span {
  color: #556861;

  font-size: 11px;
  font-weight: 800;
}


.project-images-modal-form label:nth-child(2) {
  grid-column:
    1 / -1;
}


.project-images-modal-form input,
.project-images-modal-form select {
  width: 100%;
  min-height: 43px;

  box-sizing: border-box;

  padding: 0 11px;

  border:
    1px solid
    #dfe7e4;

  border-radius: 9px;

  outline: none;

  background: #fbfcfc;

  color: #3b5048;

  font-family: inherit;
  font-size: 12px;
}


.project-images-modal-form input:focus,
.project-images-modal-form select:focus {
  border-color: #8ac6b5;

  box-shadow:
    0 0 0 3px
    rgba(8, 120, 90, .07);
}


.project-images-modal-form label > small {
  color: #899891;

  font-size: 9px;
  line-height: 1.5;
}


.project-images-select-wrap {
  position: relative;
}


.project-images-select-wrap select {
  appearance: none;

  padding-right: 32px;
}


.project-images-select-wrap svg {
  position: absolute;

  right: 10px;
  top: 50%;

  pointer-events: none;

  color: #87948f;

  transform:
    translateY(-50%);
}


.project-images-checkbox {
  grid-column:
    1 / -1;

  display: grid !important;

  grid-template-columns:
    auto
    auto
    1fr;

  align-items: center;

  gap: 9px !important;

  padding: 12px;

  border:
    1px solid
    #dfe8e5;

  border-radius: 10px;

  background: #f8fbfa;

  cursor: pointer;
}


.project-images-checkbox input {
  position: absolute;

  width: 1px;
  height: 1px;

  opacity: 0;
}


.project-images-checkbox-box {
  width: 22px;
  height: 22px;

  display: grid;
  place-items: center;

  border:
    1px solid
    #c8d7d1;

  border-radius: 6px;

  background: white;

  color: white;
}


.project-images-checkbox
input:checked
+
.project-images-checkbox-box {
  border-color: #08785a;

  background: #08785a;
}


.project-images-checkbox strong {
  display: block;

  color: #40574f;

  font-size: 11px;
}


.project-images-checkbox small {
  display: block;

  margin-top: 3px;

  color: #81918b;

  font-size: 9px;
  line-height: 1.5;
}


.project-images-modal-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;

  gap: 9px;

  padding:
    15px 21px 20px;

  border-top:
    1px solid
    #edf1ef;
}


.project-images-cancel,
.project-images-save {
  min-height: 42px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  padding: 0 15px;

  border-radius: 9px;

  font-size: 11px;
  font-weight: 800;

  cursor: pointer;
}


.project-images-cancel {
  border:
    1px solid
    #dde5e2;

  background: white;

  color: #60736c;
}


.project-images-save {
  border: 0;

  background: #08785a;

  color: white;
}


.project-images-save:hover {
  background: #06694f;
}


.project-images-save:disabled,
.project-images-cancel:disabled {
  opacity: .55;

  cursor: not-allowed;
}


/* =====================================================
   PREVIEW MODAL
===================================================== */

.project-images-preview-backdrop {
  z-index: 1200;
}


.project-images-preview-modal {
  position: relative;

  width:
    min(
      1050px,
      100%
    );

  max-height:
    calc(
      100vh - 40px
    );

  overflow: hidden;

  border-radius: 18px;

  background: #17211d;

  box-shadow:
    0 30px 100px
    rgba(0, 0, 0, .38);
}


.project-images-preview-close {
  position: absolute;

  z-index: 3;

  right: 14px;
  top: 14px;

  border-color:
    rgba(
      255,
      255,
      255,
      .24
    );

  background:
    rgba(
      20,
      32,
      28,
      .72
    );

  color: white;
}


.project-images-preview-image {
  height:
    min(
      70vh,
      700px
    );

  display: flex;
  align-items: center;
  justify-content: center;

  background: #111915;
}


.project-images-preview-image img {
  max-width: 100%;
  max-height: 100%;

  display: block;

  object-fit: contain;
}


.project-images-preview-info {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 20px;

  padding: 15px 18px;

  background: white;
}


.project-images-preview-info span {
  display: block;

  color: #08785a;

  font-size: 9px;
  font-weight: 850;
}


.project-images-preview-info strong {
  display: block;

  margin-top: 3px;

  color: #31463f;

  font-size: 13px;
}


.project-images-preview-info small {
  color: #7e9088;

  font-size: 10px;
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width: 1100px
) {

  .project-images-summary {
    grid-template-columns:
      repeat(
        3,
        minmax(
          0,
          1fr
        )
      );
  }


  .project-images-grid {
    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }
}


@media (
  max-width: 900px
) {

  .project-images-top {
    flex-direction:
      column;
  }


  .project-images-top-actions {
    width: 100%;
  }


  .project-images-project-overview {
    grid-template-columns:
      210px
      minmax(
        0,
        1fr
      );
  }
}


@media (
  max-width: 720px
) {

  .project-images-top-left {
    flex-direction:
      column;
  }


  .project-images-back {
    width:
      fit-content;
  }


  .project-images-top h1 {
    font-size: 25px;
  }


  .project-images-project-overview {
    grid-template-columns:
      1fr;
  }


  .project-images-project-cover {
    height: 240px;
  }


  .project-images-summary {
    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }


  .project-images-section-head {
    align-items:
      flex-start;

    flex-direction:
      column;
  }


  .project-images-upload-button {
    width: 100%;
  }


  .project-images-section-head
  > div:last-child {
    width: 100%;
  }


  .project-images-grid {
    grid-template-columns:
      1fr;
  }


  .project-images-modal-form {
    grid-template-columns:
      1fr;
  }


  .project-images-modal-form
  label:nth-child(2),
  .project-images-checkbox {
    grid-column: auto;
  }
}


@media (
  max-width: 520px
) {

  .project-images-top {
    padding: 21px;
  }


  .project-images-top-actions,
  .project-images-secondary-button {
    width: 100%;
  }


  .project-images-summary {
    grid-template-columns:
      1fr 1fr;
  }


  .project-images-section-name h2 {
    font-size: 15px;
  }


  .project-images-dropzone {
    align-items:
      flex-start;
  }


  .project-images-card-actions button {
    flex: 1;
  }


  .project-images-modal-backdrop,
  .project-images-preview-backdrop {
    padding: 8px;
  }


  .project-images-modal {
    max-height:
      calc(
        100vh - 16px
      );
  }


  .project-images-preview-info {
    align-items:
      flex-start;

    flex-direction:
      column;
  }
}

`;