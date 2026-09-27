import {
  useEffect,
  useState,
} from "react";

import {
  ArrowLeft,
  Check,
  Crown,
  ImageOff,
  Pencil,
  RefreshCcw,
  Trash2,
  X,
} from "lucide-react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  adminImageApi,
} from "../../api/adminImageApi";

import MultiImageUploader
  from "../../components/common/MultiImageUploader";

import {
  resolveImageUrl,
} from "../../utils/imageUrl";


export default function AdminImageManagerPage() {

  const {
    entityType,
    entityId,
  } =
    useParams();

  const [images, setImages] =
    useState([]);

  const [
    publicImages,
    setPublicImages,
  ] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [
    uploading,
    setUploading,
  ] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [
    publicError,
    setPublicError,
  ] =
    useState("");

  const [
    editingImage,
    setEditingImage,
  ] =
    useState(null);

  const [editForm, setEditForm] =
    useState({
      altText: "",
      sortOrder: 0,
    });

  const validType =
    entityType === "property"
    ||
    entityType === "project";

  const entityLabel =
    entityType === "property"
      ? "Bất động sản"
      : "Dự án";

  useEffect(() => {

    if (validType) {
      loadImages();
    }

  }, [
    entityType,
    entityId,
  ]);

  const loadImages =
    async () => {

      try {

        setLoading(true);
        setError("");
        setPublicError("");

        const adminResponse =
          await adminImageApi
            .getAdminImages(
              entityType,
              entityId
            );

        setImages(
          adminResponse.data
          || []
        );

        try {

          const response =
            await adminImageApi
              .getPublicImages(
                entityType,
                entityId
              );

          setPublicImages(
            response.data
            || []
          );

        } catch (error) {

          setPublicImages([]);

          setPublicError(
            error.response
              ?.data
              ?.message
            ||
            "API public chưa khả dụng"
          );
        }

      } catch (error) {

        setError(
          error.response
            ?.data
            ?.message
          ||
          `Không thể tải ảnh ${entityLabel.toLowerCase()}`
        );

      } finally {

        setLoading(false);
      }
    };

  /* =========================
     MULTI UPLOAD
  ========================= */

  const handleUpload =
    async (files) => {

      try {

        setUploading(true);
        setError("");
        setSuccess("");

        await adminImageApi
          .uploadImages(
            entityType,
            entityId,
            files
          );

        setSuccess(
          `Đã tải lên ${files.length} ảnh thành công.`
        );

        await loadImages();

        return true;

      } catch (error) {

        setError(
          error.response
            ?.data
            ?.message
          ||
          "Không thể tải ảnh lên"
        );

        return false;

      } finally {

        setUploading(false);
      }
    };

  /* =========================
     PRIMARY
  ========================= */

  const makePrimary =
    async (image) => {

      if (image.primary) {
        return;
      }

      try {

        setError("");
        setSuccess("");

        await adminImageApi
          .updateImage(
            entityType,
            entityId,
            image.id,
            {
              imageUrl:
                image.imageUrl,

              altText:
                image.altText
                || null,

              sortOrder:
                image.sortOrder
                ?? 0,

              primary: true,
            }
          );

        setSuccess(
          "Đã đổi ảnh đại diện."
        );

        await loadImages();

      } catch (error) {

        setError(
          error.response
            ?.data
            ?.message
          ||
          "Không thể đổi ảnh đại diện"
        );
      }
    };

  /* =========================
     EDIT
  ========================= */

  const openEdit =
    (image) => {

      setEditingImage(
        image
      );

      setEditForm({

        altText:
          image.altText
          || "",

        sortOrder:
          image.sortOrder
          ?? 0,
      });
    };

  const saveEdit =
    async () => {

      if (!editingImage) {
        return;
      }

      try {

        setError("");
        setSuccess("");

        await adminImageApi
          .updateImage(
            entityType,
            entityId,
            editingImage.id,
            {
              imageUrl:
                editingImage.imageUrl,

              altText:
                editForm.altText
                .trim()
                || null,

              sortOrder:
                Number(
                  editForm.sortOrder
                  || 0
                ),

              primary:
                editingImage.primary,
            }
          );

        setEditingImage(
          null
        );

        setSuccess(
          "Cập nhật ảnh thành công."
        );

        await loadImages();

      } catch (error) {

        setError(
          error.response
            ?.data
            ?.message
          ||
          "Không thể cập nhật ảnh"
        );
      }
    };

  /* =========================
     DELETE
  ========================= */

  const deleteImage =
    async (image) => {

      const confirmed =
        window.confirm(
          "Bạn có chắc muốn xóa ảnh này?"
        );

      if (!confirmed) {
        return;
      }

      try {

        setError("");
        setSuccess("");

        await adminImageApi
          .deleteImage(
            entityType,
            entityId,
            image.id
          );

        setSuccess(
          "Đã xóa ảnh."
        );

        await loadImages();

      } catch (error) {

        setError(
          error.response
            ?.data
            ?.message
          ||
          "Không thể xóa ảnh"
        );
      }
    };

  if (!validType) {

    return (

      <div className="admin-page">

        <div className="alert alert-error">
          Loại đối tượng không hợp lệ.
        </div>

      </div>
    );
  }

  return (

    <div className="admin-page admin-image-manager">

      {/* HEADER */}

      <div className="image-manager-header">

        <div>

          <Link
            to="/admin/images"
            className="image-manager-back"
          >
            <ArrowLeft size={17} />

            Quản lý ảnh
          </Link>

          <span>
            MEDIA MANAGER
          </span>

          <h1>
            {entityLabel}
            {" "}
            #{entityId}
          </h1>

          <p>
            Kéo thả hoặc chọn nhiều ảnh
            trực tiếp từ máy tính.
          </p>

        </div>

        <button
          type="button"
          className="image-refresh-button"
          onClick={
            loadImages
          }
        >
          <RefreshCcw size={17} />
          Làm mới
        </button>

      </div>

      {error && (

        <div className="alert alert-error">
          {error}
        </div>
      )}

      {success && (

        <div className="image-success">

          <Check size={17} />

          {success}

        </div>
      )}

      {/* UPLOAD */}

      <section className="admin-upload-section">

        <div className="admin-upload-heading">

          <span>
            UPLOAD
          </span>

          <h2>
            Thêm hình ảnh
          </h2>

          <p>
            Bấm vào vùng bên dưới hoặc kéo
            ảnh trực tiếp từ File Explorer.
          </p>

        </div>

        <MultiImageUploader
          uploading={
            uploading
          }
          onUpload={
            handleUpload
          }
        />

      </section>

      {/* CURRENT IMAGES */}

      <section className="admin-image-list-section">

        <div className="admin-image-list-header">

          <div>

            <span>
              IMAGE LIBRARY
            </span>

            <h2>
              Hình ảnh hiện tại
            </h2>

          </div>

          <strong>
            {loading
              ? "Đang tải..."
              : `${images.length} ảnh`
            }
          </strong>

        </div>

        {loading ? (

          <div className="admin-images-empty">
            Đang tải hình ảnh...
          </div>

        ) : images.length === 0 ? (

          <div className="admin-images-empty">

            <ImageOff size={46} />

            <h3>
              Chưa có hình ảnh
            </h3>

            <p>
              Kéo ảnh vào vùng upload phía trên.
            </p>

          </div>

        ) : (

          <div className="admin-image-grid">

            {images.map(
              (
                image,
                index
              ) => (

                <article
                  className="admin-image-card"
                  key={image.id}
                >

                  <div className="admin-image-preview">

                    <img
                      src={
                        resolveImageUrl(
                          image.imageUrl
                        )
                      }
                      alt={
                        image.altText
                        || ""
                      }
                    />

                    <span className="image-order">
                      #{index + 1}
                    </span>

                    {image.primary && (

                      <span className="image-primary-badge">

                        <Crown size={13} />

                        Đại diện

                      </span>
                    )}

                  </div>

                  <div className="admin-image-body">

                    <h3>
                      {image.altText
                        || "Hình ảnh bất động sản"
                      }
                    </h3>

                    <div className="admin-image-meta">

                      <span>
                        ID {image.id}
                      </span>

                      <span>
                        Thứ tự {image.sortOrder}
                      </span>

                    </div>

                    <div className="admin-image-actions">

                      {!image.primary && (

                        <button
                          type="button"
                          className="image-action-primary"

                          onClick={() =>
                            makePrimary(
                              image
                            )
                          }
                        >

                          <Crown size={15} />

                          Đặt đại diện

                        </button>
                      )}

                      <button
                        type="button"

                        onClick={() =>
                          openEdit(
                            image
                          )
                        }
                      >

                        <Pencil size={15} />

                        Chỉnh sửa

                      </button>

                      <button
                        type="button"
                        className="danger"

                        onClick={() =>
                          deleteImage(
                            image
                          )
                        }
                      >

                        <Trash2 size={15} />

                        Xóa

                      </button>

                    </div>

                  </div>

                </article>
              )
            )}

          </div>
        )}

      </section>

      {/* PUBLIC TEST */}

      <section className="public-image-test">

        <div className="public-image-test-header">

          <div>

            <span>
              WEBSITE PREVIEW
            </span>

            <h2>
              Ảnh khách hàng nhìn thấy
            </h2>

          </div>

          {!publicError && (

            <div className="public-api-ok">

              <Check size={15} />

              Hoạt động

            </div>
          )}

        </div>

        {publicError ? (

          <div className="public-api-warning">

            {publicError}

          </div>

        ) : publicImages.length === 0 ? (

          <div className="admin-images-empty compact">

            Chưa có ảnh public.

          </div>

        ) : (

          <div className="public-image-strip">

            {publicImages.map(
              (image) => (

                <div
                  key={image.id}
                  className={
                    image.primary
                      ? "primary"
                      : ""
                  }
                >

                  <img
                    src={
                      resolveImageUrl(
                        image.imageUrl
                      )
                    }
                    alt={
                      image.altText
                      || ""
                    }
                  />

                  {image.primary && (

                    <span>
                      Ảnh đại diện
                    </span>
                  )}

                </div>
              )
            )}

          </div>
        )}

      </section>

      {/* EDIT MODAL */}

      {editingImage && (

        <div className="image-edit-overlay">

          <div className="image-edit-modal">

            <div className="image-edit-header">

              <div>

                <span>
                  CHỈNH SỬA
                </span>

                <h2>
                  Thông tin ảnh
                </h2>

              </div>

              <button
                type="button"
                onClick={() =>
                  setEditingImage(
                    null
                  )
                }
              >
                <X size={20} />
              </button>

            </div>

            <img
              className="edit-image-preview"
              src={
                resolveImageUrl(
                  editingImage.imageUrl
                )
              }
              alt=""
            />

            <label>
              Mô tả ảnh
            </label>

            <input
              value={
                editForm.altText
              }
              onChange={(event) =>
                setEditForm(
                  (current) => ({
                    ...current,

                    altText:
                      event.target
                        .value,
                  })
                )
              }
            />

            <label>
              Thứ tự
            </label>

            <input
              type="number"
              min="0"
              value={
                editForm.sortOrder
              }
              onChange={(event) =>
                setEditForm(
                  (current) => ({
                    ...current,

                    sortOrder:
                      event.target
                        .value,
                  })
                )
              }
            />

            <button
              type="button"
              className="button button-primary image-edit-save"

              onClick={
                saveEdit
              }
            >
              Lưu thay đổi
            </button>

          </div>

        </div>
      )}

    </div>
  );
}