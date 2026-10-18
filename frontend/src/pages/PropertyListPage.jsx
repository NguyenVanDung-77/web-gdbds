
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Compass,
  MapPin,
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

/* =====================================================
   CẤU HÌNH BỘ LỌC
===================================================== */

const FILTER_KEYS = [
  "keyword",
  "transactionType",
  "projectId",
  "propertyTypeId",
  "addressKeyword",
  "minPrice",
  "maxPrice",
  "direction",
  "legalStatus",
];

const EMPTY_FILTERS = Object.fromEntries(
  FILTER_KEYS.map((key) => [key, ""])
);

const PAGE_SIZE = 12;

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

const LEGAL_OPTIONS = [
  ["PINK_BOOK", "Sổ hồng"],
  ["SALE_CONTRACT", "Hợp đồng mua bán"],
  ["WAITING_BOOK", "Đang chờ sổ"],
  ["OTHER", "Khác"],
];

/* =====================================================
   ẢNH ĐẠI DIỆN DỰ ÁN

   Lấy ảnh loại COVER từ API dự án.
   Dùng bộ nhớ đệm để các BĐS cùng dự án
   không cần tải lại ảnh nhiều lần.
===================================================== */

const projectCoverCache = new Map();

function extractItems(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.content)) {
    return data.content;
  }

  if (Array.isArray(data?.data?.content)) {
    return data.data.content;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
}

async function loadProjectCover(projectId) {
  const key = String(projectId);

  if (!projectCoverCache.has(key)) {
    const request = projectApi
      .getImagesByType(projectId, "COVER")
      .then((response) => {
        const images = extractItems(response.data);

        const cover =
          images.find((image) => image.primary === true) ||
          images[0];

        return cover?.imageUrl
          ? resolveImageUrl(cover.imageUrl)
          : "";
      })
      .catch((error) => {
        console.warn(
          `Không tải được ảnh đại diện dự án ${key}:`,
          error
        );

        return "";
      });

    projectCoverCache.set(key, request);
  }

  return projectCoverCache.get(key);
}

/* =====================================================
   ĐỌC BỘ LỌC TỪ URL
===================================================== */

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

/* =====================================================
   TẠO URL TÌM KIẾM
===================================================== */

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
    resetPage
      ? "0"
      : previous.get("page") || "0"
  );

  params.set("size", String(PAGE_SIZE));

  return params;
}

/* =====================================================
   XỬ LÝ GIÁ
===================================================== */

function priceToShort(value, multiplier) {
  if (value === "" || value == null) {
    return "";
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? String(
        Number((number / multiplier).toFixed(6))
      )
    : "";
}

function shortToPrice(value, multiplier) {
  const text = String(value ?? "")
    .trim()
    .replace(",", ".");

  if (!text || text === ".") {
    return "";
  }

  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) {
    return "";
  }

  const number = Number(text);

  return Number.isFinite(number) && number >= 0
    ? String(Math.round(number * multiplier))
    : "";
}

/* =====================================================
   PROPERTY LIST PAGE
===================================================== */

export default function PropertyListPage() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const urlKey = searchParams.toString();

  const applied = useMemo(
    () => readFilters(new URLSearchParams(urlKey)),
    [urlKey]
  );

  const [filters, setFilters] = useState(
    () => readFilters(searchParams)
  );

  const filtersRef = useRef(filters);

  const [projects, setProjects] = useState([]);

  const [propertyTypes, setPropertyTypes] =
    useState([]);

  const [pageData, setPageData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [retryKey, setRetryKey] = useState(0);

  const timerRef = useRef(null);

  /* ===================================================
     THANH SẮP XẾP TỰ ẨN / HIỆN
  =================================================== */

  const [showSortBar, setShowSortBar] =
    useState(true);

  const lastScrollYRef = useRef(0);
  const tickingRef = useRef(false);

  /* ===================================================
     KHOẢNG GIÁ
  =================================================== */

  const [priceUnit, setPriceUnit] = useState(
    () =>
      searchParams.get("transactionType") === "SALE"
        ? "BILLION"
        : "MILLION"
  );

  const priceUnitRef = useRef(priceUnit);

  const initialMultiplier =
    priceUnit === "BILLION"
      ? 1_000_000_000
      : 1_000_000;

  const [priceText, setPriceText] = useState(
    () => ({
      min: priceToShort(
        searchParams.get("minPrice"),
        initialMultiplier
      ),

      max: priceToShort(
        searchParams.get("maxPrice"),
        initialMultiplier
      ),
    })
  );

  const priceTextRef = useRef(priceText);

  /* ===================================================
     CUỘN TRANG
  =================================================== */

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const onScroll = () => {
      if (tickingRef.current) return;

      tickingRef.current = true;

      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        const difference = y - lastScrollYRef.current;

        if (y <= 80) {
          setShowSortBar(true);
        } else if (difference > 6) {
          setShowSortBar(false);
        } else if (difference < -6) {
          setShowSortBar(true);
        }

        lastScrollYRef.current = y;
        tickingRef.current = false;
      });
    };

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  /* ===================================================
     ĐỒNG BỘ URL VÀ BỘ LỌC
  =================================================== */

  useEffect(() => {
    filtersRef.current = applied;
    setFilters(applied);

    const multiplier =
      priceUnitRef.current === "BILLION"
        ? 1_000_000_000
        : 1_000_000;

    const next = {
      min: priceToShort(applied.minPrice, multiplier),
      max: priceToShort(applied.maxPrice, multiplier),
    };

    priceTextRef.current = next;
    setPriceText(next);
  }, [applied]);

  /* ===================================================
     TẢI DỰ ÁN VÀ LOẠI BẤT ĐỘNG SẢN
  =================================================== */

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
        setPropertyTypes(
          extractItems(typeResult.value.data)
        );
      } else {
        console.error(
          "Không tải được loại BĐS:",
          typeResult.reason
        );
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  /* ===================================================
     TẠO QUERY
  =================================================== */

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

  /* ===================================================
     TẢI DANH SÁCH BẤT ĐỘNG SẢN
  =================================================== */

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");

    propertyApi
      .search(query)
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
    () => () => {
      clearTimeout(timerRef.current);
    },
    []
  );

  /* ===================================================
     ÁP DỤNG BỘ LỌC
  =================================================== */

  function commit(nextFilters) {
    setSearchParams((previous) =>
      buildParams(nextFilters, previous)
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
        value === "SALE" ? "BILLION" : "MILLION";

      priceUnitRef.current = unit;
      setPriceUnit(unit);

      priceTextRef.current = {
        min: "",
        max: "",
      };

      setPriceText(priceTextRef.current);
    }

    filtersRef.current = next;
    setFilters(next);

    if (
      key === "keyword" ||
      key === "addressKeyword"
    ) {
      timerRef.current = setTimeout(
        () => commit(next),
        350
      );
    } else {
      commit(next);
    }
  }

  /* ===================================================
     KHOẢNG GIÁ
  =================================================== */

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

    const multiplier =
      priceUnitRef.current === "BILLION"
        ? 1_000_000_000
        : 1_000_000;

    const next = {
      ...filtersRef.current,
      [key]: shortToPrice(value, multiplier),
    };

    filtersRef.current = next;
    setFilters(next);

    timerRef.current = setTimeout(
      () => commit(next),
      450
    );
  }

  /* ===================================================
     ĐỔI TRIỆU / TỶ
  =================================================== */

  function changePriceUnit(unit) {
    if (unit === priceUnitRef.current) {
      return;
    }

    clearTimeout(timerRef.current);

    const oldMultiplier =
      priceUnitRef.current === "BILLION"
        ? 1_000_000_000
        : 1_000_000;

    const next = {
      ...filtersRef.current,

      minPrice: shortToPrice(
        priceTextRef.current.min,
        oldMultiplier
      ),

      maxPrice: shortToPrice(
        priceTextRef.current.max,
        oldMultiplier
      ),
    };

    const newMultiplier =
      unit === "BILLION"
        ? 1_000_000_000
        : 1_000_000;

    const text = {
      min: priceToShort(next.minPrice, newMultiplier),
      max: priceToShort(next.maxPrice, newMultiplier),
    };

    priceUnitRef.current = unit;
    setPriceUnit(unit);

    priceTextRef.current = text;
    setPriceText(text);

    filtersRef.current = next;
    setFilters(next);

    commit(next);
  }

  /* ===================================================
     ĐẶT LẠI
  =================================================== */

  function resetFilters() {
    clearTimeout(timerRef.current);

    const next = { ...EMPTY_FILTERS };

    filtersRef.current = next;
    setFilters(next);

    priceUnitRef.current = "MILLION";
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

  /* ===================================================
     SẮP XẾP
  =================================================== */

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

  /* ===================================================
     PHÂN TRANG
  =================================================== */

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

    setShowSortBar(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  /* ===================================================
     LẤY DANH SÁCH HIỂN THỊ
  =================================================== */

  const properties = extractItems(pageData);

  /* ===================================================
     LẤY ẢNH COVER CHO CÁC DỰ ÁN

     Giữ nguyên PropertyCard.
     Chỉ thay hình trong ô dự án trên trang này.
  =================================================== */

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

  useEffect(() => {
    let cancelled = false;

    if (!projectIdsKey) {
      return;
    }

    const ids = projectIdsKey.split(",");

    Promise.all(
      ids.map(async (id) => [
        id,
        await loadProjectCover(id),
      ])
    ).then((entries) => {
      if (cancelled) {
        return;
      }

      setProjectCovers((current) => ({
        ...current,
        ...Object.fromEntries(entries),
      }));
    });

    return () => {
      cancelled = true;
    };
  }, [projectIdsKey]);

  /* ===================================================
     CSS ẢNH DỰ ÁN THEO TỪNG THẺ

     PropertyCard hiện tại đã có sẵn:
     .property-project-icon

     Chỉ thay nền biểu tượng bằng ảnh COVER.
     Nếu chưa có COVER vẫn dùng Building2 như cũ.
  =================================================== */

  const projectCoverStyles = properties
    .map((item, index) => {
      const coverUrl =
        projectCovers[String(item.project?.id)];

      if (!coverUrl) {
        return "";
      }

      const selector =
        `.property-list-page .property-grid > ` +
        `a.property-card:nth-of-type(${index + 1}) ` +
        `.property-project-icon`;

      return `
        ${selector} {
          background-image: url(${JSON.stringify(coverUrl)});
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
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

  const sortValue = `${
    new URLSearchParams(urlKey).get("sortBy") ||
    "createdAt"
  },${
    new URLSearchParams(urlKey).get("sortDir") ||
    "desc"
  }`;

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <>
      <style>{PAGE_STYLES}</style>

      {/* CSS ảnh COVER của dự án */}
      <style>{projectCoverStyles}</style>

      <main className="property-list-page pl-compact-page">
        <div className="property-list-container">
          <div className="property-list-layout">

            {/* THANH TÌM KIẾM BÊN TRÁI */}

            <aside
              className="property-list-filter-column"
              aria-label="Bộ lọc bất động sản"
            >
              <div className="property-list-filter-fixed">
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
                          placeholder="Tên, mã BĐS, dự án..."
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
                              filters.transactionType ===
                              value
                                ? "active"
                                : ""
                            }
                            aria-pressed={
                              filters.transactionType ===
                              value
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

                    {/* LOẠI BẤT ĐỘNG SẢN */}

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

                        {propertyTypes.map((type) => (
                          <option
                            key={type.id}
                            value={type.id}
                          >
                            {type.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    {/* ĐỊA CHỈ */}

                    <label className="pl-filter-field">
                      <span>Địa chỉ / khu vực</span>

                      <div className="pl-filter-search-input">
                        <MapPin size={17} />

                        <input
                          type="text"
                          value={filters.addressKeyword}
                          onChange={(e) =>
                            changeFilter(
                              "addressKeyword",
                              e.target.value
                            )
                          }
                          placeholder="Tên đường, phường, khu vực..."
                        />
                      </div>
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
                              key={unit}
                              type="button"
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

                    <div className="pl-filter-separator">
                      <Compass size={15} />
                      Đặc điểm
                    </div>

                    {/* HƯỚNG BĐS */}

                    <label className="pl-filter-field">
                      <span>Hướng bất động sản</span>

                      <select
                        value={filters.direction}
                        onChange={(e) =>
                          changeFilter(
                            "direction",
                            e.target.value
                          )
                        }
                      >
                        <option value="">
                          Tất cả hướng
                        </option>

                        {DIRECTIONS.map(([value, label]) => (
                          <option
                            key={value}
                            value={value}
                          >
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>

                    {/* PHÁP LÝ CHỈ DÀNH CHO BÁN */}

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

                    Bộ lọc tự động áp dụng,
                    không cần bấm tìm
                  </div>
                </div>
              </div>
            </aside>

            {/* DANH SÁCH BẤT ĐỘNG SẢN */}

            <section
              className="property-list-results"
              aria-label="Danh sách bất động sản"
            >

              {/* THANH SẮP XẾP */}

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

              {/* KẾT QUẢ */}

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
                  <LoadingCards />
                ) : error ? null : (
                  <>
                    {properties.length > 0 ? (
                      <PropertyGrid
                        properties={properties}
                      />
                    ) : (
                      <EmptyResult
                        onReset={resetFilters}
                      />
                    )}

                    <Pagination
                      page={
                        pageData?.number ??
                        pageData?.page ??
                        Number(
                          new URLSearchParams(urlKey)
                            .get("page") || 0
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

/* =====================================================
   KHÔNG CÓ KẾT QUẢ
===================================================== */

function EmptyResult({ onReset }) {
  return (
    <div className="property-list-empty">
      <Building2 size={36} />

      <h2>
        Không có bất động sản phù hợp
      </h2>

      <p>
        Hãy thay đổi điều kiện hoặc đặt lại bộ lọc
        để xem thêm bất động sản.
      </p>

      <button type="button" onClick={onReset}>
        Đặt lại bộ lọc
      </button>
    </div>
  );
}

/* =====================================================
   LOADING
===================================================== */

function LoadingCards() {
  return (
    <div className="property-grid property-loading-grid">
      {Array.from({ length: 8 }, (_, index) => (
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
      ))}
    </div>
  );
}

/* =====================================================
   CSS
===================================================== */

const PAGE_STYLES = `

.property-list-page {
  --pl-red: #d71920;
  --pl-soft: #fff3f4;
  --pl-line: #e9e9e9;

  --page-max-width: 1660px;
  --filter-width: 292px;
  --page-gap: 20px;
  --fixed-top: 96px;

  width: 100%;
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
  width: min(
    var(--page-max-width),
    calc(100% - 44px)
  );

  margin: 0 auto;
  padding: 24px 0 65px;
}

.property-list-layout {
  display: grid;
  grid-template-columns:
    var(--filter-width) minmax(0, 1fr);

  gap: var(--page-gap);
  align-items: start;
}

.property-list-filter-column,
.property-list-results {
  min-width: 0;
}

/* THANH LỌC BÊN TRÁI */

.property-list-filter-fixed {
  position: fixed;
  z-index: 60;
  top: var(--fixed-top);

  left: max(
    22px,
    calc((100vw - var(--page-max-width)) / 2)
  );

  width: var(--filter-width);

  max-height: calc(
    100dvh - var(--fixed-top) - 16px
  );

  overflow-y: auto;
  overflow-x: hidden;

  border: 1px solid var(--pl-line);
  border-radius: 17px;

  background: #fff;
  box-shadow: 0 8px 28px rgba(25,25,25,.06);

  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #dfb9bb transparent;
}

/* BỘ LỌC */

.pl-filter {
  background: #fff;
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

/* NHU CẦU */

.pl-demand {
  display: grid;

  grid-template-columns:
    repeat(3, minmax(0, 1fr));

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

/* TIÊU ĐỀ NHÓM LỌC */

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

/* KHOẢNG GIÁ */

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

/* THANH SẮP XẾP */

.property-list-toolbar-fixed {
  position: fixed;
  z-index: 70;
  top: var(--fixed-top);

  left: calc(
    max(
      22px,
      calc((100vw - var(--page-max-width)) / 2)
    )
    + var(--filter-width)
    + var(--page-gap)
  );

  right: max(
    22px,
    calc((100vw - var(--page-max-width)) / 2)
  );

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
  padding-top: 89px;
}

/* ================================================
   4 BẤT ĐỘNG SẢN MỖI HÀNG
================================================ */

.property-list-page .property-grid {
  display: grid;

  grid-template-columns:
    repeat(4, minmax(0, 1fr));

  gap: 13px !important;
}

.property-list-page
.property-card.property-card-full {
  min-width: 0;
}

/* THU GỌN PHẦN NỘI DUNG */

.property-list-page
.property-card .property-card-content {
  padding: 12px;
}

.property-list-page
.property-card .property-card-price {
  font-size: clamp(14px, 1.18vw, 18px);
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.property-list-page
.property-card .property-card-title {
  font-size: 13px;
  min-height: 38px;

  margin: 10px 0;
  line-height: 1.45;
}

/* DỰ ÁN - ẢNH COVER */

.property-list-page
.property-card .property-project-row {
  padding: 6px;
  gap: 7px;

  min-height: 44px;
  margin-bottom: 8px;
}

.property-list-page
.property-card .property-project-icon {
  width: 32px;
  height: 32px;

  flex-shrink: 0;
  overflow: hidden;

  border-radius: 7px;
}

.property-list-page
.property-card .property-project-row strong {
  font-size: 9px;
}

/* ĐỊA CHỈ */

.property-list-page
.property-card .property-address-row {
  margin-bottom: 9px;
  min-height: 30px;
}

.property-list-page
.property-card .property-address-row span {
  font-size: 9px;
}

/* ================================================
   GIỮ LẠI NHÃN ĐANG BÁN / CHO THUÊ,
   NỔI BẬT, ĐÃ XÁC MINH VÀ TIM YÊU THÍCH
================================================ */

.property-list-page
.property-card .property-card-badges {
  display: flex !important;
}

.property-list-page
.property-card .property-card-favorite {
  display: block !important;
}

/* ================================================
   CHỈ ẨN NHỮNG THÔNG TIN KHÔNG CẦN THIẾT
================================================ */

.property-list-page
.property-card .property-image-code,

.property-list-page
.property-card .property-type-chip,

.property-list-page
.property-card .property-negotiable,

.property-list-page
.property-card .property-extra-info,

.property-list-page
.property-card .property-view-detail,

.property-list-page
.property-card .property-spec-item:nth-child(n+3) {
  display: none !important;
}

/* ================================================
   THỨ TỰ:
   GIÁ - TÊN - DỰ ÁN - ĐỊA CHỈ - MÃ
   DIỆN TÍCH - PHÒNG NGỦ - MŨI TÊN
================================================ */

.property-list-page
.property-card .property-card-price-row {
  order: 1;
}

.property-list-page
.property-card .property-card-title {
  order: 2;
}

.property-list-page
.property-card .property-project-row {
  order: 3;
}

.property-list-page
.property-card .property-address-row {
  order: 4;
}

/* MÃ BĐS */

.property-list-page
.property-card .property-card-bottom {
  order: 5;

  margin-top: 0;
  padding: 0;
  border-top: 0;

  margin-bottom: 9px;
  justify-content: flex-start;
}

.property-list-page
.property-card .property-card-code {
  display: flex;
  flex-direction: row;
  align-items: baseline;
  gap: 7px;
}

.property-list-page
.property-card .property-card-code span {
  font-size: 9px;
  color: #999;
}

.property-list-page
.property-card .property-card-code strong {
  max-width: none;
  font-size: 10px;
  color: #424242;
}

/* DIỆN TÍCH VÀ PHÒNG NGỦ */

.property-list-page
.property-card .property-spec-grid {
  order: 6;

  grid-template-columns:
    repeat(2, minmax(0, 1fr));

  margin-top: auto;
  margin-bottom: 0;
}

.property-list-page
.property-card .property-spec-item {
  min-width: 0;
  gap: 4px;
  padding: 8px 5px;
}

.property-list-page
.property-card .property-spec-item:nth-child(2) {
  border-right: 0;
}

.property-list-page
.property-card .property-spec-icon {
  width: 23px;
  height: 23px;
  flex-shrink: 0;
}

.property-list-page
.property-card .property-spec-icon svg {
  width: 13px;
  height: 13px;
}

.property-list-page
.property-card .property-spec-text strong {
  font-size: 9px;
}

.property-list-page
.property-card .property-spec-text span {
  font-size: 8px;
}

/* MŨI TÊN SÁT BÊN PHÒNG NGỦ */

.property-list-page
.property-card .property-spec-item:nth-child(2)::after {
  content: "→";

  display: grid;
  place-items: center;
  flex-shrink: 0;

  width: 23px;
  height: 23px;

  margin-left: auto;

  border-radius: 50%;
  border: 1px solid #efcfd1;

  background: #fff0f1;
  color: var(--pl-red);

  font-size: 15px;
  font-weight: 800;

  transition:
    background .2s,
    color .2s,
    transform .2s;
}

.property-list-page
.property-card:hover
.property-spec-item:nth-child(2)::after {
  background: var(--pl-red);
  color: #fff;

  transform: translateX(2px);
}

/* LỖI */

.property-list-error {
  display: flex;
  flex-direction: column;
  gap: 8px;

  margin-bottom: 16px;
  padding: 14px;

  border: 1px solid #f1c5c7;
  border-left: 4px solid var(--pl-red);
  border-radius: 11px;

  background: #fff5f5;
  color: #8f171c;
}

.property-list-error strong {
  font-size: 13px;
}

.property-list-error span {
  font-size: 12px;
}

.property-list-error button,
.property-list-empty button {
  align-self: start;

  min-height: 36px;
  padding: 0 15px;

  border: 0;
  border-radius: 8px;

  background: var(--pl-red);
  color: #fff;

  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}

/* KHÔNG CÓ KẾT QUẢ */

.property-list-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;

  min-height: 330px;
  padding: 35px 20px;

  border: 1px dashed #e7c7ca;
  border-radius: 15px;

  background: #fff;
  text-align: center;
}

.property-list-empty > svg {
  color: var(--pl-red);
}

.property-list-empty h2 {
  font-size: 18px;
  margin: 0;
}

.property-list-empty p {
  color: #888;
  font-size: 12px;

  max-width: 430px;
  margin: 0;
}

.property-list-empty button {
  align-self: center;
  margin-top: 8px;
}

/* LOADING */

.property-loading-card {
  overflow: hidden;

  border: 1px solid #eee;
  border-radius: 16px;

  background: #fff;
}

.loading-image {
  aspect-ratio: 16 / 10;

  background: linear-gradient(
    90deg,
    #f3f3f3,
    #e9e9e9,
    #f3f3f3
  );

  background-size: 200% 100%;
  animation: pl-skeleton 1.3s infinite;
}

.loading-body {
  padding: 12px;
}

.loading-body i {
  display: block;

  height: 11px;
  margin: 11px 0;

  border-radius: 4px;
  background: #eee;
}

.loading-body i:nth-child(2) {
  width: 75%;
}

.loading-body i:nth-child(3) {
  width: 60%;
}

.loading-body i:nth-child(4) {
  width: 90%;
}

@keyframes pl-skeleton {
  to {
    background-position: -200% 0;
  }
}

/* RESPONSIVE */

@media (max-width: 1350px) {
  .property-list-page {
    --filter-width: 280px;
    --page-gap: 16px;
  }

  .property-list-page .property-grid {
    gap: 11px !important;
  }

  .property-list-page
  .property-card .property-card-content {
    padding: 10px;
  }

  .property-list-filter-active {
    display: none;
  }
}

@media (max-width: 1190px) {
  .property-list-page .property-grid {
    grid-template-columns:
      repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 920px) {
  .property-list-page {
    --fixed-top: 86px;
  }

  .property-list-layout {
    display: block;
  }

  .property-list-filter-fixed {
    position: relative;
    top: auto;
    left: auto;

    width: 100%;
    max-height: none;

    overflow: visible;
    margin-bottom: 16px;
  }

  .property-list-toolbar-fixed {
    position: sticky;
    top: var(--fixed-top);
    left: auto;
    right: auto;

    margin-bottom: 14px;
  }

  .property-list-results-body {
    padding-top: 0;
  }

  .property-list-page .property-grid {
    grid-template-columns:
      repeat(3, minmax(0, 1fr));
  }

  .pl-filter-body {
    display: grid;

    grid-template-columns:
      repeat(2, minmax(0, 1fr));

    gap: 14px;
  }

  .pl-filter-separator {
    grid-column: 1 / -1;
  }
}

@media (max-width: 680px) {
  .property-list-container {
    width: calc(100% - 22px);
    padding-top: 15px;
  }

  .property-list-toolbar {
    flex-wrap: wrap;
    gap: 8px;
    padding: 10px;
  }

  .property-list-toolbar-right {
    width: 100%;
    justify-content: flex-end;
  }

  .property-list-page .property-grid {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

  .pl-filter-body {
    grid-template-columns: 1fr;
  }

  .property-list-page
  .property-card .property-card-content {
    padding: 10px;
  }
}

@media (max-width: 470px) {
  .property-list-page .property-grid {
    grid-template-columns: 1fr;
    gap: 14px !important;
  }

  .property-list-page
  .property-card .property-card-content {
    padding: 14px;
  }

  .property-list-page
  .property-card .property-card-price {
    font-size: 18px;
  }

  .property-list-page
  .property-card .property-card-title {
    font-size: 15px;
  }

  .property-list-page
  .property-card .property-spec-text strong {
    font-size: 11px;
  }

  .property-list-page
  .property-card .property-spec-text span {
    font-size: 9px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .property-list-page * {
    transition: none !important;
    animation: none !important;
  }
}

`;
