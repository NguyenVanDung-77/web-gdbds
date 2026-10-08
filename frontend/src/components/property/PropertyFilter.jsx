
import { useEffect, useState } from "react";
import {
  ChevronDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";

// =====================================================
// DANH SACH LUA CHON
// =====================================================

const DIRECTIONS = [
  ["NORTH", "Bắc"],
  ["SOUTH", "Nam"],
  ["EAST", "Đông"],
  ["WEST", "Tây"],
  ["NORTHEAST", "Đông Bắc"],
  ["NORTHWEST", "Tây Bắc"],
  ["SOUTHEAST", "Đông Nam"],
  ["SOUTHWEST", "Tây Nam"],
];

const FURNITURE = [
  ["NONE", "Không nội thất"],
  ["BASIC", "Nội thất cơ bản"],
  ["FULL", "Đầy đủ nội thất"],
];

const LEGAL = [
  ["PINK_BOOK", "Sổ hồng"],
  ["SALE_CONTRACT", "Hợp đồng mua bán"],
  ["WAITING_BOOK", "Đang chờ sổ"],
  ["OTHER", "Khác"],
];

const RENT_FIELDS = [
  "minDepositMonths",
  "maxDepositMonths",
  "paymentCycleMonths",
  "monthlyCostsKeyword",
];

const SALE_FIELDS = [
  "saleTransferType",
  "occupancyStatus",
  "transferFeeKeyword",
];

// =====================================================
// DON VI GIA
//
// MILLION : 1 = 1.000.000 dong
// BILLION : 1 = 1.000.000.000 dong
// =====================================================

const PRICE_UNITS = {
  MILLION: {
    label: "Triệu",
    multiplier: 1_000_000,
  },
  BILLION: {
    label: "Tỷ",
    multiplier: 1_000_000_000,
  },
};

function getDefaultPriceUnit(transactionType) {
  if (transactionType === "SALE") {
    return "BILLION";
  }

  return "MILLION";
}

// Chuyen so tien day du thanh so tien ngan gon.
// VD: 15.000.000 -> 15 (trieu)
// VD: 1.500.000.000 -> 1.5 (ty)
function priceToShortValue(price, unit) {
  if (
    price === undefined ||
    price === null ||
    String(price).trim() === ""
  ) {
    return "";
  }

  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return "";
  }

  const multiplier =
    PRICE_UNITS[unit]?.multiplier || 1_000_000;

  return String(amount / multiplier);
}

// Chuyen so tien ngan gon thanh VND.
// VD: 15 + MILLION = 15000000
// VD: 1.5 + BILLION = 1500000000
function shortValueToPrice(value, unit) {
  const text = String(value ?? "")
    .trim()
    .replace(",", ".");

  if (text === "" || text === ".") {
    return "";
  }

  const amount = Number(text);

  if (!Number.isFinite(amount) || amount < 0) {
    return "";
  }

  const multiplier =
    PRICE_UNITS[unit]?.multiplier || 1_000_000;

  return String(
    Math.round(amount * multiplier)
  );
}

function formatVnd(value) {
  if (
    value === undefined ||
    value === null ||
    String(value).trim() === ""
  ) {
    return "";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "";
  }

  return (
    new Intl.NumberFormat("vi-VN").format(amount) +
    " đ"
  );
}

// =====================================================
// O NHAP GIA RUT GON
//
// Dung state rieng de nguoi dung co the nhap:
// 1.
// 1.5
// 1,5
// 0.75
//
// Khong lam mat dau cham khi dang nhap.
// =====================================================

function PriceAmountInput({
  name,
  label,
  placeholder,
  value,
  unit,
  onChange,
}) {
  const [draft, setDraft] = useState(() =>
    priceToShortValue(value, unit)
  );

  const [focused, setFocused] = useState(false);

  // Dong bo khi reset, chuyen trang, doi URL
  // hoac thay doi don vi.
  useEffect(() => {
    if (!focused) {
      setDraft(
        priceToShortValue(value, unit)
      );
    }
  }, [value, unit, focused]);

  const handleInputChange = (event) => {
    const nextValue = event.target.value
      .replace(",", ".")
      .replace(/\s/g, "");

    // Cho phep nhap so thap phan,
    // khong cho nhap chu cai.
    const validNumberPattern =
      /^(?:\d+(?:\.\d*)?|\.\d*)?$/;

    if (
      !validNumberPattern.test(nextValue)
    ) {
      return;
    }

    setDraft(nextValue);

    onChange(
      name,
      shortValueToPrice(
        nextValue,
        unit
      )
    );
  };

  return (
    <input
      className="vt-filter-input vt-price-input"
      type="text"
      inputMode="decimal"
      autoComplete="off"
      aria-label={label}
      placeholder={placeholder}
      value={draft}
      onFocus={() => setFocused(true)}
      onChange={handleInputChange}
      onBlur={() => setFocused(false)}
    />
  );
}

// =====================================================
// LABEL CUA BO LOC
// =====================================================

function FilterItem({
  label,
  children,
  hint,
}) {
  return (
    <div className="filter-item">
      <div className="filter-item-label">
        <span />
        {label}
      </div>

      {children}

      {hint && (
        <small className="vt-filter-hint">
          {hint}
        </small>
      )}
    </div>
  );
}

// =====================================================
// NHOM BO LOC CO THE DONG / MO
// =====================================================

function FilterGroup({
  title,
  subtitle,
  children,
  initialOpen = true,
}) {
  const [opened, setOpened] =
    useState(initialOpen);

  return (
    <section className="vt-filter-group">
      <button
        type="button"
        className="vt-filter-group-toggle"
        aria-expanded={opened}
        onClick={() =>
          setOpened((current) => !current)
        }
      >
        <span>
          <strong>{title}</strong>

          {subtitle && (
            <small>{subtitle}</small>
          )}
        </span>

        <ChevronDown
          className={
            opened ? "opened" : ""
          }
          size={17}
        />
      </button>

      {opened && (
        <div className="vt-filter-group-content">
          {children}
        </div>
      )}
    </section>
  );
}

// =====================================================
// PROPERTY FILTER
// =====================================================

export default function PropertyFilter({
  filters = {},
  projects = [],
  propertyTypes = [],
  amenities = [],
  onChange,
  onSearch,
  onReset,
}) {
  const [error, setError] = useState("");

  const selectedTransaction =
    filters.transactionType || "";

  const [priceUnit, setPriceUnit] = useState(
    () =>
      getDefaultPriceUnit(
        selectedTransaction
      )
  );

  const current = (name) =>
    filters[name] ?? "";

  // =====================================================
  // CAP NHAT FIELD
  // =====================================================

  const change = (name, value) => {
    setError("");
    onChange(name, value);
  };

  // =====================================================
  // DOI NHU CAU BAN / THUE
  //
  // - RENT mac dinh gia TRIEU
  // - SALE mac dinh gia TY
  // - Xoa gia cu de tranh sai don vi
  // - Xoa dieu kien rieng cua giao dich cu
  // =====================================================

  const changeTransaction = (type) => {
    if (type === selectedTransaction) {
      return;
    }

    setError("");

    setPriceUnit(
      getDefaultPriceUnit(type)
    );

    // Xoa khoang gia cu khi chuyen loai.
    onChange("minPrice", "");
    onChange("maxPrice", "");

    // Xoa dieu kien thue / ban cu.
    for (const key of [
      ...RENT_FIELDS,
      ...SALE_FIELDS,
    ]) {
      if (current(key) !== "") {
        onChange(key, "");
      }
    }

    onChange(
      "transactionType",
      type
    );
  };

  // =====================================================
  // NHAP TEXT
  // =====================================================

  const textInput = (
    name,
    label,
    placeholder
  ) => (
    <input
      className="vt-filter-input"
      type="text"
      aria-label={label}
      value={current(name)}
      placeholder={placeholder}
      onChange={(event) =>
        change(name, event.target.value)
      }
    />
  );

  // =====================================================
  // NHAP SO THONG THUONG
  // =====================================================

  const numberInput = (
    name,
    label,
    placeholder,
    step = "1"
  ) => (
    <input
      className="vt-filter-input"
      type="number"
      min="0"
      step={step}
      aria-label={label}
      value={current(name)}
      placeholder={placeholder}
      onChange={(event) =>
        change(name, event.target.value)
      }
    />
  );

  // =====================================================
  // SELECT
  // =====================================================

  const selectInput = (
    name,
    label,
    options,
    placeholder = "Tất cả"
  ) => (
    <div className="filter-select-wrap">
      <select
        aria-label={label}
        value={current(name)}
        onChange={(event) =>
          change(name, event.target.value)
        }
      >
        <option value="">
          {placeholder}
        </option>

        {options.map(([value, text]) => (
          <option
            key={value}
            value={value}
          >
            {text}
          </option>
        ))}
      </select>
    </div>
  );

  // =====================================================
  // RANGE CHO DIEN TICH / TIEN COC
  // =====================================================

  const rangeInput = (
    minKey,
    maxKey,
    minLabel,
    maxLabel,
    step = "1"
  ) => (
    <div className="two-fields">
      <div className="range-input">
        {numberInput(
          minKey,
          minLabel,
          "Từ",
          step
        )}
      </div>

      <span className="field-separator">
        —
      </span>

      <div className="range-input">
        {numberInput(
          maxKey,
          maxLabel,
          "Đến",
          step
        )}
      </div>
    </div>
  );

  // =====================================================
  // RANGE GIA RUT GON
  // =====================================================

  const priceRange = (
    <div className="vt-price-section">

      {/* DON VI GIA */}
      <div className="vt-price-unit-row">
        <span>Đơn vị nhập giá</span>

        <div
          className="vt-price-unit-selector"
          role="group"
          aria-label="Đơn vị giá"
        >
          <button
            type="button"
            aria-pressed={
              priceUnit === "MILLION"
            }
            className={
              priceUnit === "MILLION"
                ? "active"
                : ""
            }
            onClick={() =>
              setPriceUnit("MILLION")
            }
          >
            Triệu
          </button>

          <button
            type="button"
            aria-pressed={
              priceUnit === "BILLION"
            }
            className={
              priceUnit === "BILLION"
                ? "active"
                : ""
            }
            onClick={() =>
              setPriceUnit("BILLION")
            }
          >
            Tỷ
          </button>
        </div>
      </div>

      {/* GIA TU - GIA DEN */}
      <div className="two-fields vt-price-range">
        <div className="range-input">
          <PriceAmountInput
            name="minPrice"
            label="Giá từ"
            placeholder="Giá từ"
            value={current("minPrice")}
            unit={priceUnit}
            onChange={change}
          />
        </div>

        <span className="field-separator">
          —
        </span>

        <div className="range-input">
          <PriceAmountInput
            name="maxPrice"
            label="Giá đến"
            placeholder="Giá đến"
            value={current("maxPrice")}
            unit={priceUnit}
            onChange={change}
          />
        </div>
      </div>

      {/* HUONG DAN */}
      <div className="vt-price-explanation">
        <strong>
          Nhập nhanh:
        </strong>

        {" "}15 = 15{" "}
        {PRICE_UNITS[priceUnit].label.toLowerCase()}

        {" · "}1.5 = 1,5{" "}
        {PRICE_UNITS[priceUnit].label.toLowerCase()}
      </div>

      {/* XEM GIA THUC TE */}
      {(current("minPrice") !== "" ||
        current("maxPrice") !== "") && (
        <div className="vt-price-preview">
          <span>
            Giá quy đổi:
          </span>

          <strong>
            {current("minPrice") !== ""
              ? formatVnd(
                  current("minPrice")
                )
              : "Không giới hạn"}

            {" — "}

            {current("maxPrice") !== ""
              ? formatVnd(
                  current("maxPrice")
                )
              : "Không giới hạn"}
          </strong>
        </div>
      )}
    </div>
  );

  // =====================================================
  // TIM KIEM
  // =====================================================

  const submit = (event) => {
    event.preventDefault();

    const ranges = [
      [
        "minPrice",
        "maxPrice",
        "khoảng giá",
      ],
      [
        "minArea",
        "maxArea",
        "diện tích",
      ],

      ...(selectedTransaction === "RENT"
        ? [
            [
              "minDepositMonths",
              "maxDepositMonths",
              "tiền cọc",
            ],
          ]
        : []),
    ];

    for (const [
      minKey,
      maxKey,
      label,
    ] of ranges) {
      const minValue = current(minKey);
      const maxValue = current(maxKey);

      if (
        minValue !== "" &&
        maxValue !== "" &&
        Number(minValue) >
          Number(maxValue)
      ) {
        setError(
          `Giá trị "Từ" phải nhỏ hơn hoặc bằng "Đến" ở mục ${label}.`
        );

        return;
      }
    }

    setError("");
    onSearch();
  };

  // =====================================================
  // RESET
  // =====================================================

  const handleReset = () => {
    setError("");
    setPriceUnit("MILLION");
    onReset();
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <>
      <style>
        {PROPERTY_FILTER_STYLES}
      </style>

      <form
        className="filter-card vt-property-filter"
        onSubmit={submit}
      >
        {/* HEADER */}
        <div className="filter-card-header">
          <div className="filter-card-title">
            <div className="filter-title-icon">
              <SlidersHorizontal size={18} />
            </div>

            <div>
              <span>
                BỘ LỌC CHI TIẾT
              </span>

              <h3>
                Tìm đúng bất động sản
              </h3>
            </div>
          </div>

          <button
            type="button"
            className="reset-button"
            onClick={handleReset}
          >
            <RotateCcw size={14} />
            <span>Đặt lại</span>
          </button>
        </div>

        <div className="filter-divider" />

        {/* TU KHOA */}
        <FilterItem label="Từ khóa">
          <div className="vt-filter-keyword-field">
            <Search size={17} />

            <input
              type="text"
              aria-label="Từ khóa tìm kiếm"
              placeholder="Tên, mã BĐS, dự án..."
              value={current("keyword")}
              onChange={(event) =>
                change(
                  "keyword",
                  event.target.value
                )
              }
            />
          </div>
        </FilterItem>

        {/* NHU CAU */}
        <FilterItem label="Nhu cầu">
          <div className="transaction-selector">
            {[
              ["", "Tất cả"],
              ["SALE", "Bán"],
              ["RENT", "Thuê"],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value || "ALL"}
                className={
                  selectedTransaction === value
                    ? "active"
                    : ""
                }
                aria-pressed={
                  selectedTransaction === value
                }
                onClick={() =>
                  changeTransaction(value)
                }
              >
                {label}
              </button>
            ))}
          </div>

          <p className="vt-filter-context">
            {selectedTransaction === "RENT"
              ? "Tìm bất động sản cho thuê theo giá và điều kiện thuê."
              : selectedTransaction === "SALE"
                ? "Tìm bất động sản đang bán theo giá và điều kiện mua."
                : "Tìm tất cả bất động sản đang được đăng công khai."}
          </p>
        </FilterItem>

        {/* THONG TIN CO BAN */}
        <FilterGroup
          title="Thông tin cơ bản"
          subtitle="Dự án, loại BĐS, địa chỉ và giá"
        >
          <FilterItem label="Dự án">
            {selectInput(
              "projectId",
              "Dự án",
              projects
                .filter(
                  (item) =>
                    item?.id != null
                )
                .map((item) => [
                  String(item.id),
                  item.name,
                ]),
              "Tất cả dự án"
            )}
          </FilterItem>

          <FilterItem label="Loại bất động sản">
            {selectInput(
              "propertyTypeId",
              "Loại bất động sản",
              propertyTypes
                .filter(
                  (item) =>
                    item?.id != null
                )
                .map((item) => [
                  String(item.id),
                  item.name,
                ]),
              "Tất cả loại BĐS"
            )}
          </FilterItem>

          <FilterItem label="Địa chỉ / khu vực">
            {textInput(
              "addressKeyword",
              "Địa chỉ",
              "Tên đường, phường, khu vực..."
            )}
          </FilterItem>

          {/* GIA BAN / GIA THUE */}
          <FilterItem
            label={
              selectedTransaction === "RENT"
                ? "Giá thuê"
                : selectedTransaction === "SALE"
                  ? "Giá bán"
                  : "Khoảng giá"
            }
          >
            {priceRange}
          </FilterItem>

          <FilterItem label="Có thương lượng">
            {selectInput(
              "priceNegotiable",
              "Thương lượng giá",
              [
                ["true", "Có"],
                ["false", "Không"],
              ],
              "Không yêu cầu"
            )}
          </FilterItem>

          <FilterItem label="Diện tích (m²)">
            {rangeInput(
              "minArea",
              "maxArea",
              "Diện tích từ",
              "Diện tích đến",
              "0.01"
            )}
          </FilterItem>
        </FilterGroup>

        {/* DAC DIEM */}
        <FilterGroup
          title="Đặc điểm bất động sản"
          subtitle="Phòng, tầng, hướng, nội thất, pháp lý"
        >
          <div className="filter-grid-two">
            <FilterItem label="Phòng ngủ">
              {selectInput(
                "bedrooms",
                "Số phòng ngủ",
                [
                  ["0", "0"],
                  ["1", "1"],
                  ["2", "2"],
                  ["3", "3"],
                  ["4", "4"],
                  ["5", "5"],
                ]
              )}
            </FilterItem>

            <FilterItem label="Phòng tắm / WC">
              {selectInput(
                "bathrooms",
                "Số phòng tắm",
                [
                  ["0", "0"],
                  ["1", "1"],
                  ["2", "2"],
                  ["3", "3"],
                  ["4", "4"],
                  ["5", "5"],
                ]
              )}
            </FilterItem>
          </div>

          <FilterItem label="Tầng">
            {numberInput(
              "floor",
              "Số tầng",
              "Nhập số tầng"
            )}
          </FilterItem>

          <div className="filter-grid-two">
            <FilterItem label="Hướng BĐS">
              {selectInput(
                "direction",
                "Hướng BĐS",
                DIRECTIONS,
                "Tất cả hướng"
              )}
            </FilterItem>

            <FilterItem label="Hướng ban công">
              {selectInput(
                "balconyDirection",
                "Hướng ban công",
                DIRECTIONS,
                "Tất cả hướng"
              )}
            </FilterItem>
          </div>

          <div className="filter-grid-two">
            <FilterItem label="Nội thất">
              {selectInput(
                "furnitureStatus",
                "Nội thất",
                FURNITURE
              )}
            </FilterItem>

            <FilterItem label="Pháp lý">
              {selectInput(
                "legalStatus",
                "Pháp lý",
                LEGAL
              )}
            </FilterItem>
          </div>

          <FilterItem label="Danh mục nội thất">
            {textInput(
              "interiorKeyword",
              "Danh mục nội thất",
              "Sofa, tủ, giường..."
            )}
          </FilterItem>

          <FilterItem label="Trạng thái BĐS">
            {selectInput(
              "status",
              "Trạng thái",
              [
                ["AVAILABLE", "Đang có sẵn"],
                ["RESERVED", "Đã giữ chỗ"],
              ]
            )}
          </FilterItem>
        </FilterGroup>

        {/* DIEU KIEN THUE */}
        {selectedTransaction === "RENT" && (
          <FilterGroup
            key="rent"
            title="Điều kiện thuê"
            subtitle="Tiền cọc, thanh toán và chi phí"
          >
            <FilterItem label="Tiền cọc (tháng)">
              {rangeInput(
                "minDepositMonths",
                "maxDepositMonths",
                "Cọc từ",
                "Cọc đến"
              )}
            </FilterItem>

            <FilterItem label="Chu kỳ thanh toán">
              {selectInput(
                "paymentCycleMonths",
                "Chu kỳ thanh toán",
                [
                  ["1", "1 tháng/lần"],
                  ["2", "2 tháng/lần"],
                  ["3", "3 tháng/lần"],
                  ["6", "6 tháng/lần"],
                  ["12", "12 tháng/lần"],
                ]
              )}
            </FilterItem>

            <FilterItem label="Chi phí hàng tháng / phát sinh">
              {textInput(
                "monthlyCostsKeyword",
                "Chi phí phát sinh",
                "Điện, nước, phí quản lý..."
              )}
            </FilterItem>
          </FilterGroup>
        )}

        {/* DIEU KIEN BAN */}
        {selectedTransaction === "SALE" && (
          <FilterGroup
            key="sale"
            title="Hình thức mua bán"
            subtitle="Sang nhượng, tình trạng và chi phí"
          >
            <FilterItem label="Pháp lý sang nhượng">
              {selectInput(
                "saleTransferType",
                "Hình thức sang nhượng",
                [
                  [
                    "BOOK_TRANSFER",
                    "Sang sổ",
                  ],
                  [
                    "SALE_CONTRACT_TRANSFER",
                    "Sang hợp đồng mua bán",
                  ],
                ]
              )}
            </FilterItem>

            <FilterItem label="Tình trạng sử dụng">
              {selectInput(
                "occupancyStatus",
                "Tình trạng sử dụng",
                [
                  ["VACANT", "Đang để trống"],
                  ["OCCUPIED", "Đang ở"],
                  ["BUSINESS", "Đang kinh doanh"],
                  [
                    "LONG_TERM_CONTRACT",
                    "Có hợp đồng dài hạn",
                  ],
                ]
              )}
            </FilterItem>

            <FilterItem label="Phí sang nhượng">
              {textInput(
                "transferFeeKeyword",
                "Phí sang nhượng",
                "Thuế, lệ phí trước bạ..."
              )}
            </FilterItem>
          </FilterGroup>
        )}

        {/* TIEN ICH */}
        <FilterGroup
          title="Tiện ích và không gian"
          subtitle="Tầm nhìn, mô tả và tiện ích"
          initialOpen={false}
        >
          <FilterItem label="Tầm nhìn / View">
            {textInput(
              "propertyViewKeyword",
              "Tầm nhìn",
              "Biển, núi, công viên..."
            )}
          </FilterItem>

          <FilterItem label="Mô tả chi tiết">
            {textInput(
              "descriptionKeyword",
              "Mô tả chi tiết",
              "Từ khóa trong mô tả..."
            )}
          </FilterItem>

          <FilterItem label="Tiện ích nổi bật">
            {selectInput(
              "amenityId",
              "Tiện ích",
              amenities
                .filter(
                  (item) =>
                    item?.id != null
                )
                .map((item) => [
                  String(item.id),
                  item.name,
                ]),
              amenities.length > 0
                ? "Tất cả tiện ích"
                : "Chưa có dữ liệu tiện ích"
            )}
          </FilterItem>

          <FilterItem label="Tiện ích trong tòa nhà">
            {textInput(
              "buildingAmenitiesKeyword",
              "Tiện ích tòa nhà",
              "Hồ bơi, gym, lễ tân..."
            )}
          </FilterItem>

          <FilterItem label="Tiện ích ngoại khu">
            {textInput(
              "externalAmenitiesKeyword",
              "Tiện ích ngoại khu",
              "Trường học, công viên..."
            )}
          </FilterItem>

          <div className="filter-grid-two">
            <FilterItem label="Nổi bật">
              {selectInput(
                "featured",
                "BĐS nổi bật",
                [
                  ["true", "Có"],
                  ["false", "Không"],
                ]
              )}
            </FilterItem>

            <FilterItem label="Đã xác minh">
              {selectInput(
                "verified",
                "Đã xác minh",
                [
                  ["true", "Có"],
                  ["false", "Không"],
                ]
              )}
            </FilterItem>
          </div>
        </FilterGroup>

        {/* SEARCH */}
        <div className="filter-action-area">
          {error && (
            <p
              className="vt-filter-error"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            className="filter-search-button"
            type="submit"
          >
            <span className="filter-search-icon">
              <Search size={17} />
            </span>

            <span>
              Tìm bất động sản
            </span>
          </button>
        </div>
      </form>
    </>
  );
}

// =====================================================
// CSS
// =====================================================

const PROPERTY_FILTER_STYLES = `

.vt-property-filter {
  --filter-red: #d71920;
  --filter-red-dark: #ae0f15;
  --filter-red-soft: #fff1f2;
  --filter-border: #e7e7e7;

  width: 100%;
  margin: 0;
  padding: 0 15px 17px;

  box-sizing: border-box;
  border: 0;

  background: #fff;
  color: #2b2b2b;
  font-family: inherit;
}

.vt-property-filter * {
  box-sizing: border-box;
}

/* HEADER */

.vt-property-filter .filter-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 18px 0 14px;
}

.vt-property-filter .filter-card-title {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.vt-property-filter .filter-title-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;

  width: 43px;
  height: 43px;

  border: 1px solid #efc9cb;
  border-radius: 11px;

  background: var(--filter-red-soft);
  color: var(--filter-red);
}

.vt-property-filter
.filter-card-title > div:last-child {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.vt-property-filter .filter-card-title span {
  color: var(--filter-red);
  font-size: 9px;
  font-weight: 850;
  letter-spacing: .1em;
}

.vt-property-filter .filter-card-title h3 {
  margin: 4px 0 0;

  color: #313131;
  font-size: 13px;
  font-weight: 850;
  line-height: 1.3;
}

.vt-property-filter .reset-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  gap: 6px;
  min-height: 39px;
  padding: 0 10px;

  border: 1px solid #efc5c7;
  border-radius: 9px;

  background: #fff;
  color: var(--filter-red);

  font: inherit;
  font-size: 11px;
  font-weight: 750;

  cursor: pointer;
  transition: .18s ease;
}

.vt-property-filter .reset-button:hover {
  background: var(--filter-red);
  border-color: var(--filter-red);
  color: #fff;
}

.vt-property-filter .filter-divider {
  width: 100%;
  height: 1px;
  margin-bottom: 17px;

  background: linear-gradient(
    90deg,
    var(--filter-red),
    #e8c4c6 30%,
    #ededed 75%,
    transparent
  );
}

/* FILTER ITEM */

.vt-property-filter .filter-item {
  min-width: 0;
  margin-bottom: 14px;
}

.vt-property-filter .filter-item-label {
  display: flex;
  align-items: center;
  gap: 7px;

  margin-bottom: 7px;

  color: #565656;
  font-size: 11px;
  font-weight: 800;
}

.vt-property-filter .filter-item-label > span {
  width: 5px;
  height: 5px;
  flex-shrink: 0;

  border-radius: 50%;
  background: var(--filter-red);
}

.vt-property-filter .vt-filter-hint {
  display: block;
  margin-top: 5px;

  color: #888;
  font-size: 10px;
  line-height: 1.5;
}

/* KEYWORD */

.vt-property-filter .vt-filter-keyword-field {
  position: relative;
  display: flex;
  align-items: center;

  width: 100%;
  height: 44px;

  border: 1px solid #e5e5e5;
  border-radius: 10px;

  background: #fffafa;

  transition:
    border-color .18s ease,
    box-shadow .18s ease;
}

.vt-property-filter
.vt-filter-keyword-field > svg {
  position: absolute;
  left: 13px;
  z-index: 1;

  pointer-events: none;

  color: var(--filter-red);
  stroke: var(--filter-red);
}

.vt-property-filter
.vt-filter-keyword-field > input {
  width: 100%;
  height: 100%;

  margin: 0;
  padding: 0 12px 0 40px;

  border: 0 !important;
  outline: none !important;
  border-radius: 10px;

  background: transparent !important;
  box-shadow: none !important;

  color: #3f3f3f;

  font: inherit;
  font-size: 12px;
  font-weight: 650;
}

.vt-property-filter
.vt-filter-keyword-field:focus-within {
  border-color: var(--filter-red);
  box-shadow:
    0 0 0 3px rgba(215,25,32,.08);
}

/* GENERAL INPUT */

.vt-property-filter .vt-filter-input,
.vt-property-filter
.filter-select-wrap select {
  width: 100%;
  min-width: 0;
  height: 42px;

  padding: 0 11px;

  border: 1px solid #e5e5e5;
  border-radius: 9px;

  background: #fff;
  color: #414141;

  font: inherit;
  font-size: 12px;
  font-weight: 600;

  outline: none;

  transition:
    border-color .18s ease,
    box-shadow .18s ease;
}

.vt-property-filter .vt-filter-input:focus,
.vt-property-filter
.filter-select-wrap select:focus {
  border-color: var(--filter-red);

  box-shadow:
    0 0 0 3px rgba(215,25,32,.07);
}

.vt-property-filter input::placeholder {
  color: #a1a1a1;
  font-weight: 500;
}

/* SELECT */

.vt-property-filter .filter-select-wrap {
  position: relative;
  min-width: 0;
}

.vt-property-filter
.filter-select-wrap select {
  appearance: none;
  -webkit-appearance: none;

  padding-right: 31px;
  cursor: pointer;
}

.vt-property-filter
.filter-select-wrap::after {
  content: "";

  position: absolute;
  right: 13px;
  top: 50%;

  width: 6px;
  height: 6px;

  border-right: 1.5px solid #777;
  border-bottom: 1.5px solid #777;

  transform:
    translateY(-70%) rotate(45deg);

  pointer-events: none;
}

/* TRANSACTION */

.vt-property-filter .transaction-selector {
  display: grid;
  grid-template-columns:
    repeat(3,minmax(0,1fr));

  gap: 5px;
  padding: 4px;

  border: 1px solid #ededed;
  border-radius: 11px;

  background: #f8f8f8;
}

.vt-property-filter
.transaction-selector button {
  min-width: 0;
  min-height: 41px;

  border: 1px solid transparent;
  border-radius: 9px;

  background: transparent;
  color: #7b7b7b;

  font: inherit;
  font-size: 12px;
  font-weight: 750;

  cursor: pointer;
}

.vt-property-filter
.transaction-selector
button:hover:not(.active) {
  background: #fff;
  color: var(--filter-red);
}

.vt-property-filter
.transaction-selector button.active {
  border-color: var(--filter-red);
  background: var(--filter-red);
  color: #fff;

  box-shadow:
    0 6px 15px rgba(215,25,32,.18);
}

.vt-property-filter .vt-filter-context {
  margin: 8px 0 0;
  padding: 9px 10px;

  border-radius: 8px;
  background: #fff6f7;

  color: #97515d;
  font-size: 11px;
  line-height: 1.55;
}

/* FILTER GROUP */

.vt-property-filter .vt-filter-group {
  margin-top: 3px;
  border-top: 1px solid var(--filter-border);
}

.vt-property-filter .vt-filter-group-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 8px;
  width: 100%;
  padding: 16px 0 14px;

  border: 0;
  background: transparent;

  color: #982034;
  text-align: left;

  cursor: pointer;
  font: inherit;
}

.vt-property-filter
.vt-filter-group-toggle strong {
  display: block;
  font-size: 12px;
  font-weight: 850;
}

.vt-property-filter
.vt-filter-group-toggle small {
  display: block;
  margin-top: 4px;

  color: #93888a;
  font-size: 10px;
  font-weight: 500;
}

.vt-property-filter
.vt-filter-group-toggle svg {
  color: #b46c75;
  flex-shrink: 0;

  transition: transform .2s ease;
}

.vt-property-filter
.vt-filter-group-toggle svg.opened {
  transform: rotate(180deg);
}

.vt-property-filter .vt-filter-group-content {
  padding-bottom: 4px;
}

/* PRICE INPUT */

.vt-property-filter .vt-price-section {
  display: flex;
  flex-direction: column;
  gap: 9px;

  padding: 11px;
  border: 1px solid #f1dfe1;
  border-radius: 11px;

  background: #fffafa;
}

.vt-property-filter .vt-price-unit-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.vt-property-filter
.vt-price-unit-row > span {
  color: #6f5b60;
  font-size: 10px;
  font-weight: 700;
}

.vt-property-filter .vt-price-unit-selector {
  display: flex;
  gap: 3px;

  padding: 3px;
  border: 1px solid #f0dddf;
  border-radius: 8px;

  background: #f7eff0;
}

.vt-property-filter
.vt-price-unit-selector button {
  min-width: 49px;
  min-height: 29px;

  padding: 0 9px;

  border: 0;
  border-radius: 6px;

  background: transparent;
  color: #875f65;

  font: inherit;
  font-size: 10px;
  font-weight: 800;

  cursor: pointer;
}

.vt-property-filter
.vt-price-unit-selector button.active {
  background: var(--filter-red);
  color: white;
  box-shadow:
    0 2px 7px rgba(215,25,32,.15);
}

.vt-property-filter
.vt-price-range .vt-price-input {
  background: #fff;
  font-size: 13px;
  font-weight: 750;
}

.vt-property-filter .vt-price-explanation {
  padding: 8px 9px;
  border-radius: 7px;

  background: #fff0f2;
  color: #9e4b56;

  font-size: 10px;
  line-height: 1.55;
}

.vt-property-filter
.vt-price-explanation strong {
  color: #a92334;
}

.vt-property-filter .vt-price-preview {
  display: flex;
  flex-direction: column;
  gap: 3px;

  padding: 9px 10px;

  border: 1px solid #f0d3d6;
  border-radius: 8px;

  background: #fff;
}

.vt-property-filter
.vt-price-preview span {
  font-size: 10px;
  color: #8d777d;
}

.vt-property-filter
.vt-price-preview strong {
  color: var(--filter-red-dark);
  font-size: 11px;
  font-weight: 800;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

/* RANGE */

.vt-property-filter .two-fields {
  display: grid;

  grid-template-columns:
    minmax(0,1fr)
    15px
    minmax(0,1fr);

  gap: 5px;
  align-items: center;
}

.vt-property-filter .field-separator {
  text-align: center;
  color: #b0b0b0;
  font-size: 11px;
}

.vt-property-filter .range-input {
  min-width: 0;
}

/* TWO COLUMNS */

.vt-property-filter .filter-grid-two {
  display: grid;

  grid-template-columns:
    repeat(2,minmax(0,1fr));

  gap: 9px;
}

/* NUMBER */

.vt-property-filter input[type="number"] {
  appearance: textfield;
  -moz-appearance: textfield;
}

.vt-property-filter
input[type="number"]::-webkit-inner-spin-button,
.vt-property-filter
input[type="number"]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

/* SEARCH BUTTON */

.vt-property-filter .filter-action-area {
  position: sticky;
  z-index: 4;
  bottom: 0;

  margin: 5px -15px -17px;
  padding: 13px 15px 15px;

  border-top: 1px solid #eee;

  background: rgba(255,255,255,.98);
  backdrop-filter: blur(10px);
}

.vt-property-filter .filter-search-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  width: 100%;
  min-height: 45px;

  border: 0;
  border-radius: 10px;

  background: linear-gradient(
    135deg,
    #df1b22,
    #b20e15
  );

  color: #fff;

  font: inherit;
  font-size: 12px;
  font-weight: 850;

  cursor: pointer;

  box-shadow:
    0 8px 19px rgba(215,25,32,.20);

  transition: .18s ease;
}

.vt-property-filter
.filter-search-button:hover {
  transform: translateY(-1px);

  box-shadow:
    0 12px 24px rgba(215,25,32,.26);
}

.vt-property-filter .filter-search-icon {
  display: grid;
  place-items: center;

  width: 28px;
  height: 28px;

  border-radius: 7px;
  background: rgba(255,255,255,.14);
}

.vt-property-filter .vt-filter-error {
  margin: 0 0 10px;

  color: #b71935;
  font-size: 11px;
  line-height: 1.5;
}

/* RESPONSIVE */

@media (max-width: 920px) {
  .vt-property-filter .filter-action-area {
    position: relative;
  }
}

@media (max-width: 480px) {
  .vt-property-filter .filter-grid-two {
    grid-template-columns: 1fr;
  }

  .vt-property-filter .reset-button span {
    display: none;
  }

  .vt-property-filter .reset-button {
    width: 39px;
    padding: 0;
  }

  .vt-property-filter .vt-price-unit-row {
    flex-wrap: wrap;
  }
}

`;
