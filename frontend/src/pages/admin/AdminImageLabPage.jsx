import {
  useState,
} from "react";

import {
  Building2,
  Home,
  ImagePlus,
  Search,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

export default function AdminImageLabPage() {

  const navigate =
    useNavigate();

  const [type, setType] =
    useState("property");

  const [entityId, setEntityId] =
    useState("");

  const handleSubmit =
    (event) => {

      event.preventDefault();

      const id =
        entityId.trim();

      if (!id) {
        return;
      }

      navigate(
        `/admin/images/${type}/${id}`
      );
    };

  return (

    <div className="admin-page image-admin-page">

      <div className="admin-page-header">

        <div>

          <span>
            MEDIA MANAGEMENT
          </span>

          <h1>
            Quản lý hình ảnh
          </h1>

          <p>
            Thêm, sửa, xóa và thiết lập
            ảnh đại diện cho BĐS hoặc dự án.
          </p>

        </div>

      </div>

      <div className="image-lab-hero">

        <div className="image-lab-icon">

          <ImagePlus size={30} />

        </div>

        <div>

          <h2>
            Chọn đối tượng cần quản lý
          </h2>

          <p>
            Nhập ID của bất động sản hoặc dự án
            để mở trình quản lý hình ảnh.
          </p>

        </div>

      </div>

      <form
        className="image-lab-form"
        onSubmit={handleSubmit}
      >

        <div className="image-type-selector">

          <button
            type="button"
            className={
              type === "property"
                ? "active"
                : ""
            }
            onClick={() =>
              setType("property")
            }
          >

            <Home size={20} />

            <div>
              <strong>
                Bất động sản
              </strong>

              <span>
                Property Images
              </span>
            </div>

          </button>

          <button
            type="button"
            className={
              type === "project"
                ? "active"
                : ""
            }
            onClick={() =>
              setType("project")
            }
          >

            <Building2 size={20} />

            <div>
              <strong>
                Dự án
              </strong>

              <span>
                Project Images
              </span>
            </div>

          </button>

        </div>

        <div className="image-id-box">

          <label>
            ID
          </label>

          <div>

            <Search size={18} />

            <input
              type="number"
              min="1"
              value={entityId}
              onChange={(event) =>
                setEntityId(
                  event.target.value
                )
              }
              placeholder={
                type === "property"
                  ? "Ví dụ: 2"
                  : "Ví dụ: 1"
              }
              required
            />

          </div>

        </div>

        <button
          className="button button-primary image-open-button"
        >
          <ImagePlus size={18} />

          Mở quản lý ảnh
        </button>

      </form>

      <div className="image-lab-note">

        <strong>
          Ví dụ:
        </strong>

        Property ID 2 sẽ mở:

        <code>
          /admin/images/property/2
        </code>

      </div>

    </div>
  );
}