
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  CheckCircle2,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { propertyApi } from "../api/propertyApi";
import { projectApi } from "../api/projectApi";
import { propertyTypeApi } from "../api/propertyTypeApi";
import { resolveImageUrl } from "../utils/imageUrl";
import PropertyGrid from "../components/property/PropertyGrid";
import PropertySort from "../components/property/PropertySort";
import Pagination from "../components/property/Pagination";

const PAGE_SIZE = 12;

// DANH SÁCH CỐ ĐỊNH TRÊN GIAO DIỆN, KHÔNG SINH TỪ DATABASE.
const FIXED_TYPES = [
  { label: "Biệt thự", aliases: ["biet-thu", "villa"] },
  { label: "Nhà phố", aliases: ["nha-pho", "nha-mat-pho", "townhouse"] },
  { label: "Penthouse", aliases: ["penthouse"] },
  { label: "Shophouse", aliases: ["shophouse", "nha-pho-thuong-mai"] },
  {
    label: "Căn hộ",
    aliases: [
      "studio",
      "can-ho",
      "can-ho-chung-cu",
      "chung-cu",
      "apartment",
      "condo",
    ],
  },
  { label: "Đất nền", aliases: ["dat-nen", "land"] },
  {
    label: "Officetel",
    aliases: ["officetel", "office-tel", "can-ho-van-phong"],
  },
];

const LEGAL_OPTIONS = [
  ["PINK_BOOK", "Sổ hồng"],
  ["SALE_CONTRACT", "Hợp đồng mua bán"],
  ["WAITING_BOOK", "Đang chờ sổ"],
  ["OTHER", "Khác"],
];

const FILTER_KEYS = [
  "keyword",
  "transactionType",
  "projectId",
  "propertyTypeId",
  "bedrooms",
  "minPrice",
  "maxPrice",
  "legalStatus",
];

const EMPTY_FILTERS = Object.fromEntries(
  FILTER_KEYS.map((key) => [key, ""])
);

const projectCoverCache = new Map();

function normalizeType(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function extractItems(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data?.content)) return data.data.content;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

async function loadProjectCover(projectId) {
  const key = String(projectId);

  if (!projectCoverCache.has(key)) {
    projectCoverCache.set(
      key,
      projectApi.getImagesByType(projectId, "COVER")
        .then((response) => {
          const images = extractItems(response.data);
          const cover =
            images.find((item) => item.primary === true) ||
            images[0];

          return cover?.imageUrl
            ? resolveImageUrl(cover.imageUrl)
            : "";
        })
        .catch(() => "")
    );
  }

  return projectCoverCache.get(key);
}

function readFilters(params) {
  const result = { ...EMPTY_FILTERS };

  FILTER_KEYS.forEach((key) => {
    result[key] = params.get(key) || "";
  });

  if (result.transactionType !== "SALE") {
    result.legalStatus = "";
  }

  return result;
}

function buildParams(filters, previous, resetPage = true) {
  const params = new URLSearchParams();

  FILTER_KEYS.forEach((key) => {
    if (
      key === "legalStatus" &&
      filters.transactionType !== "SALE"
    ) {
      return;
    }

    const value = String(filters[key] ?? "").trim();

    if (value) {
      params.set(key, value);
    }
  });

  params.set(
    "sortBy",
    previous.get("sortBy") || "createdAt"
  );

  params.set(
    "sortDir",
    previous.get("sortDir") || "desc"
  );

  params.set(
    "page",
    resetPage ? "0" : previous.get("page") || "0"
  );

  params.set("size", String(PAGE_SIZE));

  return params;
}

function priceToShort(value, multiplier) {
  if (value === "" || value == null) return "";

  const number = Number(value);

  return Number.isFinite(number)
    ? String(Number((number / multiplier).toFixed(6)))
    : "";
}

function shortToPrice(value, multiplier) {
  const text = String(value ?? "")
    .trim()
    .replace(",", ".");

  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) {
    return "";
  }

  const number = Number(text);

  return Number.isFinite(number) && number >= 0
    ? String(Math.round(number * multiplier))
    : "";
}

export default function PropertyListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlKey = searchParams.toString();

  const applied = useMemo(
    () => readFilters(new URLSearchParams(urlKey)),
    [urlKey]
  );

  const [filters, setFilters] = useState(
    () => readFilters(searchParams)
  );

  const filtersRef = useRef(filters);
  const timerRef = useRef(null);

  const [projects, setProjects] = useState([]);
  const [databaseTypes, setDatabaseTypes] = useState([]);

  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  const [showSortBar, setShowSortBar] = useState(true);
  const scrollRef = useRef(0);

  // Chỉ đối chiếu ID từ database.
  // Bảy nhãn hiển thị luôn cố định.
  const fixedTypeOptions = useMemo(
    () =>
      FIXED_TYPES.map((option, index) => {
        const match = databaseTypes.find(
          (type) =>
            option.aliases.includes(normalizeType(type.slug)) ||
            option.aliases.includes(normalizeType(type.name))
        );

        // ID âm dành cho loại chưa tồn tại trong database.
        // Backend sẽ trả về 0 kết quả thay vì bỏ lọc.
        return {
          label: option.label,
          value: String(match?.id ?? -(index + 1)),
        };
      }),
    [databaseTypes]
  );

  const [priceUnit, setPriceUnit] = useState(
    () =>
      searchParams.get("transactionType") === "SALE"
        ? "BILLION"
        : "MILLION"
  );

  const unitRef = useRef(priceUnit);

  const multiplier =
    priceUnit === "BILLION"
      ? 1_000_000_000
      : 1_000_000;

  const [priceText, setPriceText] = useState(() => ({
    min: priceToShort(
      searchParams.get("minPrice"),
      multiplier
    ),
    max: priceToShort(
      searchParams.get("maxPrice"),
      multiplier
    ),
  }));

  const priceTextRef = useRef(priceText);

  // ĐỒNG BỘ URL VỚI BỘ LỌC
  useEffect(() => {
    filtersRef.current = applied;
    setFilters(applied);

    const unitMultiplier =
      unitRef.current === "BILLION"
        ? 1_000_000_000
        : 1_000_000;

    const next = {
      min: priceToShort(
        applied.minPrice,
        unitMultiplier
      ),
      max: priceToShort(
        applied.maxPrice,
        unitMultiplier
      ),
    };

    priceTextRef.current = next;
    setPriceText(next);
  }, [applied]);

  // TẢI DỰ ÁN VÀ ID LOẠI BẤT ĐỘNG SẢN
  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([
      projectApi.getAll(),
      propertyTypeApi.getAll(),
    ]).then(([projectResult, typeResult]) => {
      if (cancelled) return;

      if (projectResult.status === "fulfilled") {
        setProjects(
          extractItems(projectResult.value.data)
        );
      } else {
        console.error(
          "Không tải được dự án:",
          projectResult.reason
        );
      }

      if (typeResult.status === "fulfilled") {
        setDatabaseTypes(
          extractItems(typeResult.value.data)
        );
      } else {
        console.error(
          "Không tải được ID loại BĐS:",
          typeResult.reason
        );
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // ẨN / HIỆN THANH SẮP XẾP KHI CUỘN
  useEffect(() => {
    scrollRef.current = window.scrollY;
    let scheduled = false;

    const onScroll = () => {
      if (scheduled) return;

      scheduled = true;

      window.requestAnimationFrame(() => {
        const current = window.scrollY;
        const diff = current - scrollRef.current;

        if (current <= 80 || diff < -6) {
          setShowSortBar(true);
        } else if (diff > 6) {
          setShowSortBar(false);
        }

        scrollRef.current = current;
        scheduled = false;
      });
    };

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // TẠO QUERY GỌI BACKEND
  const query = useMemo(() => {
    const params = new URLSearchParams(urlKey);
    const active = readFilters(params);
    const result = {};

    FILTER_KEYS.forEach((key) => {
      if (
        key === "legalStatus" &&
        active.transactionType !== "SALE"
      ) {
        return;
      }

      if (active[key] !== "") {
        result[key] = active[key];
      }
    });

    result.page = Number(params.get("page") || 0);
    result.size = PAGE_SIZE;

    result.sortBy =
      params.get("sortBy") || "createdAt";

    result.sortDir =
      params.get("sortDir") || "desc";

    return result;
  }, [urlKey]);

  // TẢI DANH SÁCH BĐS
  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");

    propertyApi.search(query)
      .then((response) => {
        if (!cancelled) {
          setPageData(response.data);
        }
      })
      .catch((err) => {
        if (cancelled) return;

        setPageData(null);

        setError(
          err?.response?.data?.message ||
            "Không thể tải danh sách bất động sản."
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [query, retryKey]);

  useEffect(
    () => () => clearTimeout(timerRef.current),
    []
  );

  function commit(next) {
    setSearchParams((previous) =>
      buildParams(next, previous)
    );

    setShowSortBar(true);
  }

  function changeFilter(key, value) {
    clearTimeout(timerRef.current);

    const next = {
      ...filtersRef.current,
      [key]: value,
    };

    if (key === "transactionType") {
      next.legalStatus = "";
      next.minPrice = "";
      next.maxPrice = "";

      const unit =
        value === "SALE"
          ? "BILLION"
          : "MILLION";

      unitRef.current = unit;
      setPriceUnit(unit);

      priceTextRef.current = {
        min: "",
        max: "",
      };

      setPriceText(priceTextRef.current);
    }

    filtersRef.current = next;
    setFilters(next);

    if (key === "keyword") {
      timerRef.current = setTimeout(
        () => commit(next),
        350
      );
    } else {
      commit(next);
    }
  }

  // XỬ LÝ GIÁ
  function changePrice(key, value) {
    if (
      !/^(?:\d+(?:[.,]\d*)?|[.,]\d*)?$/.test(value)
    ) {
      return;
    }

    clearTimeout(timerRef.current);

    const field =
      key === "minPrice" ? "min" : "max";

    const text = {
      ...priceTextRef.current,
      [field]: value,
    };

    priceTextRef.current = text;
    setPriceText(text);

    const factor =
      unitRef.current === "BILLION"
        ? 1_000_000_000
        : 1_000_000;

    const next = {
      ...filtersRef.current,
      [key]: shortToPrice(value, factor),
    };

    filtersRef.current = next;
    setFilters(next);

    timerRef.current = setTimeout(
      () => commit(next),
      450
    );
  }

  function changePriceUnit(unit) {
    if (unit === unitRef.current) return;

    clearTimeout(timerRef.current);

    const factor =
      unit === "BILLION"
        ? 1_000_000_000
        : 1_000_000;

    const next = {
      ...filtersRef.current,
    };

    const text = {
      min: priceToShort(next.minPrice, factor),
      max: priceToShort(next.maxPrice, factor),
    };

    unitRef.current = unit;
    setPriceUnit(unit);

    priceTextRef.current = text;
    setPriceText(text);

    commit(next);
  }

  // ĐẶT LẠI BỘ LỌC
  function resetFilters() {
    clearTimeout(timerRef.current);

    const next = {
      ...EMPTY_FILTERS,
    };

    filtersRef.current = next;
    setFilters(next);

    unitRef.current = "MILLION";
    setPriceUnit("MILLION");

    priceTextRef.current = {
      min: "",
      max: "",
    };

    setPriceText(priceTextRef.current);

    setSearchParams(
      buildParams(next, new URLSearchParams())
    );

    setShowSortBar(true);
  }

  // SẮP XẾP
  function changeSort(value) {
    clearTimeout(timerRef.current);

    const [by, dir] = value.split(",");

    setSearchParams((previous) => {
      const next = buildParams(
        filtersRef.current,
        previous
      );

      next.set("sortBy", by || "createdAt");
      next.set("sortDir", dir || "desc");

      return next;
    });

    setShowSortBar(true);
  }

  // PHÂN TRANG
  function changePage(page) {
    clearTimeout(timerRef.current);

    setSearchParams((previous) => {
      const next = buildParams(
        filtersRef.current,
        previous,
        false
      );

      next.set("page", String(page));

      return next;
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  const properties = extractItems(pageData);

  const [projectCovers, setProjectCovers] =
    useState({});

  const projectIdsKey = [
    ...new Set(
      properties
        .map((item) => item.project?.id)
        .filter((id) => id != null)
    ),
  ]
    .map(String)
    .sort()
    .join(",");

  // ẢNH COVER DỰ ÁN
  useEffect(() => {
    let cancelled = false;

    if (!projectIdsKey) return undefined;

    Promise.all(
      projectIdsKey
        .split(",")
        .map(async (id) => [
          id,
          await loadProjectCover(id),
        ])
    ).then((entries) => {
      if (!cancelled) {
        setProjectCovers((prev) => ({
          ...prev,
          ...Object.fromEntries(entries),
        }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [projectIdsKey]);

  const projectCoverStyles = properties
    .map((item, index) => {
      const cover =
        projectCovers[String(item.project?.id)];

      if (!cover) return "";

      const selector =
        `.property-list-page .property-grid > ` +
        `a.property-card:nth-of-type(${index + 1}) ` +
        `.property-project-icon`;

      return `
        ${selector} {
          background-image: url(${JSON.stringify(cover)});
          background-size: cover;
          background-position: center;
          border: 1px solid #ecd9dc;
        }
        ${selector} > svg {
          opacity: 0;
        }
      `;
    })
    .join("\n");

  const count = FILTER_KEYS.filter(
    (key) => applied[key] !== ""
  ).length;

  const sortParams = new URLSearchParams(urlKey);

  const sortValue = `${
    sortParams.get("sortBy") || "createdAt"
  },${
    sortParams.get("sortDir") || "desc"
  }`;

  return (
    <>
      <style>{PAGE_STYLES}</style>
      <style>{projectCoverStyles}</style>

      <main className="property-list-page">
        <div className="property-list-container">
          <div className="property-list-layout">

            {/* BỘ LỌC BÊN TRÁI */}
            <aside
              className="property-list-filter-column"
              aria-label="Bộ lọc bất động sản"
            >
              <div className="pl-filter">
                <div className="pl-filter-head">
                  <div className="pl-filter-heading">
                    <span className="pl-filter-heading-icon">
                      <SlidersHorizontal size={19} />
                    </span>

                    <div>
                      <small>
                        BỘ LỌC BẤT ĐỘNG SẢN
                      </small>

                      <h2>
                        Tìm đúng bất động sản
                      </h2>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="pl-filter-reset"
                    onClick={resetFilters}
                  >
                    <RotateCcw size={15} />
                    Đặt lại
                  </button>
                </div>

                <div className="pl-filter-body">

                  {/* TỪ KHÓA */}
                  <label className="pl-filter-field">
                    <span>Từ khóa</span>

                    <div className="pl-filter-search-input">
                      <Search size={17} />

                      <input
                        type="text"
                        value={filters.keyword}
                        onChange={(e) =>
                          changeFilter(
                            "keyword",
                            e.target.value
                          )
                        }
                        placeholder="Tên bất động sản, dự án..."
                      />
                    </div>
                  </label>

                  {/* NHU CẦU */}
                  <div className="pl-filter-field">
                    <span>Nhu cầu</span>

                    <div
                      className="pl-demand"
                      role="group"
                      aria-label="Nhu cầu"
                    >
                      {[
                        ["", "Tất cả"],
                        ["SALE", "Bán"],
                        ["RENT", "Thuê"],
                      ].map(([value, label]) => (
                        <button
                          key={label}
                          type="button"
                          className={
                            filters.transactionType === value
                              ? "active"
                              : ""
                          }
                          aria-pressed={
                            filters.transactionType === value
                          }
                          onClick={() =>
                            changeFilter(
                              "transactionType",
                              value
                            )
                          }
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <small className="pl-demand-hint">
                      {filters.transactionType === "SALE"
                        ? "Đang xem bất động sản bán"
                        : filters.transactionType === "RENT"
                          ? "Đang xem bất động sản cho thuê"
                          : "Đang xem tất cả bất động sản"}
                    </small>
                  </div>

                  <div className="pl-filter-separator">
                    <Building2 size={15} />
                    Thông tin cơ bản
                  </div>

                  {/* DỰ ÁN */}
                  <label className="pl-filter-field">
                    <span>Dự án</span>

                    <select
                      value={filters.projectId}
                      onChange={(e) =>
                        changeFilter(
                          "projectId",
                          e.target.value
                        )
                      }
                    >
                      <option value="">
                        Tất cả dự án
                      </option>

                      {projects.map((project) => (
                        <option
                          key={project.id}
                          value={project.id}
                        >
                          {project.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  {/* 7 LOẠI BĐS CỐ ĐỊNH */}
                  <label className="pl-filter-field">
                    <span>Loại bất động sản</span>

                    <select
                      value={filters.propertyTypeId}
                      onChange={(e) =>
                        changeFilter(
                          "propertyTypeId",
                          e.target.value
                        )
                      }
                    >
                      <option value="">
                        Tất cả loại BĐS
                      </option>

                      {fixedTypeOptions.map((type) => (
                        <option
                          key={type.label}
                          value={type.value}
                        >
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  {/* PHÒNG NGỦ */}
                  <label className="pl-filter-field">
                    <span>Phòng ngủ</span>

                    <select
                      value={filters.bedrooms}
                      onChange={(e) =>
                        changeFilter(
                          "bedrooms",
                          e.target.value
                        )
                      }
                    >
                      <option value="">
                        Tất cả số phòng ngủ
                      </option>

                      {[0, 1, 2, 3, 4, 5, 6].map(
                        (number) => (
                          <option
                            key={number}
                            value={String(number)}
                          >
                            {number} phòng ngủ
                          </option>
                        )
                      )}
                    </select>
                  </label>

                  {/* KHOẢNG GIÁ */}
                  <div className="pl-filter-field">
                    <span>Khoảng giá</span>

                    <div className="pl-price-unit">
                      <small>
                        Đơn vị nhập giá
                      </small>

                      <div
                        role="group"
                        aria-label="Đơn vị giá"
                      >
                        {[
                          ["MILLION", "Triệu"],
                          ["BILLION", "Tỷ"],
                        ].map(([unit, label]) => (
                          <button
                            type="button"
                            key={unit}
                            className={
                              priceUnit === unit
                                ? "active"
                                : ""
                            }
                            onClick={() =>
                              changePriceUnit(unit)
                            }
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pl-price-inputs">
                      <input
                        type="text"
                        inputMode="decimal"
                        aria-label="Giá từ"
                        placeholder="Giá từ"
                        value={priceText.min}
                        onChange={(e) =>
                          changePrice(
                            "minPrice",
                            e.target.value
                          )
                        }
                      />

                      <span>—</span>

                      <input
                        type="text"
                        inputMode="decimal"
                        aria-label="Giá đến"
                        placeholder="Giá đến"
                        value={priceText.max}
                        onChange={(e) =>
                          changePrice(
                            "maxPrice",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <small className="pl-price-hint">
                      Ví dụ: 1,5 = 1,5{" "}
                      {priceUnit === "BILLION"
                        ? "tỷ"
                        : "triệu"}
                    </small>
                  </div>

                  {/* PHÁP LÝ - CHỈ HIỆN KHI BÁN */}
                  {filters.transactionType === "SALE" && (
                    <label className="pl-filter-field">
                      <span>Pháp lý</span>

                      <select
                        value={filters.legalStatus}
                        onChange={(e) =>
                          changeFilter(
                            "legalStatus",
                            e.target.value
                          )
                        }
                      >
                        <option value="">
                          Tất cả pháp lý
                        </option>

                        {LEGAL_OPTIONS.map(
                          ([value, label]) => (
                            <option
                              key={value}
                              value={value}
                            >
                              {label}
                            </option>
                          )
                        )}
                      </select>
                    </label>
                  )}
                </div>

                <div className="pl-filter-foot">
                  <CheckCircle2 size={15} />
                  Bộ lọc tự động áp dụng, không cần bấm tìm
                </div>
              </div>
            </aside>

            {/* DANH SÁCH KẾT QUẢ */}
            <section
              className="property-list-results"
              aria-label="Danh sách bất động sản"
            >
              <div
                className={`property-list-toolbar-fixed ${
                  showSortBar
                    ? "is-visible"
                    : "is-hidden"
                }`}
              >
                <div className="property-list-toolbar">
                  <div className="property-list-result-info">
                    <div className="property-list-result-icon">
                      <Building2 size={19} />
                    </div>

                    <div>
                      <span>BẤT ĐỘNG SẢN</span>

                      <strong>
                        {loading
                          ? "Đang tải..."
                          : `${
                              pageData?.totalElements ??
                              properties.length
                            } bất động sản`}
                      </strong>
                    </div>
                  </div>

                  <div className="property-list-toolbar-right">
                    {!loading && count > 0 && (
                      <div className="property-list-filter-active">
                        <CheckCircle2 size={14} />
                        {count} bộ lọc
                      </div>
                    )}

                    <div className="property-list-sort">
                      <PropertySort
                        sortValue={sortValue}
                        onChange={changeSort}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="property-list-results-body">
                {error && (
                  <div
                    className="property-list-error"
                    role="alert"
                  >
                    <strong>
                      Không thể tải dữ liệu
                    </strong>

                    <span>{error}</span>

                    <button
                      type="button"
                      onClick={() =>
                        setRetryKey((n) => n + 1)
                      }
                    >
                      Thử lại
                    </button>
                  </div>
                )}

                {loading ? (
                  <div className="property-grid property-loading-grid">
                    {Array.from(
                      { length: 8 },
                      (_, index) => (
                        <div
                          className="property-loading-card"
                          key={index}
                        >
                          <div className="loading-image" />

                          <div className="loading-body">
                            <i />
                            <i />
                            <i />
                            <i />
                          </div>
                        </div>
                      )
                    )}
                  </div>
                ) : error ? null : (
                  <>
                    {properties.length > 0 ? (
                      <PropertyGrid
                        properties={properties}
                      />
                    ) : (
                      <div className="property-list-empty">
                        <Building2 size={36} />

                        <h2>
                          Không có bất động sản phù hợp
                        </h2>

                        <p>
                          Hãy thay đổi điều kiện hoặc
                          đặt lại bộ lọc để xem thêm
                          bất động sản.
                        </p>

                        <button
                          type="button"
                          onClick={resetFilters}
                        >
                          Đặt lại bộ lọc
                        </button>
                      </div>
                    )}

                    <Pagination
                      page={
                        pageData?.number ??
                        pageData?.page ??
                        Number(
                          sortParams.get("page") || 0
                        )
                      }
                      totalPages={
                        pageData?.totalPages ?? 0
                      }
                      first={pageData?.first}
                      last={pageData?.last}
                      onPageChange={changePage}
                    />
                  </>
                )}
              </div>
            </section>

          </div>
        </div>
      </main>
    </>
  );
}

const PAGE_STYLES = `
.property-list-page {
  --pl-red: #d71920;
  --pl-soft: #fff3f4;
  --pl-line: #e9e9e9;
  min-height: 100vh;
  background: #fafafa;
  color: #292929;
}

.property-list-page *,
.property-list-page *::before,
.property-list-page *::after {
  box-sizing: border-box;
}

.property-list-container {
  width: min(1660px, calc(100% - 44px));
  margin: auto;
  padding: 24px 0 65px;
}

.property-list-layout {
  display: grid;
  grid-template-columns: 292px minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.property-list-filter-column,
.property-list-results {
  min-width: 0;
}

.property-list-filter-column {
  position: sticky;
  top: 96px;
  max-height: calc(100dvh - 112px);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
}

.pl-filter {
  background: #fff;
  border: 1px solid var(--pl-line);
  border-radius: 17px;
  box-shadow: 0 8px 28px rgba(25,25,25,.06);
  overflow: hidden;
}

.pl-filter-head {
  padding: 18px 15px 15px;
  border-bottom: 1px solid #ededed;
}

.pl-filter-heading {
  display: flex;
  align-items: center;
  gap: 9px;
}

.pl-filter-heading-icon {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 10px;
  background: var(--pl-soft);
  color: var(--pl-red);
}

.pl-filter-heading small {
  font-size: 9px;
  letter-spacing: .07em;
  color: var(--pl-red);
  font-weight: 850;
}

.pl-filter-heading h2 {
  margin: 3px 0 0;
  color: #2e3035;
  font-size: 15px;
  line-height: 1.35;
  font-weight: 850;
}

.pl-filter-reset {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 12px;
  padding: 7px 10px;
  border: 1px solid #f0cdd0;
  border-radius: 8px;
  background: #fff8f8;
  color: #b01822;
  font-size: 11px;
  font-weight: 750;
  cursor: pointer;
}

.pl-filter-reset:hover {
  background: #ffecee;
}

.pl-filter-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 17px 15px 19px;
}

.pl-filter-field {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 7px;
}

.pl-filter-field > span {
  font-size: 12px;
  color: #4c505b;
  font-weight: 800;
}

.pl-filter-field select,
.pl-filter-field input {
  width: 100%;
  height: 39px;
  min-width: 0;
  outline: none;
  border: 1px solid #e0e2e8;
  border-radius: 9px;
  background: #fff;
  color: #333d49;
  padding: 0 10px;
  font-family: inherit;
  font-size: 12px;
}

.pl-filter-field select:focus,
.pl-filter-field input:focus {
  border-color: var(--pl-red);
  box-shadow: 0 0 0 3px rgba(215,25,32,.08);
}

.pl-filter-search-input {
  display: flex;
  align-items: center;
  position: relative;
}

.pl-filter-search-input svg {
  position: absolute;
  left: 11px;
  color: #cb343b;
  pointer-events: none;
}

.pl-filter-search-input input {
  padding-left: 35px;
}

.pl-demand {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
  border: 1px solid #efeff0;
  border-radius: 10px;
  background: #f6f7f8;
}

.pl-demand button {
  height: 34px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #646970;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}

.pl-demand button.active {
  background: var(--pl-red);
  color: #fff;
  box-shadow: 0 3px 11px rgba(215,25,32,.14);
}

.pl-demand-hint,
.pl-price-hint {
  color: #92929c;
  font-size: 10px;
  line-height: 1.5;
}

.pl-filter-separator {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 4px 0 0;
  padding: 11px 0 0;
  border-top: 1px solid #ededf0;
  color: #a9232c;
  font-size: 12px;
  font-weight: 850;
}

.pl-price-unit {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 9px;
}

.pl-price-unit small {
  color: #777;
  font-size: 11px;
}

.pl-price-unit > div {
  display: flex;
  gap: 3px;
  padding: 3px;
  background: #f4f5f7;
  border-radius: 8px;
}

.pl-price-unit button {
  border: 0;
  border-radius: 6px;
  padding: 6px 9px;
  background: transparent;
  color: #666;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}

.pl-price-unit button.active {
  background: var(--pl-red);
  color: #fff;
}

.pl-price-inputs {
  display: flex;
  align-items: center;
  gap: 6px;
}

.pl-price-inputs input {
  flex: 1;
  width: 0;
  min-width: 0;
}

.pl-price-inputs > span {
  color: #a2a2a7;
}

.pl-filter-foot {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  padding: 12px 15px 15px;
  border-top: 1px solid #eee;
  color: #71777e;
  font-size: 10px;
  line-height: 1.5;
}

.pl-filter-foot svg {
  flex-shrink: 0;
  color: #279569;
}

.property-list-toolbar-fixed {
  position: sticky;
  z-index: 70;
  top: 96px;
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
  transition:
    transform .26s,
    opacity .2s,
    visibility .2s;
}

.property-list-toolbar-fixed.is-hidden {
  transform: translateY(calc(-100% - 28px));
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

.property-list-toolbar {
  min-height: 70px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 15px;
  border: 1px solid var(--pl-line);
  border-radius: 16px;
  background: rgba(255,255,255,.98);
  box-shadow: 0 9px 28px rgba(25,25,25,.07);
  backdrop-filter: blur(15px);
}

.property-list-result-info {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.property-list-result-icon {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 11px;
  background: var(--pl-red);
  color: #fff;
  box-shadow: 0 8px 18px rgba(215,25,32,.18);
}

.property-list-result-info > div:last-child {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.property-list-result-info span {
  color: var(--pl-red);
  font-size: 9px;
  font-weight: 850;
  letter-spacing: .09em;
}

.property-list-result-info strong {
  overflow: hidden;
  color: #303030;
  font-size: 13px;
  font-weight: 850;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.property-list-toolbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.property-list-filter-active {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 10px;
  border: 1px solid #f1cbcd;
  border-radius: 999px;
  background: var(--pl-soft);
  color: var(--pl-red);
  font-size: 11px;
  font-weight: 750;
  white-space: nowrap;
}

.property-list-results-body {
  min-height: 650px;
  padding-top: 19px;
}

.property-list-page .property-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 13px !important;
}

.property-list-page .property-card.property-card-full {
  min-width: 0;
}

.property-list-page .property-card .property-card-content {
  padding: 12px;
}

.property-list-page .property-card .property-card-price {
  font-size: clamp(14px, 1.18vw, 18px);
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.property-list-page .property-card .property-card-title {
  font-size: 13px;
  min-height: 38px;
  margin: 10px 0;
  line-height: 1.45;
}

.property-list-page .property-card .property-project-row {
  padding: 6px;
  gap: 7px;
  min-height: 44px;
  margin-bottom: 8px;
}

.property-list-page .property-card .property-project-icon {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 7px;
}

.property-list-page .property-card .property-project-row strong {
  font-size: 9px;
}

.property-list-page .property-card .property-address-row {
  margin-bottom: 9px;
  min-height: 30px;
}

.property-list-page .property-card .property-address-row span {
  font-size: 9px;
}

.property-list-page .property-card .property-card-badges {
  display: flex !important;
}

.property-list-page .property-card .property-card-favorite {
  display: block !important;
}

.property-list-error,
.property-list-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 320px;
  padding: 28px;
  text-align: center;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 16px;
}

.property-list-error strong,
.property-list-empty h2 {
  margin: 0;
  color: #333;
  font-size: 18px;
}

.property-list-error span,
.property-list-empty p {
  color: #777;
  font-size: 13px;
}

.property-list-error button,
.property-list-empty button {
  border: 0;
  border-radius: 9px;
  background: var(--pl-red);
  color: #fff;
  padding: 10px 16px;
  font-weight: 750;
  cursor: pointer;
}

.property-loading-card {
  background: white;
  border: 1px solid #eee;
  border-radius: 13px;
  overflow: hidden;
}

.loading-image {
  height: 160px;
  background: linear-gradient(
    100deg,
    #eee 20%,
    #f8f8f8 40%,
    #eee 60%
  );
  background-size: 200% 100%;
  animation: pl-shimmer 1.5s infinite;
}

.loading-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 15px;
}

.loading-body i {
  height: 12px;
  border-radius: 6px;
  background: #eee;
}

.loading-body i:nth-child(2) { width: 78%; }
.loading-body i:nth-child(3) { width: 60%; }
.loading-body i:nth-child(4) { width: 86%; }

@keyframes pl-shimmer {
  to { background-position-x: -200%; }
}

@media (max-width: 1400px) {
  .property-list-page .property-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1080px) {
  .property-list-layout {
    grid-template-columns: 260px minmax(0, 1fr);
    gap: 14px;
  }

  .property-list-page .property-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 800px) {
  .property-list-container {
    width: calc(100% - 24px);
  }

  .property-list-layout {
    grid-template-columns: 1fr;
  }

  .property-list-filter-column {
    position: static;
    max-height: none;
    overflow: visible;
  }

  .property-list-toolbar-fixed {
    top: 0;
  }

  .pl-filter-body {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .pl-filter-separator {
    grid-column: 1 / -1;
  }

  .property-list-page .property-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 580px) {
  .pl-filter-body {
    grid-template-columns: 1fr;
  }

  .property-list-toolbar {
    flex-wrap: wrap;
  }

  .property-list-toolbar-right {
    width: 100%;
    justify-content: flex-end;
  }

  .property-list-page .property-grid {
    grid-template-columns: 1fr;
  }

  .property-list-page .property-card .property-card-price {
    font-size: 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .property-list-page * {
    animation: none !important;
    transition: none !important;
  }
}
`;
