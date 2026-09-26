import {
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";

export default function PropertyFilter({
  filters,
  projects,
  propertyTypes,
  onChange,
  onSearch,
  onReset,
}) {

  const submit =
    (event) => {

      event.preventDefault();

      onSearch();
    };

  return (

    <form
      className="filter-card"
      onSubmit={submit}
    >

      <div className="filter-card-header">

        <div className="filter-card-title">

          <div className="filter-title-icon">
            <SlidersHorizontal
              size={18}
            />
          </div>

          <div>
            <span>BỘ LỌC</span>
            <h3>
              Tìm bất động sản
            </h3>
          </div>

        </div>

        <button
          type="button"
          className="reset-button"
          onClick={onReset}
        >
          <RotateCcw size={15} />
          Đặt lại
        </button>

      </div>

      <div className="filter-divider" />

      {/* KEYWORD */}

      <FilterItem label="Từ khóa">

        <div className="modern-input">

          <Search size={17} />

          <input
            value={
              filters.keyword
            }
            placeholder="Tên, mã BĐS, dự án..."
            onChange={(e) =>
              onChange(
                "keyword",
                e.target.value
              )
            }
          />

        </div>

      </FilterItem>

      {/* TRANSACTION */}

      <FilterItem label="Nhu cầu">

        <div className="transaction-selector">

          <button
            type="button"
            className={
              filters.transactionType
                === ""
                ? "active"
                : ""
            }
            onClick={() =>
              onChange(
                "transactionType",
                ""
              )
            }
          >
            Tất cả
          </button>

          <button
            type="button"
            className={
              filters.transactionType
                === "SALE"
                ? "active"
                : ""
            }
            onClick={() =>
              onChange(
                "transactionType",
                "SALE"
              )
            }
          >
            Mua
          </button>

          <button
            type="button"
            className={
              filters.transactionType
                === "RENT"
                ? "active"
                : ""
            }
            onClick={() =>
              onChange(
                "transactionType",
                "RENT"
              )
            }
          >
            Thuê
          </button>

        </div>

      </FilterItem>

      <FilterItem label="Dự án">

        <select
          value={
            filters.projectId
          }
          onChange={(e) =>
            onChange(
              "projectId",
              e.target.value
            )
          }
        >

          <option value="">
            Tất cả dự án
          </option>

          {projects.map(
            (project) => (

              <option
                key={project.id}
                value={project.id}
              >
                {project.name}
              </option>
            )
          )}

        </select>

      </FilterItem>

      <FilterItem label="Loại BĐS">

        <select
          value={
            filters.propertyTypeId
          }
          onChange={(e) =>
            onChange(
              "propertyTypeId",
              e.target.value
            )
          }
        >

          <option value="">
            Tất cả loại BĐS
          </option>

          {propertyTypes.map(
            (type) => (

              <option
                value={type.id}
                key={type.id}
              >
                {type.name}
              </option>
            )
          )}

        </select>

      </FilterItem>

      <FilterItem label="Khoảng giá">

        <div className="two-fields">

          <input
            type="number"
            min="0"
            placeholder="Từ"
            value={
              filters.minPrice
            }
            onChange={(e) =>
              onChange(
                "minPrice",
                e.target.value
              )
            }
          />

          <div className="field-separator">
            —
          </div>

          <input
            type="number"
            min="0"
            placeholder="Đến"
            value={
              filters.maxPrice
            }
            onChange={(e) =>
              onChange(
                "maxPrice",
                e.target.value
              )
            }
          />

        </div>

      </FilterItem>

      <FilterItem label="Diện tích">

        <div className="two-fields">

          <input
            type="number"
            min="0"
            placeholder="Từ m²"
            value={
              filters.minArea
            }
            onChange={(e) =>
              onChange(
                "minArea",
                e.target.value
              )
            }
          />

          <div className="field-separator">
            —
          </div>

          <input
            type="number"
            min="0"
            placeholder="Đến m²"
            value={
              filters.maxArea
            }
            onChange={(e) =>
              onChange(
                "maxArea",
                e.target.value
              )
            }
          />

        </div>

      </FilterItem>

      <div className="filter-grid-two">

        <FilterItem label="Phòng ngủ">

          <select
            value={
              filters.bedrooms
            }
            onChange={(e) =>
              onChange(
                "bedrooms",
                e.target.value
              )
            }
          >

            <option value="">
              Tất cả
            </option>

            <option value="1">
              1 phòng
            </option>

            <option value="2">
              2 phòng
            </option>

            <option value="3">
              3 phòng
            </option>

            <option value="4">
              4 phòng
            </option>

          </select>

        </FilterItem>

        <FilterItem label="Phòng tắm">

          <select
            value={
              filters.bathrooms
            }
            onChange={(e) =>
              onChange(
                "bathrooms",
                e.target.value
              )
            }
          >

            <option value="">
              Tất cả
            </option>

            <option value="1">
              1 phòng
            </option>

            <option value="2">
              2 phòng
            </option>

            <option value="3">
              3 phòng
            </option>

          </select>

        </FilterItem>

      </div>

      <FilterItem label="Hướng">

        <select
          value={
            filters.direction
          }
          onChange={(e) =>
            onChange(
              "direction",
              e.target.value
            )
          }
        >

          <option value="">
            Tất cả hướng
          </option>

          <option value="NORTH">
            Bắc
          </option>

          <option value="SOUTH">
            Nam
          </option>

          <option value="EAST">
            Đông
          </option>

          <option value="WEST">
            Tây
          </option>

          <option value="NORTHEAST">
            Đông Bắc
          </option>

          <option value="NORTHWEST">
            Tây Bắc
          </option>

          <option value="SOUTHEAST">
            Đông Nam
          </option>

          <option value="SOUTHWEST">
            Tây Nam
          </option>

        </select>

      </FilterItem>

      <div className="filter-grid-two">

        <FilterItem label="Nội thất">

          <select
            value={
              filters.furnitureStatus
            }
            onChange={(e) =>
              onChange(
                "furnitureStatus",
                e.target.value
              )
            }
          >

            <option value="">
              Tất cả
            </option>

            <option value="NONE">
              Không
            </option>

            <option value="BASIC">
              Cơ bản
            </option>

            <option value="FULL">
              Đầy đủ
            </option>

          </select>

        </FilterItem>

        <FilterItem label="Pháp lý">

          <select
            value={
              filters.legalStatus
            }
            onChange={(e) =>
              onChange(
                "legalStatus",
                e.target.value
              )
            }
          >

            <option value="">
              Tất cả
            </option>

            <option value="PINK_BOOK">
              Sổ hồng
            </option>

            <option value="SALE_CONTRACT">
              HĐ mua bán
            </option>

            <option value="WAITING_BOOK">
              Chờ sổ
            </option>

            <option value="OTHER">
              Khác
            </option>

          </select>

        </FilterItem>

      </div>

      <button
        className="filter-search-button"
        type="submit"
      >
        <Search size={18} />
        Tìm bất động sản
      </button>

    </form>
  );
}

function FilterItem({
  label,
  children,
}) {

  return (

    <div className="filter-item">

      <label>
        {label}
      </label>

      {children}

    </div>
  );
}