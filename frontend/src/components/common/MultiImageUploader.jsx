import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ImagePlus,
  Images,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

export default function MultiImageUploader({
  onUpload,
  uploading = false,
}) {

  const inputRef =
    useRef(null);

  const [files, setFiles] =
    useState([]);

  const [previews, setPreviews] =
    useState([]);

  const [dragActive, setDragActive] =
    useState(false);

  /*
   * Tạo preview local.
   */
  useEffect(() => {

    const next =
      files.map(
        (file) => ({
          file,

          url:
            URL.createObjectURL(
              file
            ),
        })
      );

    setPreviews(next);

    return () => {

      next.forEach(
        (item) =>
          URL.revokeObjectURL(
            item.url
          )
      );
    };

  }, [files]);

  const addFiles =
    (incomingFiles) => {

      const imageFiles =
        Array.from(
          incomingFiles
        )
          .filter(
            (file) =>
              [
                "image/jpeg",
                "image/png",
                "image/webp",
              ].includes(
                file.type
              )
          );

      setFiles(
        (current) => {

          const merged = [
            ...current,
            ...imageFiles,
          ];

          /*
           * Loại file trùng.
           */
          const unique =
            merged.filter(
              (
                file,
                index,
                array
              ) => {

                return (
                  array.findIndex(
                    (other) =>
                      other.name
                        === file.name
                      &&
                      other.size
                        === file.size
                      &&
                      other.lastModified
                        === file.lastModified
                  )
                  === index
                );
              }
            );

          return unique.slice(
            0,
            20
          );
        }
      );
    };

  const handleInput =
    (event) => {

      addFiles(
        event.target.files
      );

      /*
       * Cho phép chọn lại
       * cùng file sau này.
       */
      event.target.value = "";
    };

  const handleDrop =
    (event) => {

      event.preventDefault();

      setDragActive(false);

      addFiles(
        event.dataTransfer.files
      );
    };

  const removeFile =
    (index) => {

      setFiles(
        (current) =>
          current.filter(
            (_, i) =>
              i !== index
          )
      );
    };

  const clearAll = () => {

    setFiles([]);
  };

  const uploadAll =
    async () => {

      if (!files.length) {
        return;
      }

      const success =
        await onUpload(files);

      if (success !== false) {

        setFiles([]);
      }
    };

  return (

    <div className="multi-image-uploader">

      {/* DROP ZONE */}

      <div
        className={
          `image-drop-zone ${
            dragActive
              ? "drag-active"
              : ""
          }`
        }
        role="button"
        tabIndex={0}

        onClick={() =>
          inputRef.current
            ?.click()
        }

        onKeyDown={(event) => {

          if (
            event.key === "Enter"
            ||
            event.key === " "
          ) {

            inputRef.current
              ?.click();
          }
        }}

        onDragEnter={(event) => {

          event.preventDefault();

          setDragActive(true);
        }}

        onDragOver={(event) => {

          event.preventDefault();

          setDragActive(true);
        }}

        onDragLeave={(event) => {

          event.preventDefault();

          setDragActive(false);
        }}

        onDrop={
          handleDrop
        }
      >

        <input
          ref={inputRef}
          type="file"

          accept="
            image/jpeg,
            image/png,
            image/webp
          "

          multiple

          hidden

          onChange={
            handleInput
          }
        />

        <div className="drop-zone-icon">

          <UploadCloud
            size={34}
          />

        </div>

        <h3>
          Kéo thả ảnh vào đây
        </h3>

        <p>
          hoặc bấm để chọn ảnh
          từ máy tính
        </p>

        <span>
          JPG, PNG, WEBP • tối đa 20 ảnh
          • mỗi ảnh tối đa 10MB
        </span>

      </div>

      {/* SELECTED FILES */}

      {previews.length > 0 && (

        <div className="selected-images-panel">

          <div className="selected-images-header">

            <div>

              <Images size={18} />

              <strong>
                Đã chọn
                {" "}
                {previews.length}
                {" "}
                ảnh
              </strong>

            </div>

            <button
              type="button"
              onClick={
                clearAll
              }
            >

              <Trash2 size={15} />

              Xóa tất cả

            </button>

          </div>

          <div className="selected-image-grid">

            {previews.map(
              (
                item,
                index
              ) => (

                <div
                  className="selected-image-card"
                  key={
                    `${item.file.name}-${item.file.lastModified}`
                  }
                >

                  <img
                    src={item.url}
                    alt={
                      item.file.name
                    }
                  />

                  <button
                    type="button"
                    className="selected-image-remove"

                    onClick={() =>
                      removeFile(
                        index
                      )
                    }
                  >
                    <X size={16} />
                  </button>

                  <div className="selected-image-info">

                    <strong>
                      {item.file.name}
                    </strong>

                    <span>
                      {formatSize(
                        item.file.size
                      )}
                    </span>

                  </div>

                  {index === 0 && (

                    <span className="first-upload-badge">
                      Ảnh đầu tiên
                    </span>
                  )}

                </div>
              )
            )}

          </div>

          <button
            type="button"
            className="upload-selected-button"

            disabled={
              uploading
            }

            onClick={
              uploadAll
            }
          >

            <ImagePlus size={19} />

            {uploading
              ? "Đang tải ảnh lên..."
              : `Tải lên ${files.length} ảnh`
            }

          </button>

        </div>
      )}

    </div>
  );
}

function formatSize(bytes) {

  if (
    bytes < 1024 * 1024
  ) {

    return (
      Math.round(
        bytes / 1024
      )
      + " KB"
    );
  }

  return (
    (
      bytes
      /
      (1024 * 1024)
    ).toFixed(1)
    + " MB"
  );
}