import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  Building2,
  CalendarDays,
  ImageIcon,
  LoaderCircle,
  MapPin,
  RotateCcw,
  Search,
  UserRound,
  X,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

import {
  projectApi,
} from "../api/projectApi";

import {
  resolveImageUrl,
} from "../utils/imageUrl";


/* =====================================================
   SALE STATUS
===================================================== */

const SALE_STATUS_OPTIONS = [

  {
    value: "",
    label: "Tất cả dự án",
  },

  {
    value: "UPCOMING",
    label: "Sắp mở bán",
  },

  {
    value: "SELLING",
    label: "Đang mở bán",
  },

  {
    value: "HANDED_OVER",
    label: "Đã bàn giao",
  },
];


/* =====================================================
   MAIN PAGE
===================================================== */

export default function ProjectListPage() {

  const [
    projects,
    setProjects,
  ] =
    useState([]);


  const [
    keyword,
    setKeyword,
  ] =
    useState("");


  const [
    saleStatus,
    setSaleStatus,
  ] =
    useState("");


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


  /* ===================================================
     LOAD PROJECTS
  =================================================== */

  useEffect(
    () => {

      let mounted =
        true;


      const loadProjects =
        async () => {

          try {

            setLoading(
              true
            );


            setError(
              ""
            );


            const response =
              await projectApi
                .getAll();


            const projectList =
              Array.isArray(
                response.data
              )
                ? response.data
                : [];


            /*
             * Lấy ảnh COVER cho từng dự án.
             *
             * Nếu chưa có COVER,
             * card sẽ hiển thị placeholder.
             */

            const projectsWithCover =
              await Promise.all(

                projectList.map(
                  async (
                    project
                  ) => {

                    try {

                      const imageResponse =
                        await projectApi
                          .getImagesByType(
                            project.id,
                            "COVER"
                          );


                      const coverImages =
                        Array.isArray(
                          imageResponse.data
                        )
                          ? imageResponse.data
                          : [];


                      const primaryCover =
                        coverImages.find(
                          (image) =>
                            image.primary
                            ===
                            true
                        )
                        ||
                        coverImages[0]
                        ||
                        null;


                      return {

                        ...project,

                        coverImage:
                          primaryCover,
                      };


                    } catch (
                      imageError
                    ) {

                      console.warn(
                        `Không tải được COVER của dự án ${project.id}:`,
                        imageError
                      );


                      return {

                        ...project,

                        coverImage:
                          null,
                      };
                    }
                  }
                )
              );


            if (
              mounted
            ) {

              setProjects(
                projectsWithCover
              );
            }


          } catch (
            loadError
          ) {

            console.error(
              "Không tải được danh sách dự án:",
              loadError
            );


            if (
              mounted
            ) {

              setError(
                getErrorMessage(
                  loadError
                )
              );
            }


          } finally {

            if (
              mounted
            ) {

              setLoading(
                false
              );
            }
          }
        };


      loadProjects();


      return () => {

        mounted =
          false;
      };

    },
    []
  );


  /* ===================================================
     FILTER
  =================================================== */

  const filteredProjects =
    useMemo(
      () => {

        const normalizedKeyword =
          keyword
            .trim()
            .toLowerCase();


        return projects.filter(
          (project) => {

            const matchesKeyword =
              !normalizedKeyword
              ||
              [
                project.name,
                project.projectCode,
                project.address,
                project.developer,
                project.scaleInfo,
                project.priceInfo,
              ]
                .filter(
                  Boolean
                )
                .some(
                  (value) =>
                    String(
                      value
                    )
                      .toLowerCase()
                      .includes(
                        normalizedKeyword
                      )
                );


            const matchesSaleStatus =
              !saleStatus
              ||
              project.saleStatus
              ===
              saleStatus;


            return (
              matchesKeyword
              &&
              matchesSaleStatus
            );
          }
        );

      },
      [
        projects,
        keyword,
        saleStatus,
      ]
    );


  /* ===================================================
     RESET
  =================================================== */

  const resetFilters =
    () => {

      setKeyword(
        ""
      );


      setSaleStatus(
        ""
      );
    };


  const hasFilter =
    Boolean(
      keyword
      ||
      saleStatus
    );


  /* ===================================================
     RENDER
  =================================================== */

  return (

    <>

      <style>
        {PROJECT_LIST_STYLES}
      </style>


      <div className="vt-project-list-page">

        {/* =================================================
            SEARCH AREA
        ================================================= */}

        <section className="vt-project-search-section">

          <div className="container">

            <div className="vt-project-search-layout">

              <div className="vt-project-search-box">

                <div className="vt-project-search-icon">

                  <Search
                    size={19}
                  />

                </div>


                <input
                  type="text"
                  value={
                    keyword
                  }
                  onChange={
                    (event) =>
                      setKeyword(
                        event.target.value
                      )
                  }
                  placeholder="Tìm tên dự án, mã dự án, chủ đầu tư hoặc địa chỉ..."
                />


                {keyword && (

                  <button
                    type="button"
                    className="vt-project-search-clear"
                    onClick={
                      () =>
                        setKeyword(
                          ""
                        )
                    }
                    aria-label="Xóa từ khóa"
                  >

                    <X
                      size={15}
                    />

                  </button>
                )}

              </div>


              <div className="vt-project-search-count">

                {loading
                  ? (

                    <>

                      <LoaderCircle
                        size={14}
                        className="vt-project-spin"
                      />

                      Đang tải

                    </>

                  )
                  : (

                    <>

                      <Building2
                        size={14}
                      />

                      <strong>
                        {
                          filteredProjects.length
                        }
                      </strong>

                      <span>
                        dự án
                      </span>

                    </>
                  )
                }

              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            CONTENT
        ================================================= */}

        <section className="vt-project-list-content">

          <div className="container">

            {/* =============================================
                FILTER
            ============================================= */}

            <div className="vt-project-filter-bar">

              <div className="vt-project-status-filters">

                {SALE_STATUS_OPTIONS.map(
                  (option) => (

                    <button
                      key={
                        option.value
                        ||
                        "ALL"
                      }
                      type="button"
                      className={
                        saleStatus
                        ===
                        option.value
                          ? "active"
                          : ""
                      }
                      onClick={
                        () =>
                          setSaleStatus(
                            option.value
                          )
                      }
                    >

                      {option.label}

                    </button>
                  )
                )}

              </div>


              {hasFilter && (

                <button
                  type="button"
                  className="vt-project-reset"
                  onClick={
                    resetFilters
                  }
                >

                  <RotateCcw
                    size={14}
                  />

                  Đặt lại

                </button>
              )}

            </div>


            {/* =============================================
                ERROR
            ============================================= */}

            {error && (

              <div className="vt-project-error">

                {error}

              </div>
            )}


            {/* =============================================
                LIST
            ============================================= */}

            {loading
              ? (

                <ProjectLoading />

              )
              : filteredProjects.length
                ===
                0
                ? (

                  <ProjectEmpty
                    hasFilter={
                      hasFilter
                    }
                    onReset={
                      resetFilters
                    }
                  />

                )
                : (

                  <div className="vt-project-grid">

                    {filteredProjects.map(
                      (project) => (

                        <ProjectCard
                          key={
                            project.id
                          }
                          project={
                            project
                          }
                        />

                      )
                    )}

                  </div>
                )
            }

          </div>

        </section>

      </div>

    </>
  );
}


/* =====================================================
   PROJECT CARD
===================================================== */

function ProjectCard({
  project,
}) {

  const coverUrl =
    resolveImageUrl(
      project.coverImage
        ?.imageUrl
    );


  return (

    <Link
      to={
        `/projects/${project.slug}`
      }
      className="vt-project-card"
    >

      {/* ===============================================
          IMAGE
      =============================================== */}

      <div className="vt-project-card-image">

        {coverUrl
          ? (

            <img
              src={
                coverUrl
              }
              alt={
                project.coverImage
                  ?.altText
                ||
                project.name
                ||
                "Ảnh dự án"
              }
              loading="lazy"
            />

          )
          : (

            <div className="vt-project-card-placeholder">

              <div className="vt-project-placeholder-icon">

                <Building2
                  size={34}
                />

              </div>

              <span>
                Chưa có ảnh đại diện
              </span>

            </div>
          )
        }


        <div className="vt-project-card-overlay" />


        <SaleStatusBadge
          status={
            project.saleStatus
          }
        />


        {project.projectCode && (

          <span className="vt-project-card-code">

            {
              project.projectCode
            }

          </span>
        )}

      </div>


      {/* ===============================================
          BODY
      =============================================== */}

      <div className="vt-project-card-body">

        <div className="vt-project-card-top">

          <span>
            DỰ ÁN
          </span>


          {project.status
            ===
            "ACTIVE"
            && (

              <div className="vt-project-online">

                <span />

                Đang hiển thị

              </div>
            )
          }

        </div>


        <h3>

          {
            project.name
          }

        </h3>


        {/* ADDRESS */}

        {project.address && (

          <ProjectInfoRow
            icon={
              <MapPin
                size={15}
              />
            }
          >

            {
              project.address
            }

          </ProjectInfoRow>
        )}


        {/* DEVELOPER */}

        {project.developer && (

          <ProjectInfoRow
            icon={
              <UserRound
                size={15}
              />
            }
          >

            Chủ đầu tư:{" "}

            <strong>

              {
                project.developer
              }

            </strong>

          </ProjectInfoRow>
        )}


        {/* HANDOVER */}

        {project.handoverYear && (

          <ProjectInfoRow
            icon={
              <CalendarDays
                size={15}
              />
            }
          >

            Bàn giao:{" "}

            <strong>

              {
                project.handoverYear
              }

            </strong>

          </ProjectInfoRow>
        )}


        {/* =============================================
            SCALE + PRICE
        ============================================= */}

        {(project.scaleInfo
          ||
          project.priceInfo)
          && (

            <div className="vt-project-card-summary">

              {project.scaleInfo && (

                <div>

                  <span>
                    Quy mô
                  </span>

                  <strong>

                    {
                      project.scaleInfo
                    }

                  </strong>

                </div>
              )}


              {project.priceInfo && (

                <div className="price">

                  <span>
                    Giá
                  </span>

                  <strong>

                    {
                      project.priceInfo
                    }

                  </strong>

                </div>
              )}

            </div>
          )
        }


        {/* =============================================
            AMENITIES
        ============================================= */}

        {Array.isArray(
          project.amenities
        )
          &&
          project.amenities.length
          >
          0
          && (

            <div className="vt-project-card-amenities">

              {project.amenities
                .slice(
                  0,
                  3
                )
                .map(
                  (amenity) => (

                    <span
                      key={
                        amenity.id
                      }
                    >

                      {
                        amenity.name
                      }

                    </span>
                  )
                )
              }


              {project.amenities.length
                >
                3
                && (

                  <span className="more">

                    +
                    {
                      project.amenities.length
                      -
                      3
                    }

                  </span>
                )
              }

            </div>
          )
        }


        {/* =============================================
            FOOTER
        ============================================= */}

        <div className="vt-project-card-footer">

          <span>
            Xem chi tiết dự án
          </span>


          <div>

            <ArrowRight
              size={16}
            />

          </div>

        </div>

      </div>

    </Link>
  );
}


/* =====================================================
   INFO ROW
===================================================== */

function ProjectInfoRow({
  icon,
  children,
}) {

  return (

    <div className="vt-project-info-row">

      <span className="vt-project-info-icon">

        {icon}

      </span>


      <span>

        {children}

      </span>

    </div>
  );
}


/* =====================================================
   SALE STATUS BADGE
===================================================== */

function SaleStatusBadge({
  status,
}) {

  const config = {

    UPCOMING: {
      label:
        "Sắp mở bán",

      className:
        "upcoming",
    },

    SELLING: {
      label:
        "Đang mở bán",

      className:
        "selling",
    },

    HANDED_OVER: {
      label:
        "Đã bàn giao",

      className:
        "handed-over",
    },
  };


  const current =
    config[
      status
    ]
    ||
    config.UPCOMING;


  return (

    <span
      className={
        `vt-project-sale-status ${current.className}`
      }
    >

      <i />

      {
        current.label
      }

    </span>
  );
}


/* =====================================================
   LOADING
===================================================== */

function ProjectLoading() {

  return (

    <div className="vt-project-grid">

      {Array
        .from({
          length:
            6,
        })
        .map(
          (
            _,
            index
          ) => (

            <div
              className="vt-project-skeleton"
              key={
                index
              }
            >

              <div className="vt-project-skeleton-image">

                <LoaderCircle
                  size={22}
                  className="vt-project-spin"
                />

              </div>


              <div className="vt-project-skeleton-body">

                <div className="vt-project-skeleton-line small" />

                <div className="vt-project-skeleton-line title" />

                <div className="vt-project-skeleton-line" />

                <div className="vt-project-skeleton-line short" />

              </div>

            </div>
          )
        )
      }

    </div>
  );
}


/* =====================================================
   EMPTY
===================================================== */

function ProjectEmpty({
  hasFilter,
  onReset,
}) {

  return (

    <div className="vt-project-empty">

      <div className="vt-project-empty-icon">

        <ImageIcon
          size={29}
        />

      </div>


      <h3>

        {
          hasFilter
            ? "Không tìm thấy dự án phù hợp"
            : "Chưa có dự án"
        }

      </h3>


      <p>

        {
          hasFilter
            ? "Hãy thử thay đổi từ khóa hoặc trạng thái dự án."
            : "Hiện tại chưa có dự án nào được hiển thị trên website."
        }

      </p>


      {hasFilter && (

        <button
          type="button"
          onClick={
            onReset
          }
        >

          <RotateCcw
            size={15}
          />

          Đặt lại bộ lọc

        </button>
      )}

    </div>
  );
}


/* =====================================================
   ERROR MESSAGE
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


  return (
    error?.message
    ||
    "Không thể tải danh sách dự án."
  );
}


/* =====================================================
   STYLES
===================================================== */

const PROJECT_LIST_STYLES = `

.vt-project-list-page {
  --project-red:
    #d71920;

  --project-red-dark:
    #b10e15;

  --project-red-deep:
    #951016;

  --project-red-soft:
    #fff1f2;

  --project-red-softer:
    #fff8f8;

  --project-dark:
    #242424;

  --project-text:
    #565656;

  --project-muted:
    #8a8a8a;

  --project-border:
    #e9e9e9;

  min-height:
    100vh;

  background:
    #fafafa;
}


/* =====================================================
   SEARCH SECTION
===================================================== */

.vt-project-search-section {
  padding:
    30px 0 22px;

  background:
    #ffffff;

  border-bottom:
    1px solid
    #eeeeee;
}


.vt-project-search-layout {
  display:
    grid;

  grid-template-columns:
    minmax(
      0,
      1fr
    )
    auto;

  align-items:
    center;

  gap:
    13px;
}


/* =====================================================
   SEARCH BOX
===================================================== */

.vt-project-search-box {
  position:
    relative;

  min-height:
    58px;

  display:
    flex;

  align-items:
    center;

  gap:
    12px;

  padding:
    0 12px;

  border:
    1px solid
    #e5e5e5;

  border-radius:
    15px;

  background:
    #ffffff;

  box-shadow:
    0 8px 28px
    rgba(
      45,
      25,
      25,
      .055
    );

  transition:
    border-color .2s ease,
    box-shadow .2s ease,
    transform .2s ease;
}


.vt-project-search-box:focus-within {
  border-color:
    rgba(
      215,
      25,
      32,
      .52
    );

  box-shadow:
    0 10px 32px
    rgba(
      215,
      25,
      32,
      .08
    );
}


.vt-project-search-icon {
  width:
    38px;

  height:
    38px;

  flex-shrink:
    0;

  display:
    grid;

  place-items:
    center;

  border-radius:
    10px;

  background:
    var(--project-red-soft);

  color:
    var(--project-red);
}


.vt-project-search-box input {
  width:
    100%;

  min-width:
    0;

  height:
    56px;

  padding:
    0;

  border:
    0 !important;

  outline:
    0 !important;

  background:
    transparent !important;

  color:
    #333333;

  font-family:
    inherit;

  font-size:
    11px;

  font-weight:
    600;

  box-shadow:
    none !important;
}


.vt-project-search-box input::placeholder {
  color:
    #a1a1a1;

  font-weight:
    500;
}


.vt-project-search-clear {
  width:
    34px;

  height:
    34px;

  flex-shrink:
    0;

  display:
    grid;

  place-items:
    center;

  padding:
    0;

  border:
    0;

  border-radius:
    9px;

  outline:
    none;

  background:
    #f6f6f6;

  color:
    #888888;

  cursor:
    pointer;

  transition:
    .2s ease;
}


.vt-project-search-clear:hover {
  background:
    var(--project-red-soft);

  color:
    var(--project-red);
}


/* =====================================================
   RESULT COUNT
===================================================== */

.vt-project-search-count {
  min-height:
    58px;

  display:
    inline-flex;

  align-items:
    center;

  justify-content:
    center;

  gap:
    6px;

  padding:
    0 18px;

  border:
    1px solid
    #efd6d8;

  border-radius:
    15px;

  background:
    var(--project-red-softer);

  color:
    #777777;

  font-size:
    9px;

  white-space:
    nowrap;
}


.vt-project-search-count > svg {
  color:
    var(--project-red);
}


.vt-project-search-count strong {
  color:
    var(--project-red);

  font-size:
    13px;

  font-weight:
    900;
}


/* =====================================================
   CONTENT
===================================================== */

.vt-project-list-content {
  padding:
    20px 0 70px;
}


/* =====================================================
   FILTER
===================================================== */

.vt-project-filter-bar {
  display:
    flex;

  align-items:
    center;

  justify-content:
    space-between;

  gap:
    14px;

  margin-bottom:
    22px;

  padding:
    8px;

  border:
    1px solid
    #e9e9e9;

  border-radius:
    14px;

  background:
    #ffffff;

  box-shadow:
    0 6px 20px
    rgba(
      35,
      25,
      25,
      .035
    );
}


.vt-project-status-filters {
  display:
    flex;

  align-items:
    center;

  flex-wrap:
    wrap;

  gap:
    5px;
}


.vt-project-status-filters button {
  min-height:
    38px;

  padding:
    0 14px;

  border:
    1px solid
    transparent;

  border-radius:
    10px;

  outline:
    none;

  background:
    transparent;

  color:
    #777777;

  font-family:
    inherit;

  font-size:
    9px;

  font-weight:
    750;

  cursor:
    pointer;

  transition:
    color .18s ease,
    background .18s ease,
    border-color .18s ease,
    box-shadow .18s ease;
}


.vt-project-status-filters button:hover {
  background:
    #fff7f7;

  color:
    var(--project-red);
}


.vt-project-status-filters button.active {
  border-color:
    var(--project-red);

  background:
    var(--project-red);

  color:
    #ffffff;

  box-shadow:
    0 6px 16px
    rgba(
      215,
      25,
      32,
      .17
    );
}


.vt-project-reset {
  min-height:
    38px;

  flex-shrink:
    0;

  display:
    inline-flex;

  align-items:
    center;

  justify-content:
    center;

  gap:
    6px;

  padding:
    0 12px;

  border:
    1px solid
    #efcecf;

  border-radius:
    10px;

  background:
    #ffffff;

  color:
    var(--project-red);

  font-family:
    inherit;

  font-size:
    8px;

  font-weight:
    800;

  cursor:
    pointer;

  transition:
    .18s ease;
}


.vt-project-reset:hover {
  border-color:
    var(--project-red);

  background:
    var(--project-red-soft);
}


/* =====================================================
   GRID
===================================================== */

.vt-project-grid {
  display:
    grid;

  grid-template-columns:
    repeat(
      3,
      minmax(
        0,
        1fr
      )
    );

  gap:
    21px;
}


/* =====================================================
   PROJECT CARD
===================================================== */

.vt-project-card {
  min-width:
    0;

  overflow:
    hidden;

  display:
    flex;

  flex-direction:
    column;

  border:
    1px solid
    #e8e8e8;

  border-radius:
    18px;

  background:
    #ffffff;

  color:
    inherit;

  text-decoration:
    none;

  box-shadow:
    0 8px 26px
    rgba(
      45,
      25,
      25,
      .045
    );

  transition:
    transform .25s ease,
    border-color .25s ease,
    box-shadow .25s ease;
}


.vt-project-card:hover {
  transform:
    translateY(-5px);

  border-color:
    rgba(
      215,
      25,
      32,
      .42
    );

  box-shadow:
    0 20px 45px
    rgba(
      80,
      25,
      28,
      .11
    );
}


/* =====================================================
   IMAGE
===================================================== */

.vt-project-card-image {
  position:
    relative;

  height:
    220px;

  overflow:
    hidden;

  background:
    #f2f2f2;
}


.vt-project-card-image > img {
  width:
    100%;

  height:
    100%;

  display:
    block;

  object-fit:
    cover;

  transition:
    transform .45s ease;
}


.vt-project-card:hover
.vt-project-card-image > img {
  transform:
    scale(1.045);
}


.vt-project-card-placeholder {
  width:
    100%;

  height:
    100%;

  display:
    flex;

  flex-direction:
    column;

  align-items:
    center;

  justify-content:
    center;

  gap:
    10px;

  background:
    linear-gradient(
      145deg,
      #fff8f8,
      #f5f5f5
    );

  color:
    #a1a1a1;
}


.vt-project-placeholder-icon {
  width:
    60px;

  height:
    60px;

  display:
    grid;

  place-items:
    center;

  border:
    1px solid
    #efd2d3;

  border-radius:
    16px;

  background:
    #ffffff;

  color:
    var(--project-red);
}


.vt-project-card-placeholder span {
  font-size:
    8px;

  font-weight:
    700;
}


.vt-project-card-overlay {
  position:
    absolute;

  inset:
    0;

  pointer-events:
    none;

  background:
    linear-gradient(
      to bottom,
      rgba(
        20,
        20,
        20,
        .02
      )
      45%,
      rgba(
        20,
        20,
        20,
        .18
      )
      100%
    );
}


/* =====================================================
   SALE STATUS
===================================================== */

.vt-project-sale-status {
  position:
    absolute;

  z-index:
    3;

  left:
    13px;

  top:
    13px;

  min-height:
    29px;

  display:
    inline-flex;

  align-items:
    center;

  gap:
    6px;

  padding:
    0 10px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .55
    );

  border-radius:
    999px;

  backdrop-filter:
    blur(9px);

  font-size:
    8px;

  font-weight:
    850;

  box-shadow:
    0 5px 15px
    rgba(
      20,
      20,
      20,
      .10
    );
}


.vt-project-sale-status i {
  width:
    6px;

  height:
    6px;

  flex-shrink:
    0;

  border-radius:
    50%;

  background:
    currentColor;
}


/* SẮP MỞ BÁN */

.vt-project-sale-status.upcoming {
  background:
    rgba(
      255,
      255,
      255,
      .95
    );

  color:
    var(--project-red);
}


/* ĐANG MỞ BÁN */

.vt-project-sale-status.selling {
  border-color:
    rgba(
      215,
      25,
      32,
      .75
    );

  background:
    rgba(
      215,
      25,
      32,
      .94
    );

  color:
    #ffffff;
}


/* ĐÃ BÀN GIAO */

.vt-project-sale-status.handed-over {
  background:
    rgba(
      72,
      72,
      72,
      .88
    );

  color:
    #ffffff;
}


/* =====================================================
   PROJECT CODE
===================================================== */

.vt-project-card-code {
  position:
    absolute;

  z-index:
    3;

  right:
    13px;

  top:
    13px;

  padding:
    7px 9px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .28
    );

  border-radius:
    999px;

  background:
    rgba(
      25,
      25,
      25,
      .66
    );

  color:
    #ffffff;

  font-size:
    7px;

  font-weight:
    850;

  letter-spacing:
    .5px;

  backdrop-filter:
    blur(7px);
}


/* =====================================================
   CARD BODY
===================================================== */

.vt-project-card-body {
  flex:
    1;

  display:
    flex;

  flex-direction:
    column;

  padding:
    18px;
}


.vt-project-card-top {
  min-height:
    19px;

  display:
    flex;

  align-items:
    center;

  justify-content:
    space-between;

  gap:
    8px;
}


.vt-project-card-top > span {
  color:
    var(--project-red);

  font-size:
    7px;

  font-weight:
    900;

  letter-spacing:
    1.2px;
}


.vt-project-online {
  display:
    inline-flex;

  align-items:
    center;

  gap:
    5px;

  color:
    #8a8a8a;

  font-size:
    7px;

  font-weight:
    700;
}


.vt-project-online > span {
  width:
    6px;

  height:
    6px;

  border-radius:
    50%;

  background:
    var(--project-red);

  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .09
    );
}


.vt-project-card h3 {
  margin:
    8px 0 14px;

  color:
    #2d2d2d;

  font-size:
    17px;

  font-weight:
    850;

  line-height:
    1.35;

  letter-spacing:
    -.018em;

  transition:
    color .18s ease;
}


.vt-project-card:hover h3 {
  color:
    var(--project-red);
}


/* =====================================================
   INFO ROWS
===================================================== */

.vt-project-info-row {
  display:
    flex;

  align-items:
    flex-start;

  gap:
    8px;

  margin-top:
    8px;

  color:
    #777777;

  font-size:
    9px;

  line-height:
    1.55;
}


.vt-project-info-row > span:last-child {
  min-width:
    0;
}


.vt-project-info-row strong {
  color:
    #515151;

  font-weight:
    800;
}


.vt-project-info-icon {
  flex-shrink:
    0;

  display:
    inline-flex;

  margin-top:
    1px;

  color:
    var(--project-red);
}


/* =====================================================
   SCALE + PRICE
===================================================== */

.vt-project-card-summary {
  display:
    grid;

  grid-template-columns:
    repeat(
      2,
      minmax(
        0,
        1fr
      )
    );

  gap:
    8px;

  margin-top:
    15px;

  padding-top:
    14px;

  border-top:
    1px solid
    #eeeeee;
}


.vt-project-card-summary > div {
  min-width:
    0;

  padding:
    10px;

  border:
    1px solid
    #eeeeee;

  border-radius:
    10px;

  background:
    #fafafa;
}


.vt-project-card-summary > div.price {
  border-color:
    #f0d9da;

  background:
    var(--project-red-softer);
}


.vt-project-card-summary span {
  display:
    block;

  color:
    #999999;

  font-size:
    7px;

  font-weight:
    800;

  text-transform:
    uppercase;

  letter-spacing:
    .55px;
}


.vt-project-card-summary strong {
  overflow:
    hidden;

  display:
    -webkit-box;

  margin-top:
    4px;

  color:
    #4e4e4e;

  font-size:
    8.5px;

  font-weight:
    800;

  line-height:
    1.5;

  -webkit-line-clamp:
    2;

  -webkit-box-orient:
    vertical;
}


.vt-project-card-summary > div.price strong {
  color:
    var(--project-red);
}


/* =====================================================
   AMENITIES
===================================================== */

.vt-project-card-amenities {
  display:
    flex;

  flex-wrap:
    wrap;

  gap:
    5px;

  margin-top:
    12px;
}


.vt-project-card-amenities span {
  padding:
    5px 8px;

  border:
    1px solid
    #ededed;

  border-radius:
    999px;

  background:
    #ffffff;

  color:
    #797979;

  font-size:
    7px;

  font-weight:
    700;
}


.vt-project-card-amenities span.more {
  border-color:
    #efced0;

  background:
    var(--project-red-soft);

  color:
    var(--project-red);
}


/* =====================================================
   FOOTER
===================================================== */

.vt-project-card-footer {
  display:
    flex;

  align-items:
    center;

  justify-content:
    space-between;

  gap:
    12px;

  margin-top:
    auto;

  padding-top:
    16px;
}


.vt-project-card-footer > span {
  color:
    var(--project-red);

  font-size:
    9px;

  font-weight:
    850;
}


.vt-project-card-footer > div {
  width:
    34px;

  height:
    34px;

  flex-shrink:
    0;

  display:
    grid;

  place-items:
    center;

  border:
    1px solid
    #efced0;

  border-radius:
    50%;

  background:
    var(--project-red-soft);

  color:
    var(--project-red);

  transition:
    transform .2s ease,
    background .2s ease,
    color .2s ease,
    border-color .2s ease;
}


.vt-project-card:hover
.vt-project-card-footer > div {
  transform:
    translateX(3px);

  border-color:
    var(--project-red);

  background:
    var(--project-red);

  color:
    #ffffff;
}


/* =====================================================
   EMPTY
===================================================== */

.vt-project-empty {
  min-height:
    350px;

  display:
    flex;

  flex-direction:
    column;

  align-items:
    center;

  justify-content:
    center;

  padding:
    32px;

  border:
    1px dashed
    #e7cfd0;

  border-radius:
    18px;

  background:
    #ffffff;

  text-align:
    center;
}


.vt-project-empty-icon {
  width:
    62px;

  height:
    62px;

  display:
    grid;

  place-items:
    center;

  border-radius:
    17px;

  background:
    var(--project-red-soft);

  color:
    var(--project-red);
}


.vt-project-empty h3 {
  margin:
    14px 0 5px;

  color:
    #383838;

  font-size:
    14px;
}


.vt-project-empty p {
  max-width:
    420px;

  margin:
    0;

  color:
    #8c8c8c;

  font-size:
    9px;

  line-height:
    1.65;
}


.vt-project-empty button {
  min-height:
    39px;

  display:
    inline-flex;

  align-items:
    center;

  gap:
    6px;

  margin-top:
    15px;

  padding:
    0 13px;

  border:
    1px solid
    #efc9cb;

  border-radius:
    9px;

  background:
    var(--project-red-soft);

  color:
    var(--project-red);

  font-family:
    inherit;

  font-size:
    8px;

  font-weight:
    800;

  cursor:
    pointer;
}


/* =====================================================
   ERROR
===================================================== */

.vt-project-error {
  margin-bottom:
    18px;

  padding:
    12px 14px;

  border:
    1px solid
    #fecaca;

  border-radius:
    10px;

  background:
    #fff5f5;

  color:
    #b42318;

  font-size:
    9px;
}


/* =====================================================
   SKELETON
===================================================== */

.vt-project-skeleton {
  overflow:
    hidden;

  border:
    1px solid
    #e8e8e8;

  border-radius:
    18px;

  background:
    #ffffff;
}


.vt-project-skeleton-image {
  height:
    220px;

  display:
    grid;

  place-items:
    center;

  background:
    linear-gradient(
      135deg,
      #f5f5f5,
      #fff3f3
    );

  color:
    var(--project-red);
}


.vt-project-skeleton-body {
  padding:
    18px;
}


.vt-project-skeleton-line {
  height:
    9px;

  margin-top:
    10px;

  border-radius:
    999px;

  background:
    #eeeeee;
}


.vt-project-skeleton-line.small {
  width:
    25%;
}


.vt-project-skeleton-line.title {
  width:
    70%;

  height:
    14px;

  background:
    #e8e8e8;
}


.vt-project-skeleton-line.short {
  width:
    47%;
}


.vt-project-spin {
  animation:
    vtProjectSpin
    .8s
    linear
    infinite;
}


@keyframes vtProjectSpin {

  to {
    transform:
      rotate(360deg);
  }
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width: 1050px
) {

  .vt-project-grid {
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
  max-width: 760px
) {

  .vt-project-search-section {
    padding:
      20px 0 16px;
  }


  .vt-project-search-layout {
    grid-template-columns:
      1fr;
  }


  .vt-project-search-count {
    width:
      fit-content;

    min-height:
      40px;

    padding:
      0 12px;
  }


  .vt-project-filter-bar {
    align-items:
      stretch;

    flex-direction:
      column;
  }


  .vt-project-status-filters {
    width:
      100%;
  }


  .vt-project-status-filters button {
    flex:
      1;

    white-space:
      nowrap;
  }


  .vt-project-reset {
    width:
      100%;
  }
}


@media (
  max-width: 620px
) {

  .vt-project-grid {
    grid-template-columns:
      1fr;
  }


  .vt-project-search-box {
    min-height:
      52px;
  }


  .vt-project-search-box input {
    height:
      50px;

    font-size:
      10px;
  }


  .vt-project-card-image {
    height:
      215px;
  }


  .vt-project-status-filters {
    display:
      grid;

    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }


  .vt-project-status-filters button {
    width:
      100%;
  }
}


@media (
  max-width: 420px
) {

  .vt-project-search-icon {
    width:
      35px;

    height:
      35px;
  }


  .vt-project-search-box {
    gap:
      8px;

    padding:
      0 9px;
  }


  .vt-project-search-box input {
    font-size:
      9px;
  }


  .vt-project-card-body {
    padding:
      16px;
  }


  .vt-project-card-summary {
    grid-template-columns:
      1fr;
  }
}

`;