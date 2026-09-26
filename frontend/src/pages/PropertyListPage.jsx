import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Building2,
  SlidersHorizontal,
} from "lucide-react";

import {
  useSearchParams,
} from "react-router-dom";

import {
  propertyApi,
} from "../api/propertyApi";

import {
  projectApi,
} from "../api/projectApi";

import {
  propertyTypeApi,
} from "../api/propertyTypeApi";

import PropertyFilter
  from "../components/property/PropertyFilter";

import PropertyGrid
  from "../components/property/PropertyGrid";

import PropertySort
  from "../components/property/PropertySort";

import Pagination
  from "../components/property/Pagination";


const EMPTY_FILTERS = {

  keyword: "",

  transactionType: "",

  projectId: "",

  propertyTypeId: "",

  minPrice: "",

  maxPrice: "",

  minArea: "",

  maxArea: "",

  bedrooms: "",

  bathrooms: "",

  direction: "",

  furnitureStatus: "",

  legalStatus: "",
};


export default function PropertyListPage() {

  const [
    searchParams,
    setSearchParams,
  ] =
    useSearchParams();


  const [
    filters,
    setFilters,
  ] =
    useState({
      ...EMPTY_FILTERS,
    });


  const [
    projects,
    setProjects,
  ] =
    useState([]);


  const [
    propertyTypes,
    setPropertyTypes,
  ] =
    useState([]);


  const [
    pageData,
    setPageData,
  ] =
    useState(null);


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
    sortValue,
    setSortValue,
  ] =
    useState(
      "createdAt,desc"
    );


  // =====================================================
  // SMART SORT BAR
  //
  // Cuộn xuống -> ẩn
  // Cuộn lên    -> hiện
  // Gần đầu trang -> luôn hiện
  // =====================================================

  const [
    showSortBar,
    setShowSortBar,
  ] =
    useState(true);


  const lastScrollYRef =
    useRef(0);


  const tickingRef =
    useRef(false);


  useEffect(() => {

    lastScrollYRef.current =
      window.scrollY;


    const handleScroll =
      () => {

        if (
          tickingRef.current
        ) {

          return;
        }


        tickingRef.current =
          true;


        window.requestAnimationFrame(
          () => {

            const currentScrollY =
              window.scrollY;


            const previousScrollY =
              lastScrollYRef.current;


            const difference =
              currentScrollY
              -
              previousScrollY;


            // =========================================
            // GẦN ĐẦU TRANG -> LUÔN HIỆN
            // =========================================

            if (
              currentScrollY <= 80
            ) {

              setShowSortBar(
                true
              );


            // =========================================
            // CUỘN XUỐNG
            // =========================================

            } else if (
              difference > 6
            ) {

              setShowSortBar(
                false
              );


            // =========================================
            // CUỘN LÊN
            // =========================================

            } else if (
              difference < -6
            ) {

              setShowSortBar(
                true
              );
            }


            lastScrollYRef.current =
              currentScrollY;


            tickingRef.current =
              false;
          }
        );
      };


    window.addEventListener(
      "scroll",
      handleScroll,
      {
        passive: true,
      }
    );


    return () => {

      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };

  }, []);


  // =====================================================
  // QUERY OBJECT
  // =====================================================

  const queryObject =
    useMemo(
      () => {

        const params = {};


        searchParams.forEach(
          (
            value,
            key
          ) => {

            if (
              value !== ""
            ) {

              params[key] =
                value;
            }
          }
        );


        params.page =
          params.page
          ??
          0;


        params.size =
          params.size
          ??
          12;


        params.sortBy =
          params.sortBy
          ??
          "createdAt";


        params.sortDir =
          params.sortDir
          ??
          "desc";


        return params;

      },
      [
        searchParams,
      ]
    );


  // =====================================================
  // LOAD FILTER OPTIONS
  // =====================================================

  useEffect(() => {

    const loadOptions =
      async () => {

        try {

          const [
            projectResponse,
            typeResponse,
          ] =
            await Promise.all([

              projectApi
                .getAll(),

              propertyTypeApi
                .getAll(),
            ]);


          setProjects(
            projectResponse.data
            ||
            []
          );


          setPropertyTypes(
            typeResponse.data
            ||
            []
          );


        } catch (
          loadError
        ) {

          console.error(
            "Không tải được bộ lọc:",
            loadError
          );
        }
      };


    loadOptions();

  }, []);


  // =====================================================
  // URL -> FILTER
  // =====================================================

  useEffect(() => {

    setFilters({

      keyword:
        searchParams.get(
          "keyword"
        )
        ||
        "",

      transactionType:
        searchParams.get(
          "transactionType"
        )
        ||
        "",

      projectId:
        searchParams.get(
          "projectId"
        )
        ||
        "",

      propertyTypeId:
        searchParams.get(
          "propertyTypeId"
        )
        ||
        "",

      minPrice:
        searchParams.get(
          "minPrice"
        )
        ||
        "",

      maxPrice:
        searchParams.get(
          "maxPrice"
        )
        ||
        "",

      minArea:
        searchParams.get(
          "minArea"
        )
        ||
        "",

      maxArea:
        searchParams.get(
          "maxArea"
        )
        ||
        "",

      bedrooms:
        searchParams.get(
          "bedrooms"
        )
        ||
        "",

      bathrooms:
        searchParams.get(
          "bathrooms"
        )
        ||
        "",

      direction:
        searchParams.get(
          "direction"
        )
        ||
        "",

      furnitureStatus:
        searchParams.get(
          "furnitureStatus"
        )
        ||
        "",

      legalStatus:
        searchParams.get(
          "legalStatus"
        )
        ||
        "",
    });


    const sortBy =
      searchParams.get(
        "sortBy"
      )
      ||
      "createdAt";


    const sortDir =
      searchParams.get(
        "sortDir"
      )
      ||
      "desc";


    setSortValue(
      `${sortBy},${sortDir}`
    );

  }, [searchParams]);


  // =====================================================
  // LOAD PROPERTIES
  // =====================================================

  useEffect(() => {

    const loadProperties =
      async () => {

        try {

          setLoading(
            true
          );


          setError(
            ""
          );


          const response =
            await propertyApi
              .search(
                queryObject
              );


          setPageData(
            response.data
          );


        } catch (
          loadError
        ) {

          console.error(
            "Không tải được bất động sản:",
            loadError
          );


          setError(
            loadError.response
              ?.data
              ?.message
            ||
            "Không thể tải bất động sản"
          );


        } finally {

          setLoading(
            false
          );
        }
      };


    loadProperties();

  }, [queryObject]);


  // =====================================================
  // FILTER CHANGE
  // =====================================================

  const handleChange =
    (
      name,
      value
    ) => {

      setFilters(
        (current) => ({

          ...current,

          [name]:
            value,
        })
      );
    };


  // =====================================================
  // SEARCH
  // =====================================================

  const handleSearch =
    () => {

      const params =
        new URLSearchParams();


      Object
        .entries(
          filters
        )
        .forEach(
          (
            [
              key,
              value,
            ]
          ) => {

            if (
              value !== ""
            ) {

              params.set(
                key,
                value
              );
            }
          }
        );


      const [
        sortBy,
        sortDir,
      ] =
        sortValue.split(
          ","
        );


      params.set(
        "sortBy",
        sortBy
      );


      params.set(
        "sortDir",
        sortDir
      );


      params.set(
        "page",
        "0"
      );


      params.set(
        "size",
        "12"
      );


      setSearchParams(
        params
      );
    };


  // =====================================================
  // RESET
  // =====================================================

  const handleReset =
    () => {

      setFilters({
        ...EMPTY_FILTERS,
      });


      setSortValue(
        "createdAt,desc"
      );


      setSearchParams({

        page:
          "0",

        size:
          "12",

        sortBy:
          "createdAt",

        sortDir:
          "desc",
      });
    };


  // =====================================================
  // SORT
  // =====================================================

  const handleSort =
    (
      value
    ) => {

      setSortValue(
        value
      );


      const [
        sortBy,
        sortDir,
      ] =
        value.split(
          ","
        );


      const params =
        new URLSearchParams(
          searchParams
        );


      params.set(
        "sortBy",
        sortBy
      );


      params.set(
        "sortDir",
        sortDir
      );


      params.set(
        "page",
        "0"
      );


      setSearchParams(
        params
      );
    };


  // =====================================================
  // PAGINATION
  // =====================================================

  const handlePage =
    (
      page
    ) => {

      const params =
        new URLSearchParams(
          searchParams
        );


      params.set(
        "page",
        String(
          page
        )
      );


      setSearchParams(
        params
      );


      setShowSortBar(
        true
      );


      window.scrollTo({

        top:
          0,

        behavior:
          "smooth",
      });
    };


  // =====================================================
  // RENDER
  // =====================================================

  return (

    <>

      <style>
        {PAGE_STYLES}
      </style>


      <main className="property-list-page">

        <div className="property-list-container">

          <div className="property-list-layout">

            {/* ===========================================
                FILTER - FIXED
            =========================================== */}

            <aside className="property-list-filter-column">

              <div className="property-list-filter-fixed">

                <PropertyFilter
                  filters={
                    filters
                  }
                  projects={
                    projects
                  }
                  propertyTypes={
                    propertyTypes
                  }
                  onChange={
                    handleChange
                  }
                  onSearch={
                    handleSearch
                  }
                  onReset={
                    handleReset
                  }
                />

              </div>

            </aside>


            {/* ===========================================
                RESULTS
            =========================================== */}

            <section className="property-list-results">

              {/* =========================================
                  SMART SORT BAR
              ========================================= */}

              <div
                className={
                  `property-list-toolbar-fixed ${
                    showSortBar
                      ? "is-visible"
                      : "is-hidden"
                  }`
                }
              >

                <div className="property-list-toolbar">

                  <div className="property-list-result-info">

                    <div className="property-list-result-icon">

                      <Building2
                        size={19}
                      />

                    </div>


                    <div>

                      <strong>

                        {
                          loading
                            ? "Đang tải..."
                            : `${pageData?.totalElements ?? 0} bất động sản`
                        }

                      </strong>


                      <span>

                        {
                          loading
                            ? "Đang tìm kiếm..."
                            : "Kết quả hiện tại"
                        }

                      </span>

                    </div>

                  </div>


                  <div className="property-list-sort">

                    <SlidersHorizontal
                      size={17}
                    />


                    <PropertySort
                      sortValue={
                        sortValue
                      }
                      onChange={
                        handleSort
                      }
                    />

                  </div>

                </div>

              </div>


              {/* =========================================
                  RESULTS BODY
              ========================================= */}

              <div className="property-list-results-body">

                {error && (

                  <div className="property-list-error">

                    {error}

                  </div>
                )}


                {
                  loading
                    ? (

                      <LoadingCards />

                    )
                    : (

                      <>

                        <PropertyGrid
                          properties={
                            pageData
                              ?.content
                            ||
                            []
                          }
                        />


                        <Pagination
                          page={
                            pageData?.page
                            ??
                            0
                          }
                          totalPages={
                            pageData
                              ?.totalPages
                            ??
                            0
                          }
                          first={
                            pageData?.first
                          }
                          last={
                            pageData?.last
                          }
                          onPageChange={
                            handlePage
                          }
                        />

                      </>
                    )
                }

              </div>

            </section>

          </div>

        </div>

      </main>

    </>
  );
}


/* =====================================================
   LOADING
===================================================== */

function LoadingCards() {

  return (

    <div className="property-grid">

      {
        Array
          .from({
            length: 6,
          })
          .map(
            (
              _,
              index
            ) => (

              <div
                className="property-loading-card"
                key={
                  index
                }
              >

                <div className="loading-image" />


                <div className="loading-body">

                  <div className="loading-line price" />

                  <div className="loading-line title" />

                  <div className="loading-line" />

                </div>

              </div>
            )
          )
      }

    </div>
  );
}


/* =====================================================
   PAGE CSS
===================================================== */

const PAGE_STYLES = `

/* =====================================================
   CONFIG
===================================================== */

.property-list-page {
  --page-max-width: 1480px;

  --page-gap: 26px;

  --filter-width: 300px;

  --fixed-top: 92px;

  width: 100%;

  min-height: 100vh;

  background: #f8fafc;

  color: #0f172a;
}


/* =====================================================
   CONTAINER
===================================================== */

.property-list-container {
  width:
    min(
      var(--page-max-width),
      calc(100% - 48px)
    );

  margin: 0 auto;

  padding:
    24px 0 60px;
}


.property-list-layout {
  display: grid;

  grid-template-columns:
    var(--filter-width)
    minmax(0, 1fr);

  gap:
    var(--page-gap);

  align-items:
    start;
}


/* =====================================================
   FILTER COLUMN
===================================================== */

.property-list-filter-column {
  min-width: 0;

  min-height: 1px;
}


/* =====================================================
   FILTER FIXED
===================================================== */

.property-list-filter-fixed {
  position: fixed;

  top:
    var(--fixed-top);

  left:
    max(
      24px,
      calc(
        (
          100vw
          -
          var(--page-max-width)
        )
        /
        2
      )
    );

  width:
    var(--filter-width);

  max-height:
    calc(
      100vh
      -
      var(--fixed-top)
      -
      20px
    );

  overflow-y: auto;

  overflow-x: hidden;

  overscroll-behavior: contain;

  z-index: 60;

  scrollbar-width: thin;

  scrollbar-color:
    #cbd5e1 transparent;
}


.property-list-filter-fixed::-webkit-scrollbar {
  width: 5px;
}


.property-list-filter-fixed::-webkit-scrollbar-track {
  background: transparent;
}


.property-list-filter-fixed::-webkit-scrollbar-thumb {
  border-radius: 999px;

  background: #cbd5e1;
}


/* =====================================================
   RESULT AREA
===================================================== */

.property-list-results {
  min-width: 0;
}


/* =====================================================
   SMART SORT TOOLBAR
===================================================== */

.property-list-toolbar-fixed {
  position: fixed;

  top:
    var(--fixed-top);

  left:
    calc(
      max(
        24px,
        calc(
          (
            100vw
            -
            var(--page-max-width)
          )
          /
          2
        )
      )
      +
      var(--filter-width)
      +
      var(--page-gap)
    );

  right:
    max(
      24px,
      calc(
        (
          100vw
          -
          var(--page-max-width)
        )
        /
        2
      )
    );

  z-index: 70;

  transform:
    translateY(0);

  opacity: 1;

  visibility: visible;

  transition:
    transform .28s
    cubic-bezier(
      .4,
      0,
      .2,
      1
    ),
    opacity .22s ease,
    visibility .22s ease;

  will-change:
    transform,
    opacity;
}


/* =====================================================
   TOOLBAR VISIBLE
===================================================== */

.property-list-toolbar-fixed.is-visible {
  transform:
    translateY(0);

  opacity: 1;

  visibility: visible;

  pointer-events: auto;
}


/* =====================================================
   TOOLBAR HIDDEN
===================================================== */

.property-list-toolbar-fixed.is-hidden {
  transform:
    translateY(
      calc(
        -100%
        -
        34px
      )
    );

  opacity: 0;

  visibility: hidden;

  pointer-events: none;
}


/* =====================================================
   TOOLBAR CARD
===================================================== */

.property-list-toolbar {
  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 20px;

  min-height: 68px;

  padding:
    11px 16px;

  box-sizing: border-box;

  border:
    1px solid #e2e8f0;

  border-radius: 16px;

  background:
    rgba(
      255,
      255,
      255,
      .98
    );

  box-shadow:
    0 10px 32px
    rgba(
      15,
      23,
      42,
      .10
    );

  backdrop-filter:
    blur(15px);
}


/* =====================================================
   RESULT INFO
===================================================== */

.property-list-result-info {
  display: flex;

  align-items: center;

  gap: 11px;

  min-width: 0;
}


.property-list-result-icon {
  display: flex;

  align-items: center;

  justify-content: center;

  width: 40px;

  height: 40px;

  flex-shrink: 0;

  border-radius: 12px;

  background: #eff6ff;

  color: #2563eb;
}


.property-list-result-info strong,
.property-list-result-info span {
  display: block;
}


.property-list-result-info strong {
  margin-bottom: 3px;

  color: #0f172a;

  font-size: 14px;

  font-weight: 800;
}


.property-list-result-info span {
  color: #94a3b8;

  font-size: 10.5px;
}


/* =====================================================
   SORT
===================================================== */

.property-list-sort {
  display: flex;

  align-items: center;

  gap: 8px;

  flex-shrink: 0;

  color: #64748b;
}


/* =====================================================
   RESULTS BODY
===================================================== */

.property-list-results-body {
  padding-top: 88px;

  min-height: 700px;
}


/* =====================================================
   ERROR
===================================================== */

.property-list-error {
  padding:
    13px 15px;

  margin-bottom:
    16px;

  border:
    1px solid #fecaca;

  border-radius: 12px;

  background: #fef2f2;

  color: #b91c1c;

  font-size: 13px;

  line-height: 1.6;
}


/* =====================================================
   LOADING CARD
===================================================== */

.property-loading-card {
  overflow: hidden;

  border:
    1px solid #e2e8f0;

  border-radius: 18px;

  background: #ffffff;

  box-shadow:
    0 4px 18px
    rgba(
      15,
      23,
      42,
      .04
    );
}


.loading-image {
  width: 100%;

  aspect-ratio:
    4 / 3;

  background:
    linear-gradient(
      90deg,
      #f1f5f9 25%,
      #e2e8f0 37%,
      #f1f5f9 63%
    );

  background-size:
    400% 100%;

  animation:
    propertyLoading
    1.25s
    ease
    infinite;
}


.loading-body {
  padding: 16px;
}


.loading-line {
  height: 10px;

  margin-bottom: 10px;

  border-radius: 999px;

  background: #e2e8f0;
}


.loading-line.price {
  width: 38%;

  height: 14px;
}


.loading-line.title {
  width: 72%;
}


@keyframes propertyLoading {

  0% {

    background-position:
      100% 0;
  }

  100% {

    background-position:
      0 0;
  }
}


/* =====================================================
   LAPTOP
===================================================== */

@media (
  max-width: 1100px
) {

  .property-list-page {

    --filter-width:
      270px;

    --page-gap:
      18px;
  }


  .property-list-container {
    width:
      calc(
        100%
        -
        32px
      );
  }


  .property-list-filter-fixed {
    left:
      16px;
  }


  .property-list-toolbar-fixed {

    left:
      calc(
        16px
        +
        var(--filter-width)
        +
        var(--page-gap)
      );

    right:
      16px;
  }
}


/* =====================================================
   TABLET
===================================================== */

@media (
  max-width: 900px
) {

  .property-list-page {
    --fixed-top: 78px;
  }


  .property-list-container {
    width:
      calc(
        100%
        -
        28px
      );

    padding-top:
      16px;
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

    top:
      var(--fixed-top);

    left: auto;

    right: auto;

    z-index: 70;

    margin-bottom: 14px;
  }


  .property-list-toolbar-fixed.is-hidden {
    transform:
      translateY(
        calc(
          -100%
          -
          90px
        )
      );

    opacity: 0;

    visibility: hidden;
  }


  .property-list-results-body {
    padding-top: 0;
  }
}


/* =====================================================
   MOBILE
===================================================== */

@media (
  max-width: 620px
) {

  .property-list-container {
    width:
      calc(
        100%
        -
        20px
      );
  }


  .property-list-toolbar {
    align-items: stretch;

    flex-direction: column;

    gap: 12px;
  }


  .property-list-sort {
    width: 100%;
  }


  .property-list-result-info {
    width: 100%;
  }
}

`;