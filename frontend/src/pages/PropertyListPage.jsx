
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Building2,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";

import {
  useSearchParams,
} from "react-router-dom";

import http from "../api/http";

import {
  propertyApi,
} from "../api/propertyApi";

import {
  projectApi,
} from "../api/projectApi";

import {
  propertyTypeApi,
} from "../api/propertyTypeApi";

import PropertyFilter from "../components/property/PropertyFilter";
import PropertyGrid from "../components/property/PropertyGrid";
import PropertySort from "../components/property/PropertySort";
import Pagination from "../components/property/Pagination";

// =====================================================
// CAC TRUONG TIM KIEM DUNG CHUNG
// =====================================================

const COMMON_FILTER_KEYS = [
  "keyword",
  "transactionType",
  "projectId",
  "propertyTypeId",
  "addressKeyword",

  "minPrice",
  "maxPrice",
  "priceNegotiable",

  "minArea",
  "maxArea",

  "bedrooms",
  "bathrooms",
  "floor",

  "direction",
  "balconyDirection",

  "furnitureStatus",
  "legalStatus",
  "interiorKeyword",

  "status",
  "featured",
  "verified",

  "propertyViewKeyword",
  "descriptionKeyword",

  "amenityId",
  "buildingAmenitiesKeyword",
  "externalAmenitiesKeyword",
];

// =====================================================
// CAC TRUONG RIENG CUA BDS CHO THUE
// =====================================================

const RENT_FILTER_KEYS = [
  "minDepositMonths",
  "maxDepositMonths",
  "paymentCycleMonths",
  "monthlyCostsKeyword",
];

// =====================================================
// CAC TRUONG RIENG CUA BDS BAN
// =====================================================

const SALE_FILTER_KEYS = [
  "saleTransferType",
  "occupancyStatus",
  "transferFeeKeyword",
];

// =====================================================
// TAT CA CAC TRUONG
// =====================================================

const ALL_FILTER_KEYS = [
  ...COMMON_FILTER_KEYS,
  ...RENT_FILTER_KEYS,
  ...SALE_FILTER_KEYS,
];

const EMPTY_FILTERS = Object.fromEntries(
  ALL_FILTER_KEYS.map((key) => [key, ""])
);

const DEFAULT_SORT = "createdAt,desc";
const DEFAULT_PAGE_SIZE = 12;

// =====================================================
// XAC DINH TRUONG LOC THEO GIAO DICH
// =====================================================

function getAllowedFilterKeys(transactionType) {
  if (transactionType === "RENT") {
    return [
      ...COMMON_FILTER_KEYS,
      ...RENT_FILTER_KEYS,
    ];
  }

  if (transactionType === "SALE") {
    return [
      ...COMMON_FILTER_KEYS,
      ...SALE_FILTER_KEYS,
    ];
  }

  return COMMON_FILTER_KEYS;
}

// =====================================================
// DOC BO LOC TU URL
// =====================================================

function readFiltersFromUrl(searchParams) {
  const result = { ...EMPTY_FILTERS };

  const transactionType =
    searchParams.get("transactionType") || "";

  const allowedKeys =
    getAllowedFilterKeys(transactionType);

  for (const key of allowedKeys) {
    result[key] = searchParams.get(key) ?? "";
  }

  return result;
}

// =====================================================
// DOC SAP XEP TU URL
// =====================================================

function readSortFromUrl(searchParams) {
  const sortBy =
    searchParams.get("sortBy") || "createdAt";

  const sortDir =
    searchParams.get("sortDir") || "desc";

  return `${sortBy},${sortDir}`;
}

// =====================================================
// TAO URL TU BO LOC
// =====================================================

function createSearchParams(
  filters,
  sortValue = DEFAULT_SORT
) {
  const params = new URLSearchParams();

  const transactionType =
    filters.transactionType || "";

  const allowedKeys =
    getAllowedFilterKeys(transactionType);

  // Chi dua cac truong hop le vao URL
  for (const key of allowedKeys) {
    const value = filters[key];

    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    ) {
      params.set(key, String(value).trim());
    }
  }

  const [sortBy, sortDir] =
    sortValue.split(",");

  params.set(
    "sortBy",
    sortBy || "createdAt"
  );

  params.set(
    "sortDir",
    sortDir || "desc"
  );

  // Tim kiem moi luon ve trang dau
  params.set("page", "0");

  params.set(
    "size",
    String(DEFAULT_PAGE_SIZE)
  );

  return params;
}

// =====================================================
// CHUAN HOA DU LIEU DANH SACH TU API
// =====================================================

function extractArray(responseData) {
  if (Array.isArray(responseData)) {
    return responseData;
  }

  if (Array.isArray(responseData?.content)) {
    return responseData.content;
  }

  if (Array.isArray(responseData?.data)) {
    return responseData.data;
  }

  if (Array.isArray(responseData?.data?.content)) {
    return responseData.data.content;
  }

  return [];
}

// =====================================================
// TRANG DANH SACH BAT DONG SAN
// =====================================================

export default function PropertyListPage() {
  const [
    searchParams,
    setSearchParams,
  ] = useSearchParams();

  // =====================================================
  // STATE - FILTER
  // =====================================================

  const [
    filters,
    setFilters,
  ] = useState(() =>
    readFiltersFromUrl(searchParams)
  );

  const [
    projects,
    setProjects,
  ] = useState([]);

  const [
    propertyTypes,
    setPropertyTypes,
  ] = useState([]);

  const [
    amenities,
    setAmenities,
  ] = useState([]);

  // =====================================================
  // STATE - RESULTS
  // =====================================================

  const [
    pageData,
    setPageData,
  ] = useState(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  // =====================================================
  // STATE - SORT
  // =====================================================

  const [
    sortValue,
    setSortValue,
  ] = useState(() =>
    readSortFromUrl(searchParams)
  );

  // =====================================================
  // SMART SORT BAR
  // =====================================================

  const [
    showSortBar,
    setShowSortBar,
  ] = useState(true);

  const lastScrollYRef = useRef(0);
  const tickingRef = useRef(false);

  // =====================================================
  // SCROLL EFFECT
  // Giu thanh sap xep tu an khi cuon xuong
  // =====================================================

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      if (tickingRef.current) {
        return;
      }

      tickingRef.current = true;

      window.requestAnimationFrame(() => {
        const currentScrollY =
          window.scrollY;

        const previousScrollY =
          lastScrollYRef.current;

        const difference =
          currentScrollY - previousScrollY;

        if (currentScrollY <= 80) {
          setShowSortBar(true);
        } else if (difference > 6) {
          setShowSortBar(false);
        } else if (difference < -6) {
          setShowSortBar(true);
        }

        lastScrollYRef.current =
          currentScrollY;

        tickingRef.current = false;
      });
    };

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };
  }, []);

  // =====================================================
  // URL -> FILTER
  //
  // Khi tai lai trang hoac bam Back/Forward,
  // form se doc lai cac dieu kien tren URL.
  // =====================================================

  useEffect(() => {
    const nextFilters =
      readFiltersFromUrl(searchParams);

    setFilters(nextFilters);

    setSortValue(
      readSortFromUrl(searchParams)
    );
  }, [searchParams]);

  // =====================================================
  // TAO QUERY OBJECT CHO BACKEND
  //
  // Chi gui cac tham so da khai bao trong
  // PropertySearchRequest.java.
  // =====================================================

  const queryObject = useMemo(() => {
    const appliedFilters =
      readFiltersFromUrl(searchParams);

    const allowedKeys =
      getAllowedFilterKeys(
        appliedFilters.transactionType
      );

    const params = {};

    for (const key of allowedKeys) {
      const value = appliedFilters[key];

      if (
        value !== undefined &&
        value !== null &&
        String(value).trim() !== ""
      ) {
        params[key] = value;
      }
    }

    params.page =
      searchParams.get("page") || 0;

    params.size =
      searchParams.get("size") ||
      DEFAULT_PAGE_SIZE;

    params.sortBy =
      searchParams.get("sortBy") ||
      "createdAt";

    params.sortDir =
      searchParams.get("sortDir") ||
      "desc";

    return params;
  }, [searchParams]);

  // =====================================================
  // DEM BO LOC DANG AP DUNG
  // =====================================================

  const activeFilterCount = useMemo(() => {
    const appliedFilters =
      readFiltersFromUrl(searchParams);

    const allowedKeys =
      getAllowedFilterKeys(
        appliedFilters.transactionType
      );

    return allowedKeys.filter((key) => {
      return (
        String(
          appliedFilters[key] ?? ""
        ).trim() !== ""
      );
    }).length;
  }, [searchParams]);

  // =====================================================
  // LOAD OPTIONS
  //
  // Lay du an, loai BDS va tien ich.
  // Neu mot API loi, cac danh muc khac
  // van duoc tai binh thuong.
  // =====================================================

  useEffect(() => {
    let cancelled = false;

    const loadOptions = async () => {
      const results =
        await Promise.allSettled([
          projectApi.getAll(),
          propertyTypeApi.getAll(),
          http.get("/amenities"),
        ]);

      if (cancelled) {
        return;
      }

      const [
        projectResult,
        typeResult,
        amenityResult,
      ] = results;

      if (projectResult.status === "fulfilled") {
        setProjects(
          extractArray(
            projectResult.value.data
          )
        );
      } else {
        console.error(
          "Không tải được dự án:",
          projectResult.reason
        );
      }

      if (typeResult.status === "fulfilled") {
        setPropertyTypes(
          extractArray(
            typeResult.value.data
          )
        );
      } else {
        console.error(
          "Không tải được loại bất động sản:",
          typeResult.reason
        );
      }

      if (amenityResult.status === "fulfilled") {
        setAmenities(
          extractArray(
            amenityResult.value.data
          )
        );
      } else {
        console.error(
          "Không tải được danh sách tiện ích:",
          amenityResult.reason
        );
      }
    };

    loadOptions();

    return () => {
      cancelled = true;
    };
  }, []);

  // =====================================================
  // LOAD PROPERTIES
  //
  // Chi tim kiem khi URL thay doi.
  // Khong goi API moi lan nguoi dung nhap.
  // =====================================================

  useEffect(() => {
    let cancelled = false;

    const loadProperties = async () => {
      setLoading(true);
      setError("");

      try {
        const response =
          await propertyApi.search(
            queryObject
          );

        if (cancelled) {
          return;
        }

        setPageData(response.data);
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        console.error(
          "Không tải được bất động sản:",
          loadError
        );

        setPageData(null);

        setError(
          loadError.response?.data?.message ||
          "Không thể tải bất động sản. Vui lòng thử lại."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadProperties();

    return () => {
      cancelled = true;
    };
  }, [queryObject]);

  // =====================================================
  // FILTER CHANGE
  //
  // Nhan gia tri tu PropertyFilter.jsx
  // =====================================================

  const handleChange = (name, value) => {
    setFilters((current) => {
      const next = {
        ...current,
        [name]: value,
      };

      // Chuyen giao dich thi xoa dieu kien
      // rieng cua SALE va RENT.
      if (name === "transactionType") {
        [
          ...RENT_FILTER_KEYS,
          ...SALE_FILTER_KEYS,
        ].forEach((key) => {
          next[key] = "";
        });
      }

      return next;
    });
  };

  // =====================================================
  // SEARCH
  //
  // Nhan nut Tim BDS:
  // - Dong bo URL
  // - Ve trang 1
  // - Goi API voi bo loc moi
  // =====================================================

  const handleSearch = () => {
    const params =
      createSearchParams(
        filters,
        sortValue
      );

    setSearchParams(params);

    setShowSortBar(true);
  };

  // =====================================================
  // RESET
  //
  // Xoa toan bo dieu kien tim kiem
  // =====================================================

  const handleReset = () => {
    const resetFilters = {
      ...EMPTY_FILTERS,
    };

    setFilters(resetFilters);

    setSortValue(DEFAULT_SORT);

    setSearchParams(
      createSearchParams(
        resetFilters,
        DEFAULT_SORT
      )
    );

    setShowSortBar(true);
  };

  // =====================================================
  // SORT
  //
  // Giu bo loc, doi sap xep va ve trang dau
  // =====================================================

  const handleSort = (value) => {
    const [
      sortBy,
      sortDir,
    ] = value.split(",");

    setSortValue(value);

    const params =
      new URLSearchParams(searchParams);

    params.set(
      "sortBy",
      sortBy || "createdAt"
    );

    params.set(
      "sortDir",
      sortDir || "desc"
    );

    params.set("page", "0");

    setSearchParams(params);

    setShowSortBar(true);
  };

  // =====================================================
  // PAGE
  //
  // Giu bo loc va sap xep khi chuyen trang
  // =====================================================

  const handlePage = (page) => {
    const params =
      new URLSearchParams(searchParams);

    params.set(
      "page",
      String(page)
    );

    setSearchParams(params);

    setShowSortBar(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <>
      <style>{PAGE_STYLES}</style>

      <main className="property-list-page">
        <div className="property-list-container">
          <div className="property-list-layout">

            {/* =====================================
                FILTER SIDEBAR
            ===================================== */}

            <aside className="property-list-filter-column">
              <div className="property-list-filter-fixed">

                <PropertyFilter
                  filters={filters}
                  projects={projects}
                  propertyTypes={propertyTypes}
                  amenities={amenities}
                  onChange={handleChange}
                  onSearch={handleSearch}
                  onReset={handleReset}
                />

              </div>
            </aside>

            {/* =====================================
                RESULTS
            ===================================== */}

            <section className="property-list-results">

              {/* SORT TOOLBAR */}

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
                      <span>
                        BẤT ĐỘNG SẢN
                      </span>

                      <strong>
                        {loading
                          ? "Đang tải..."
                          : `${pageData?.totalElements ?? 0} sản phẩm`
                        }
                      </strong>
                    </div>
                  </div>

                  <div className="property-list-toolbar-right">

                    {!loading &&
                      activeFilterCount > 0 && (
                        <div className="property-list-filter-active">
                          <CheckCircle2 size={14} />
                          {activeFilterCount} bộ lọc
                        </div>
                      )}

                    <div className="property-list-sort">
                      <SlidersHorizontal size={16} />

                      <span>
                        Sắp xếp
                      </span>

                      <PropertySort
                        sortValue={sortValue}
                        onChange={handleSort}
                      />
                    </div>

                  </div>
                </div>
              </div>

              {/* PROPERTY CONTENT */}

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
                  </div>
                )}

                {loading ? (
                  <LoadingCards />
                ) : error ? null : (
                  <>
                    {(pageData?.content?.length ?? 0) > 0 ? (
                      <PropertyGrid
                        properties={
                          pageData?.content || []
                        }
                      />
                    ) : (
                      <EmptyResult
                        onReset={handleReset}
                      />
                    )}

                    <Pagination
                      page={pageData?.page ?? 0}
                      totalPages={
                        pageData?.totalPages ?? 0
                      }
                      first={pageData?.first}
                      last={pageData?.last}
                      onPageChange={handlePage}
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

// =====================================================
// EMPTY RESULT
// =====================================================

function EmptyResult({ onReset }) {
  return (
    <div className="property-list-empty">

      <div className="property-list-empty-icon">
        <Building2 size={31} />
      </div>

      <span>
        CHƯA TÌM THẤY
      </span>

      <h2>
        Không có bất động sản phù hợp
      </h2>

      <p>
        Thử thay đổi điều kiện tìm kiếm
        hoặc xóa bộ lọc để xem thêm
        bất động sản khác.
      </p>

      <button
        type="button"
        onClick={onReset}
      >
        Xóa bộ lọc
      </button>

    </div>
  );
}

// =====================================================
// LOADING CARDS
// =====================================================

function LoadingCards() {
  return (
    <div className="property-grid property-loading-grid">

      {Array.from({
        length: 6,
      }).map((_, index) => (
        <div
          className="property-loading-card"
          key={index}
        >
          <div className="loading-image" />

          <div className="loading-body">
            <div className="loading-line badge" />
            <div className="loading-line price" />
            <div className="loading-line title" />
            <div className="loading-line address" />

            <div className="loading-divider" />

            <div className="loading-footer">
              <div className="loading-line small" />
              <div className="loading-line small" />
            </div>
          </div>
        </div>
      ))}

    </div>
  );
}

// =====================================================
// STYLES
// =====================================================

const PAGE_STYLES = `

.property-list-page {
  --property-red: #d71920;
  --property-red-dark: #b10e15;
  --property-red-soft: #fff1f2;
  --property-border: #e9e9e9;

  --page-max-width: 1480px;
  --page-gap: 24px;
  --filter-width: 305px;
  --fixed-top: 96px;

  width: 100%;
  min-height: 100vh;
  background: #fafafa;
  color: #252525;
}

.property-list-page * {
  box-sizing: border-box;
}

/* =====================================================
   CONTAINER
===================================================== */

.property-list-container {
  width: min(
    var(--page-max-width),
    calc(100% - 48px)
  );

  margin: 0 auto;
  padding: 24px 0 65px;
}

.property-list-layout {
  display: grid;

  grid-template-columns:
    var(--filter-width)
    minmax(0, 1fr);

  gap: var(--page-gap);
  align-items: start;
}

/* =====================================================
   FILTER COLUMN
===================================================== */

.property-list-filter-column {
  min-width: 0;
  min-height: 1px;
}

/* =====================================================
   FIXED FILTER
===================================================== */

.property-list-filter-fixed {
  position: fixed;
  z-index: 60;

  top: var(--fixed-top);

  left: max(
    24px,
    calc(
      (100vw - var(--page-max-width)) / 2
    )
  );

  width: var(--filter-width);

  max-height: calc(
    100vh - var(--fixed-top) - 18px
  );

  overflow-y: auto;
  overflow-x: hidden;

  border: 1px solid var(--property-border);
  border-radius: 17px;

  background: #ffffff;

  box-shadow:
    0 8px 28px rgba(25,25,25,.06);

  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #dfb9bb transparent;
}

.property-list-filter-fixed::-webkit-scrollbar {
  width: 5px;
}

.property-list-filter-fixed::-webkit-scrollbar-track {
  background: transparent;
}

.property-list-filter-fixed::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: #dfb9bb;
}

.property-list-filter-fixed::-webkit-scrollbar-thumb:hover {
  background: #d71920;
}

/* =====================================================
   RESULTS
===================================================== */

.property-list-results {
  min-width: 0;
}

/* =====================================================
   SORT TOOLBAR FIXED
===================================================== */

.property-list-toolbar-fixed {
  position: fixed;
  z-index: 70;

  top: var(--fixed-top);

  left: calc(
    max(
      24px,
      calc(
        (100vw - var(--page-max-width)) / 2
      )
    )
    + var(--filter-width)
    + var(--page-gap)
  );

  right: max(
    24px,
    calc(
      (100vw - var(--page-max-width)) / 2
    )
  );

  transform: translateY(0);
  opacity: 1;
  visibility: visible;

  transition:
    transform .26s ease,
    opacity .2s ease,
    visibility .2s ease;
}

.property-list-toolbar-fixed.is-visible {
  transform: translateY(0);
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.property-list-toolbar-fixed.is-hidden {
  transform:
    translateY(calc(-100% - 28px));

  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

/* =====================================================
   TOOLBAR
===================================================== */

.property-list-toolbar {
  min-height: 72px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 20px;
  padding: 11px 15px;

  border: 1px solid var(--property-border);
  border-radius: 16px;

  background: rgba(255,255,255,.98);

  box-shadow:
    0 9px 28px rgba(25,25,25,.07);

  backdrop-filter: blur(15px);
}

/* =====================================================
   RESULT INFO
===================================================== */

.property-list-result-info {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 11px;
}

.property-list-result-icon {
  width: 43px;
  height: 43px;

  flex-shrink: 0;

  display: grid;
  place-items: center;

  border-radius: 11px;

  background: var(--property-red);
  color: #ffffff;

  box-shadow:
    0 8px 18px rgba(215,25,32,.18);
}

.property-list-result-info > div:last-child {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.property-list-result-info span {
  margin-bottom: 3px;
  color: var(--property-red);

  font-size: 7.5px;
  font-weight: 850;
  letter-spacing: .11em;
}

.property-list-result-info strong {
  overflow: hidden;
  color: #303030;

  font-size: 13.5px;
  font-weight: 850;

  text-overflow: ellipsis;
  white-space: nowrap;
}

/* =====================================================
   TOOLBAR RIGHT
===================================================== */

.property-list-toolbar-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.property-list-filter-active {
  min-height: 31px;

  display: inline-flex;
  align-items: center;
  gap: 5px;

  padding: 0 10px;

  border: 1px solid #f1cbcd;
  border-radius: 999px;

  background: var(--property-red-soft);
  color: var(--property-red);

  font-size: 8.5px;
  font-weight: 800;
  white-space: nowrap;
}

.property-list-sort {
  display: flex;
  align-items: center;
  gap: 7px;

  flex-shrink: 0;
  color: var(--property-red);
}

.property-list-sort > span {
  color: #777777;
  font-size: 8.5px;
  font-weight: 700;
}

/* =====================================================
   RESULTS BODY
===================================================== */

.property-list-results-body {
  min-height: 650px;
  padding-top: 90px;
}

/* =====================================================
   GRID
===================================================== */

.property-list-page .property-grid {
  gap: 18px !important;
}

.property-list-page .property-grid > * {
  transition:
    transform .22s ease,
    border-color .22s ease,
    box-shadow .22s ease;
}

.property-list-page .property-grid > *:hover {
  border-color:
    rgba(215,25,32,.24) !important;
}

/* =====================================================
   ERROR
===================================================== */

.property-list-error {
  display: flex;
  flex-direction: column;
  gap: 4px;

  margin-bottom: 16px;
  padding: 14px 16px;

  border: 1px solid #f1c5c7;
  border-left:
    4px solid var(--property-red);

  border-radius: 11px;

  background: #fff5f5;
  color: #8f171c;
}

.property-list-error strong {
  font-size: 11px;
}

.property-list-error span {
  font-size: 10px;
  line-height: 1.55;
}

/* =====================================================
   EMPTY RESULT
===================================================== */

.property-list-empty {
  min-height: 390px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  padding: 45px 25px;

  border: 1px dashed #e5c6c8;
  border-radius: 17px;

  background: #ffffff;
  text-align: center;
}

.property-list-empty-icon {
  width: 64px;
  height: 64px;

  display: grid;
  place-items: center;

  margin-bottom: 17px;

  border-radius: 50%;

  background: var(--property-red-soft);
  color: var(--property-red);
}

.property-list-empty > span {
  color: var(--property-red);
  font-size: 8px;
  font-weight: 850;
  letter-spacing: .12em;
}

.property-list-empty h2 {
  margin: 6px 0 7px;
  color: #333333;
  font-size: 19px;
}

.property-list-empty p {
  max-width: 430px;
  margin: 0;

  color: #818181;
  font-size: 11px;
  line-height: 1.7;
}

.property-list-empty button {
  min-height: 42px;
  margin-top: 18px;
  padding: 0 15px;

  border: 0;
  border-radius: 9px;

  background: var(--property-red);
  color: white;

  font-family: inherit;
  font-size: 10px;
  font-weight: 800;

  cursor: pointer;
}

.property-list-empty button:hover {
  background: var(--property-red-dark);
}

/* =====================================================
   LOADING
===================================================== */

.property-loading-card {
  overflow: hidden;

  border: 1px solid #e9e9e9;
  border-radius: 16px;

  background: #ffffff;

  box-shadow:
    0 6px 20px rgba(30,30,30,.04);
}

.loading-image {
  width: 100%;
  aspect-ratio: 4 / 3;

  background:
    linear-gradient(
      90deg,
      #f6f6f6 25%,
      #ededed 37%,
      #f6f6f6 63%
    );

  background-size: 400% 100%;

  animation:
    propertyLoading 1.25s ease infinite;
}

.loading-body {
  padding: 16px;
}

.loading-line {
  height: 10px;
  margin-bottom: 10px;

  border-radius: 999px;
  background: #eeeeee;
}

.loading-line.badge {
  width: 22%;
  height: 8px;
  background: #f5d5d6;
}

.loading-line.price {
  width: 40%;
  height: 14px;
  background: #efc5c7;
}

.loading-line.title {
  width: 78%;
}

.loading-line.address {
  width: 65%;
}

.loading-divider {
  height: 1px;
  margin: 14px 0;
  background: #eeeeee;
}

.loading-footer {
  display: flex;
  gap: 10px;
}

.loading-line.small {
  width: 25%;
  height: 8px;
  margin: 0;
}

@keyframes propertyLoading {
  0% {
    background-position: 100% 0;
  }

  100% {
    background-position: 0 0;
  }
}

/* =====================================================
   LAPTOP
===================================================== */

@media (max-width: 1100px) {
  .property-list-page {
    --filter-width: 275px;
    --page-gap: 18px;
  }

  .property-list-container {
    width: calc(100% - 32px);
  }

  .property-list-filter-fixed {
    left: 16px;
  }

  .property-list-toolbar-fixed {
    left: calc(
      16px
      + var(--filter-width)
      + var(--page-gap)
    );

    right: 16px;
  }

  .property-list-filter-active {
    display: none;
  }
}

/* =====================================================
   TABLET
===================================================== */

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
}

/* =====================================================
   MOBILE
===================================================== */

@media (max-width: 650px) {
  .property-list-container {
    width: calc(100% - 22px);
    padding-top: 15px;
  }

  .property-list-toolbar {
    align-items: stretch;
    flex-direction: column;

    gap: 11px;
    min-height: auto;
    padding: 12px;
  }

  .property-list-result-info {
    width: 100%;
  }

  .property-list-toolbar-right {
    width: 100%;
  }

  .property-list-sort {
    width: 100%;
  }

  .property-list-sort > span {
    display: none;
  }

  .property-list-sort > *:last-child {
    flex: 1;
  }
}

`;
