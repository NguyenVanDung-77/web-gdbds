import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  BadgeDollarSign,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ExternalLink,
  Layers3,
  LoaderCircle,
  MapPin,
  Maximize2,
  MessageCircle,
  UserRound,
  X,
} from "lucide-react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  projectApi,
} from "../api/projectApi";

import {
  propertyApi,
} from "../api/propertyApi";

import PropertyGrid
  from "../components/property/PropertyGrid";

import {
  resolveImageUrl,
} from "../utils/imageUrl";


/* =====================================================
   PROJECT DETAIL
===================================================== */

export default function ProjectDetailPage() {

  const {
    slug,
  } =
    useParams();


  const [
    project,
    setProject,
  ] =
    useState(null);


  const [
    images,
    setImages,
  ] =
    useState([]);


  const [
    projectProperties,
    setProjectProperties,
  ] =
    useState([]);


  const [
    totalProperties,
    setTotalProperties,
  ] =
    useState(0);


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
    previewImage,
    setPreviewImage,
  ] =
    useState(null);


  /* ===================================================
     LOAD DATA
  =================================================== */

  useEffect(
    () => {

      let mounted =
        true;


      const loadProject =
        async () => {

          try {

            setLoading(
              true
            );


            setError(
              ""
            );


            const projectResponse =
              await projectApi
                .getBySlug(
                  slug
                );


            const projectData =
              projectResponse.data;


            if (
              !projectData?.id
            ) {

              throw new Error(
                "Không tìm thấy dự án"
              );
            }


            if (
              mounted
            ) {

              setProject(
                projectData
              );
            }


            const [
              imageResult,
              propertyResult,
            ] =
              await Promise.allSettled([

                projectApi
                  .getImages(
                    projectData.id
                  ),

                propertyApi
                  .search({

                    projectId:
                      projectData.id,

                    page:
                      0,

                    size:
                      6,

                    sortBy:
                      "createdAt",

                    sortDir:
                      "desc",
                  }),
              ]);


            if (
              mounted
              &&
              imageResult.status
              ===
              "fulfilled"
            ) {

              const imageData =
                Array.isArray(
                  imageResult.value.data
                )
                  ? imageResult.value.data
                  : [];


              setImages(

                imageData
                  .map(
                    (image) => ({

                      ...image,

                      imageType:
                        image.imageType
                        ||
                        "GALLERY",

                      sortOrder:
                        image.sortOrder
                        ??
                        0,

                      primary:
                        Boolean(
                          image.primary
                        ),
                    })
                  )
                  .sort(
                    (a, b) =>
                      Number(
                        a.sortOrder
                        ||
                        0
                      )
                      -
                      Number(
                        b.sortOrder
                        ||
                        0
                      )
                  )
              );
            }


            if (
              mounted
              &&
              propertyResult.status
              ===
              "fulfilled"
            ) {

              const propertyData =
                propertyResult
                  .value
                  .data;


              setProjectProperties(

                Array.isArray(
                  propertyData?.content
                )
                  ? propertyData.content
                  : []
              );


              setTotalProperties(

                Number(
                  propertyData
                    ?.totalElements
                  ||
                  0
                )
              );
            }


          } catch (
            loadError
          ) {

            console.error(
              "Không tải được dự án:",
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


      loadProject();


      window.scrollTo({
        top:
          0,

        behavior:
          "auto",
      });


      return () => {

        mounted =
          false;
      };

    },
    [
      slug,
    ]
  );


  /* ===================================================
     IMAGE GROUPS
  =================================================== */

  const imageGroups =
    useMemo(
      () => {

        const groups = {

          COVER: [],

          OVERVIEW: [],

          FLOOR_PLAN: [],

          GALLERY: [],
        };


        images.forEach(
          (image) => {

            const type =
              image.imageType
              ||
              "GALLERY";


            if (
              groups[type]
            ) {

              groups[type]
                .push(
                  image
                );


            } else {

              groups.GALLERY
                .push(
                  image
                );
            }
          }
        );


        return groups;

      },
      [
        images,
      ]
    );


  /* ===================================================
     HERO IMAGE
  =================================================== */

  const heroImage =
    useMemo(
      () => {

        return (
          imageGroups.COVER
            .find(
              (image) =>
                image.primary
            )
          ||
          imageGroups.COVER[0]
          ||
          imageGroups.OVERVIEW[0]
          ||
          imageGroups.GALLERY[0]
          ||
          null
        );

      },
      [
        imageGroups,
      ]
    );


  const hasOverview =
    Boolean(
      project?.description
      ||
      imageGroups.OVERVIEW.length
    );


  const hasFloorPlan =
    Boolean(
      project?.floorPlanInfo
      ||
      imageGroups.FLOOR_PLAN.length
    );


  const hasScalePrice =
    Boolean(
      project?.scaleInfo
      ||
      project?.priceInfo
    );


  const hasAmenities =
    Array.isArray(
      project?.amenities
    )
    &&
    project.amenities.length
    >
    0;


  const hasGallery =
    imageGroups.GALLERY.length
    >
    0;


  /* ===================================================
     MODAL KEYBOARD
  =================================================== */

  useEffect(
    () => {

      if (
        !previewImage
      ) {

        return undefined;
      }


      const handleKeyDown =
        (event) => {

          if (
            event.key
            ===
            "Escape"
          ) {

            setPreviewImage(
              null
            );
          }
        };


      window.addEventListener(
        "keydown",
        handleKeyDown
      );


      return () => {

        window.removeEventListener(
          "keydown",
          handleKeyDown
        );
      };

    },
    [
      previewImage,
    ]
  );


  /* ===================================================
     LOADING
  =================================================== */

  if (
    loading
  ) {

    return (

      <>

        <style>
          {PROJECT_DETAIL_STYLES}
        </style>


        <div className="pl-loading">

          <LoaderCircle
            size={34}
            className="pl-spin"
          />


          <strong>
            Đang tải thông tin dự án...
          </strong>

        </div>

      </>
    );
  }


  /* ===================================================
     ERROR
  =================================================== */

  if (
    error
    ||
    !project
  ) {

    return (

      <>

        <style>
          {PROJECT_DETAIL_STYLES}
        </style>


        <section className="pl-error-page">

          <div className="pl-container">

            <div className="pl-error-card">

              <Building2
                size={42}
              />


              <h1>
                Không tìm thấy dự án
              </h1>


              <p>

                {
                  error
                  ||
                  "Dự án không tồn tại hoặc hiện không được hiển thị."
                }

              </p>


              <Link
                to="/projects"
              >

                <ChevronLeft
                  size={16}
                />

                Quay lại danh sách dự án

              </Link>

            </div>

          </div>

        </section>

      </>
    );
  }


  /* ===================================================
     PAGE
  =================================================== */

  return (

    <>

      <style>
        {PROJECT_DETAIL_STYLES}
      </style>


      <div className="pl-page">

        {/* =================================================
            HERO
        ================================================= */}

        <section className="pl-hero">

          <div className="pl-hero-media">

            {heroImage
              ? (

                <img
                  src={
                    resolveImageUrl(
                      heroImage.imageUrl
                    )
                  }
                  alt={
                    project.name
                  }
                />

              )
              : (

                <div className="pl-hero-placeholder">

                  <Building2
                    size={86}
                  />

                  <span>
                    Chưa có ảnh đại diện
                  </span>

                </div>
              )
            }


            <div className="pl-hero-overlay" />

          </div>


          <div className="pl-container pl-hero-inner">

            <div className="pl-hero-top">

              <Link
                to="/projects"
                className="pl-back"
              >

                <ChevronLeft
                  size={16}
                />

                Tất cả dự án

              </Link>


              <div className="pl-hero-badges">

                <SaleStatusBadge
                  status={
                    project.saleStatus
                  }
                />


                {project.projectCode && (

                  <span className="pl-project-code">

                    {
                      project.projectCode
                    }

                  </span>
                )}

              </div>

            </div>


            <div className="pl-hero-content">

              <span className="pl-hero-eyebrow">
                DỰ ÁN BẤT ĐỘNG SẢN
              </span>


              <h1>

                {
                  project.name
                }

              </h1>


              {project.address && (

                <div className="pl-hero-address">

                  <MapPin
                    size={18}
                  />

                  <span>

                    {
                      project.address
                    }

                  </span>

                </div>
              )}


              <div className="pl-hero-actions">

                {hasOverview && (

                  <a
                    href="#tong-quan"
                    className="pl-button pl-button-primary"
                  >

                    Khám phá dự án

                    <ArrowRight
                      size={17}
                    />

                  </a>
                )}


                <Link
                  to={
                    `/properties?projectId=${project.id}`
                  }
                  className="pl-button pl-button-glass"
                >

                  Xem BĐS đang có

                  <ExternalLink
                    size={16}
                  />

                </Link>

              </div>

            </div>


            {heroImage && (

              <button
                type="button"
                className="pl-hero-zoom"
                onClick={
                  () =>
                    setPreviewImage(
                      heroImage
                    )
                }
                aria-label="Xem ảnh dự án"
              >

                <Maximize2
                  size={19}
                />

              </button>
            )}

          </div>

        </section>


        {/* =================================================
            QUICK FACTS
        ================================================= */}

        <section className="pl-quick-section">

          <div className="pl-container">

            <div className="pl-quick-grid">

              <QuickInfo
                icon={
                  <UserRound
                    size={21}
                  />
                }
                label="Chủ đầu tư"
                value={
                  project.developer
                  ||
                  "Đang cập nhật"
                }
              />


              <QuickInfo
                icon={
                  <CalendarDays
                    size={21}
                  />
                }
                label="Bàn giao"
                value={
                  project.handoverYear
                  ||
                  "Đang cập nhật"
                }
              />


              <QuickInfo
                icon={
                  <Building2
                    size={21}
                  />
                }
                label="BĐS đang có"
                value={
                  `${totalProperties} sản phẩm`
                }
              />


              <QuickInfo
                icon={
                  <MapPin
                    size={21}
                  />
                }
                label="Khu vực"
                value={
                  project.address
                  ||
                  "Đang cập nhật"
                }
              />

            </div>

          </div>

        </section>


        {/* =================================================
            LANDING NAVIGATION
        ================================================= */}

        <div className="pl-nav-wrap">

          <div className="pl-container">

            <nav className="pl-nav">

              {hasOverview && (

                <a href="#tong-quan">
                  Tổng quan
                </a>
              )}


              {hasScalePrice && (

                <a href="#quy-mo-gia">
                  Quy mô & Giá
                </a>
              )}


              {hasFloorPlan && (

                <a href="#mat-bang">
                  Mặt bằng
                </a>
              )}


              {hasAmenities && (

                <a href="#tien-ich">
                  Tiện ích
                </a>
              )}


              {hasGallery && (

                <a href="#thu-vien">
                  Hình ảnh
                </a>
              )}


              {projectMapCoordinates(project) && (
                <a href="#vi-tri-du-an">
                  Vị trí
                </a>
              )}

              <a href="#bat-dong-san">
                BĐS dự án
              </a>


              <a
                href="#tu-van"
                className="pl-nav-cta"
              >
                Nhận tư vấn
              </a>

            </nav>

          </div>

        </div>


        {/* =================================================
    OVERVIEW
================================================= */}

{hasOverview && (

  <section
    id="tong-quan"
    className="pl-section pl-overview"
  >

    <div className="pl-container">

      <SectionHeading
        eyebrow="01 — TỔNG QUAN"
        title="Tổng quan dự án"
        description="Khám phá những thông tin nổi bật, định hướng phát triển và không gian của dự án."
      />


      <div
        className={
          imageGroups.OVERVIEW.length
          >
          0
            ? "pl-overview-layout"
            : "pl-overview-layout text-only"
        }
      >

        {project.description && (

          <div className="pl-overview-copy">

            <p>
              {
                project.description
              }
            </p>

          </div>
        )}


        {imageGroups.OVERVIEW.length
          >
          0
          && (

            <LandingImageCollage
              images={
                imageGroups.OVERVIEW
              }
              onPreview={
                setPreviewImage
              }
              projectName={
                project.name
              }
            />
          )
        }

      </div>

    </div>

  </section>
)}


        {/* =================================================
            SCALE + PRICE
        ================================================= */}

        {hasScalePrice && (

          <section
            id="quy-mo-gia"
            className="pl-scale-section"
          >

            <div className="pl-container">

              <div className="pl-scale-heading">

                <div>

                  <span>
                    02 — THÔNG TIN NỔI BẬT
                  </span>

                  <h2>
                    Quy mô & Giá
                  </h2>

                </div>


                <p>
                  Những thông tin quan trọng giúp bạn nhanh chóng nắm được quy mô phát triển và mức giá tham khảo của dự án.
                </p>

              </div>


              <div className="pl-scale-grid">

                {project.scaleInfo && (

                  <div className="pl-scale-card">

                    <div className="pl-scale-icon">

                      <Layers3
                        size={25}
                      />

                    </div>


                    <div>

                      <span>
                        QUY MÔ DỰ ÁN
                      </span>

                      <p>

                        {
                          project.scaleInfo
                        }

                      </p>

                    </div>

                  </div>
                )}


                {project.priceInfo && (

                  <div className="pl-scale-card pl-price-card">

                    <div className="pl-scale-icon">

                      <BadgeDollarSign
                        size={26}
                      />

                    </div>


                    <div>

                      <span>
                        GIÁ THAM KHẢO
                      </span>

                      <p>

                        {
                          project.priceInfo
                        }

                      </p>

                    </div>

                  </div>
                )}

              </div>

            </div>

          </section>
        )}


        {/* =================================================
            FLOOR PLAN
        ================================================= */}

        {hasFloorPlan && (

          <section
            id="mat-bang"
            className="pl-section pl-floor-section"
          >

            <div className="pl-container">

              <SectionHeading
                eyebrow="03 — MẶT BẰNG"
                title="Mặt bằng dự án"
                description="Bố trí tổng thể và không gian được quy hoạch nhằm tối ưu trải nghiệm sử dụng."
              />


              {project.floorPlanInfo && (

              <div className="pl-floor-copy">

                <p>
                  {
                    project.floorPlanInfo
                  }
                </p>

              </div>
            )}


              {imageGroups.FLOOR_PLAN.length
                >
                0
                && (

                  <ProjectImageGallery
                    images={
                      imageGroups.FLOOR_PLAN
                    }
                    onPreview={
                      setPreviewImage
                    }
                    contain
                    projectName={
                      project.name
                    }
                    large
                  />
                )
              }

            </div>

          </section>
        )}


        {/* =================================================
            AMENITIES
        ================================================= */}

        {hasAmenities && (

          <section
            id="tien-ich"
            className="pl-section pl-amenity-section"
          >

            <div className="pl-container">

              <SectionHeading
                eyebrow="04 — TIỆN ÍCH"
                title="Tiện ích dự án"
                description="Hệ thống tiện ích được quy hoạch nhằm mang đến trải nghiệm sống đầy đủ và thuận tiện."
              />


              <div className="pl-amenity-grid">

                {project.amenities.map(
                  (
                    amenity,
                    index
                  ) => (

                    <div
                      key={
                        amenity.id
                      }
                      className="pl-amenity-card"
                    >

                      <span className="pl-amenity-number">

                        {
                          String(
                            index
                            +
                            1
                          )
                            .padStart(
                              2,
                              "0"
                            )
                        }

                      </span>


                      <div className="pl-amenity-icon">

                        <CheckCircle2
                          size={20}
                        />

                      </div>


                      <strong>

                        {
                          amenity.name
                        }

                      </strong>

                    </div>
                  )
                )}

              </div>

            </div>

          </section>
        )}


        {/* =================================================
            GALLERY
        ================================================= */}

        {hasGallery && (

          <section
            id="thu-vien"
            className="pl-gallery-section"
          >

            <div className="pl-container">

              <SectionHeading
                eyebrow="05 — HÌNH ẢNH"
                title="Không gian dự án"
                description="Khám phá thêm hình ảnh thực tế và những góc nhìn nổi bật của dự án."
                light
              />


              <ProjectImageGallery
                images={
                  imageGroups.GALLERY
                }
                onPreview={
                  setPreviewImage
                }
                projectName={
                  project.name
                }
                dark
              />

            </div>

          </section>
        )}


        


          {/* =========================================
              GOOGLE MAPS - VỊ TRÍ DỰ ÁN
          ========================================= */}

          <ProjectGoogleMap project={project} />

        {/* =================================================
            CONSULTANT CTA
        ================================================= */}

        <section
          id="tu-van"
          className="pl-consult-section"
        >

          <div className="pl-container">

            <div className="pl-consult-card">

              <div className="pl-consult-decoration one" />

              <div className="pl-consult-decoration two" />


              <div className="pl-consult-content">

                <div className="pl-consult-icon">

                  <MessageCircle
                    size={25}
                  />

                </div>


                <span>
                  TƯ VẤN DỰ ÁN
                </span>


                <h2>
                  Cần thêm thông tin về{" "}
                  <em>

                    {
                      project.name
                    }

                  </em>
                  ?
                </h2>


                <p>
                  Kết nối với chuyên viên để được hỗ trợ thông tin dự án, mức giá và các bất động sản đang được phân phối.
                </p>


                <div className="pl-consult-actions">

                  <Link
                    to={
                      `/consultants?project=${encodeURIComponent(
                        project.slug
                        ||
                        ""
                      )}`
                    }
                    className="pl-consult-primary"
                  >

                    Chọn chuyên viên tư vấn

                    <ArrowRight
                      size={18}
                    />

                  </Link>


                  <Link
                    to={
                      `/properties?projectId=${project.id}`
                    }
                    className="pl-consult-secondary"
                  >

                    Xem BĐS dự án

                    <ExternalLink
                      size={16}
                    />

                  </Link>

                </div>

              </div>


              <div className="pl-consult-side">

                <span>
                  DỰ ÁN
                </span>


                <strong>

                  {
                    project.name
                  }

                </strong>


                {project.address && (

                  <p>

                    <MapPin
                      size={16}
                    />

                    {
                      project.address
                    }

                  </p>
                )}

              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            PROPERTIES
        ================================================= */}

        <section
          id="bat-dong-san"
          className="pl-properties-section"
        >

          <div className="pl-container">

            <div className="pl-properties-heading">

              <div>

                <span>
                  BẤT ĐỘNG SẢN NỔI BẬT
                </span>


                <h2>
                  Sản phẩm thuộc{" "}
                  {
                    project.name
                  }
                </h2>


                <p>

                  Hiện có{" "}

                  <strong>

                    {
                      totalProperties
                    }

                  </strong>

                  {" "}bất động sản đang được hiển thị thuộc dự án này.

                </p>

              </div>


              {totalProperties
                >
                0
                && (

                  <Link
                    to={
                      `/properties?projectId=${project.id}`
                    }
                    className="pl-view-all"
                  >

                    Xem tất cả

                    <ArrowRight
                      size={17}
                    />

                  </Link>
                )
              }

            </div>


            {projectProperties.length
              >
              0
              ? (

                <PropertyGrid
                  properties={
                    projectProperties
                  }
                />

              )
              : (

                <div className="pl-no-properties">

                  <div>

                    <Building2
                      size={30}
                    />

                  </div>


                  <h3>
                    Chưa có bất động sản
                  </h3>


                  <p>
                    Hiện chưa có bất động sản nào được gắn với dự án này.
                  </p>

                </div>
              )
            }

          </div>

        </section>

      </div>


      {/* =================================================
          IMAGE PREVIEW
      ================================================= */}

      {previewImage && (

        <div
          className="pl-modal"
          onMouseDown={
            (event) => {

              if (
                event.target
                ===
                event.currentTarget
              ) {

                setPreviewImage(
                  null
                );
              }
            }
          }
        >

          <button
            type="button"
            className="pl-modal-close"
            onClick={
              () =>
                setPreviewImage(
                  null
                )
            }
            aria-label="Đóng ảnh"
          >

            <X
              size={22}
            />

          </button>


          <div className="pl-modal-content">

            <img
              src={
                resolveImageUrl(
                  previewImage.imageUrl
                )
              }
              alt={
                project.name
              }
            />

          </div>

        </div>
      )}

    </>
  );
}



/* =====================================================
   GOOGLE MAPS - VỊ TRÍ DỰ ÁN

   - Lấy tọa độ được Agent lưu.
   - Kiểm tra tính hợp lệ của tọa độ.
   - Không cần Google Maps API Key.
   - Không có tọa độ thì không hiển thị bản đồ.
   - Giữ nguyên tất cả chức năng hiện tại.
===================================================== */

function projectMapCoordinates(project) {
  if (
    project?.latitude == null ||
    project?.longitude == null
  ) {
    return null;
  }

  if (
    String(project.latitude).trim() === "" ||
    String(project.longitude).trim() === ""
  ) {
    return null;
  }

  const lat = Number(project.latitude);
  const lng = Number(project.longitude);

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng)
  ) {
    return null;
  }

  if (
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }

  return { lat, lng };
}

/* =====================================================
   COMPONENT BẢN ĐỒ GOOGLE MAPS
===================================================== */

function ProjectGoogleMap({ project }) {
  const coords = projectMapCoordinates(project);

  if (!coords) {
    return null;
  }

  const query = `${coords.lat},${coords.lng}`;

  const embedUrl =
    `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`;

  const openUrl =
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

  return (
    <section
      id="vi-tri-du-an"
      className="pl-gmap-section"
    >
      <style>{`
        .pl-gmap-section {
          scroll-margin-top: 100px;
          padding: 72px 0;
          background: #f8f9fa;
        }

        .pl-gmap-card {
          border-radius: 19px;
          overflow: hidden;
          background: #fff;
          border: 1px solid #e8ebef;
          box-shadow: 0 14px 35px rgba(22, 30, 50, .06);
        }

        .pl-gmap-top {
          display: flex;
          justify-content: space-between;
          gap: 18px;
          align-items: center;
          padding: 20px 23px;
        }

        .pl-gmap-address {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .pl-gmap-address > svg {
          flex-shrink: 0;
          color: #d71920;
        }

        .pl-gmap-address strong {
          display: block;
          color: #26313d;
          font-size: 16px;
        }

        .pl-gmap-address span {
          display: block;
          color: #717a86;
          font-size: 13px;
          margin-top: 4px;
        }

        .pl-gmap-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 16px;
          border-radius: 10px;
          background: #d71920;
          color: #fff !important;
          text-decoration: none;
          font-weight: 750;
          font-size: 13px;
          white-space: nowrap;
        }

        .pl-gmap-link:hover {
          background: #a90d15;
        }

        .pl-gmap-frame {
          width: 100%;
          height: 430px;
          border: 0;
          display: block;
          background: #f3f4f6;
        }

        .pl-gmap-bottom {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          padding: 12px 23px;
          color: #727983;
          font-size: 12px;
        }

        @media (max-width: 650px) {
          .pl-gmap-section {
            padding: 45px 0;
          }

          .pl-gmap-top {
            padding: 16px;
            align-items: stretch;
            flex-direction: column;
          }

          .pl-gmap-frame {
            height: 310px;
          }

          .pl-gmap-link {
            width: 100%;
          }

          .pl-gmap-bottom {
            padding: 12px 16px;
          }
        }
      `}</style>

      <div className="pl-container">
        <SectionHeading
          eyebrow="VỊ TRÍ DỰ ÁN"
          title="Vị trí trên Google Maps"
          description="Xem vị trí dự án theo tọa độ đã được cung cấp."
        />

        <div className="pl-gmap-card">
          <div className="pl-gmap-top">

            <div className="pl-gmap-address">
              <MapPin size={20} />

              <div>
                <strong>
                  {project.name}
                </strong>

                <span>
                  {project.address || "Vị trí dự án"}
                </span>
              </div>
            </div>

            <a
              href={openUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pl-gmap-link"
            >
              Mở Google Maps

              <ExternalLink size={17} />
            </a>

          </div>

          <iframe
            className="pl-gmap-frame"
            title={`Bản đồ vị trí dự án ${project.name}`}
            src={embedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />

          <div className="pl-gmap-bottom">
            <span>
              Vĩ độ: {coords.lat.toFixed(7)}
            </span>

            <span>
              Kinh độ: {coords.lng.toFixed(7)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}


/* =====================================================
   QUICK INFO
===================================================== */

function QuickInfo({
  icon,
  label,
  value,
}) {

  return (

    <div className="pl-quick-card">

      <div className="pl-quick-icon">
        {icon}
      </div>


      <div>

        <span>
          {label}
        </span>


        <strong>
          {value}
        </strong>

      </div>

    </div>
  );
}


/* =====================================================
   SECTION HEADING
===================================================== */

function SectionHeading({
  eyebrow,
  title,
  description,
  light = false,
}) {

  return (

    <div
      className={
        light
          ? "pl-section-heading light"
          : "pl-section-heading"
      }
    >

      <span>
        {eyebrow}
      </span>


      <div>

        <h2>
          {title}
        </h2>


        {description && (

          <p>
            {description}
          </p>
        )}

      </div>

    </div>
  );
}


/* =====================================================
   OVERVIEW COLLAGE
===================================================== */

function LandingImageCollage({
  images,
  onPreview,
  projectName,
}) {

  const visibleImages =
    images.slice(
      0,
      3
    );


  return (

    <div
      className={
        visibleImages.length
        ===
        1
          ? "pl-overview-images single"
          : "pl-overview-images"
      }
    >

      {visibleImages.map(
        (
          image,
          index
        ) => (

          <button
            key={
              image.id
              ||
              index
            }
            type="button"
            className={
              index
              ===
              0
                ? "pl-overview-image main"
                : "pl-overview-image"
            }
            onClick={
              () =>
                onPreview(
                  image
                )
            }
          >

            <img
              src={
                resolveImageUrl(
                  image.imageUrl
                )
              }
              alt={
                `${projectName} - tổng quan ${index + 1}`
              }
              loading="lazy"
            />


            <span>

              <Maximize2
                size={18}
              />

            </span>

          </button>
        )
      )}

    </div>
  );
}


/* =====================================================
   IMAGE GALLERY
===================================================== */

function ProjectImageGallery({
  images,
  onPreview,
  contain = false,
  projectName,
  large = false,
  dark = false,
}) {

  if (
    !images?.length
  ) {

    return null;
  }


  return (

    <div
      className={
        [
          "pl-image-grid",

          images.length
          ===
          1
            ? "single"
            : "",

          large
            ? "large"
            : "",

          dark
            ? "dark"
            : "",
        ]
          .filter(
            Boolean
          )
          .join(
            " "
          )
      }
    >

      {images.map(
        (
          image,
          index
        ) => (

          <button
            key={
              image.id
              ||
              index
            }
            type="button"
            className={
              contain
                ? "pl-gallery-image contain"
                : "pl-gallery-image"
            }
            onClick={
              () =>
                onPreview(
                  image
                )
            }
            aria-label={
              `Xem ảnh ${index + 1} của ${projectName || "dự án"}`
            }
          >

            <img
              src={
                resolveImageUrl(
                  image.imageUrl
                )
              }
              alt={
                `${projectName || "Dự án"} - ảnh ${index + 1}`
              }
              loading="lazy"
            />


            <div className="pl-gallery-overlay">

              <Maximize2
                size={19}
              />

            </div>

          </button>
        )
      )}

    </div>
  );
}


/* =====================================================
   PROJECT FACT
===================================================== */

function ProjectFact({
  label,
  value,
  highlighted = false,
  full = false,
}) {

  return (

    <div
      className={
        [
          "pl-fact",

          highlighted
            ? "highlighted"
            : "",

          full
            ? "full"
            : "",
        ]
          .filter(
            Boolean
          )
          .join(
            " "
          )
      }
    >

      <span>
        {label}
      </span>


      <strong>
        {value}
      </strong>

    </div>
  );
}


/* =====================================================
   SALE STATUS
===================================================== */

function SaleStatusBadge({
  status,
  light = false,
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
        [
          "pl-status",

          current.className,

          light
            ? "light"
            : "",
        ]
          .filter(
            Boolean
          )
          .join(
            " "
          )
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
   ERROR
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
    "Không tìm thấy dự án."
  );
}


/* =====================================================
   STYLES
===================================================== */

const PROJECT_DETAIL_STYLES = `

.pl-page {
  --pl-red: #d71920;
  --pl-red-dark: #ad0d14;
  --pl-red-deep: #87080e;
  --pl-red-soft: #fff1f2;
  --pl-red-softer: #fff8f8;
  --pl-black: #202020;
  --pl-text: #555555;
  --pl-muted: #898989;
  --pl-border: #e9e9e9;

  min-height: 100vh;
  overflow-x: hidden;
  background: #ffffff;
  color: var(--pl-text);
}


.pl-container {
  width: min(
    1200px,
    calc(100% - 40px)
  );

  margin: 0 auto;
}


/* =====================================================
   HERO
===================================================== */

.pl-hero {
  position: relative;

  min-height: min(
    760px,
    calc(100vh - 60px)
  );

  overflow: hidden;

  background: #1d1d1d;
}


.pl-hero-media {
  position: absolute;
  inset: 0;
}


.pl-hero-media > img {
  width: 100%;
  height: 100%;

  display: block;

  object-fit: cover;

  transform: scale(1.01);
}


.pl-hero-placeholder {
  width: 100%;
  height: 100%;

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  gap: 14px;

  background:
    linear-gradient(
      135deg,
      #5e1115,
      #1c1c1c
    );

  color: rgba(255,255,255,.75);
}


.pl-hero-placeholder span {
  font-size: 12px;
  font-weight: 750;
}


.pl-hero-overlay {
  position: absolute;

  inset: 0;

  background:
    linear-gradient(
      90deg,
      rgba(18,18,18,.78) 0%,
      rgba(18,18,18,.51) 38%,
      rgba(18,18,18,.18) 72%,
      rgba(18,18,18,.12) 100%
    ),
    linear-gradient(
      to top,
      rgba(15,15,15,.62),
      transparent 55%
    );
}


.pl-hero-inner {
  position: relative;

  z-index: 3;

  min-height: min(
    760px,
    calc(100vh - 60px)
  );

  display: flex;
  flex-direction: column;

  justify-content: space-between;

  padding-top: 27px;
  padding-bottom: 75px;
}


.pl-hero-top {
  display: flex;

  align-items: center;
  justify-content: space-between;

  gap: 20px;
}


.pl-back {
  display: inline-flex;

  align-items: center;

  gap: 6px;

  color: rgba(255,255,255,.82);

  font-size: 11px;
  font-weight: 750;

  text-decoration: none;

  transition: color .2s ease;
}


.pl-back:hover {
  color: #ffffff;
}


.pl-hero-badges {
  display: flex;

  align-items: center;

  gap: 8px;
}


.pl-project-code {
  min-height: 31px;

  display: inline-flex;

  align-items: center;

  padding: 0 11px;

  border: 1px solid rgba(255,255,255,.25);

  border-radius: 999px;

  background: rgba(30,30,30,.42);

  color: #ffffff;

  font-size: 9px;
  font-weight: 850;

  letter-spacing: .06em;

  backdrop-filter: blur(9px);
}


.pl-status {
  width: fit-content;

  min-height: 31px;

  display: inline-flex;

  align-items: center;

  gap: 7px;

  padding: 0 11px;

  border: 1px solid rgba(255,255,255,.38);

  border-radius: 999px;

  background: rgba(255,255,255,.92);

  color: var(--pl-red);

  font-size: 9px;
  font-weight: 850;

  box-shadow: 0 7px 20px rgba(0,0,0,.11);

  backdrop-filter: blur(8px);
}


.pl-status i {
  width: 6px;
  height: 6px;

  flex-shrink: 0;

  border-radius: 50%;

  background: currentColor;
}


.pl-status.selling {
  border-color: var(--pl-red);

  background: var(--pl-red);

  color: #ffffff;
}


.pl-status.handed-over {
  border-color: rgba(255,255,255,.35);

  background: rgba(36,36,36,.82);

  color: #ffffff;
}


.pl-status.light {
  border-color: #efcacc;

  background: #ffffff;

  color: var(--pl-red);

  box-shadow: none;
}


.pl-status.light.selling {
  background: var(--pl-red);

  color: #ffffff;
}


.pl-hero-content {
  max-width: 850px;
}


.pl-hero-eyebrow {
  display: block;

  margin-bottom: 13px;

  color: #ffb9bc;

  font-size: 10px;
  font-weight: 900;

  letter-spacing: .18em;
}


.pl-hero-content h1 {
  max-width: 900px;

  margin: 0;

  color: #ffffff;

  font-size:
    clamp(
      40px,
      5.4vw,
      72px
    );

  font-weight: 850;

  line-height: 1.04;

  letter-spacing: -.045em;

  text-wrap: balance;
}


.pl-hero-address {
  display: flex;

  align-items: flex-start;

  gap: 8px;

  max-width: 700px;

  margin-top: 20px;

  color: rgba(255,255,255,.82);

  font-size: 13px;

  line-height: 1.6;
}


.pl-hero-address svg {
  flex-shrink: 0;

  margin-top: 1px;

  color: #ff565c;
}


.pl-hero-actions {
  display: flex;

  flex-wrap: wrap;

  gap: 10px;

  margin-top: 28px;
}


.pl-button {
  min-height: 48px;

  display: inline-flex;

  align-items: center;
  justify-content: center;

  gap: 8px;

  padding: 0 18px;

  border-radius: 11px;

  font-size: 10px;
  font-weight: 850;

  text-decoration: none;

  transition:
    transform .2s ease,
    box-shadow .2s ease,
    background .2s ease;
}


.pl-button-primary {
  background: var(--pl-red);

  color: #ffffff;

  box-shadow:
    0 12px 30px
    rgba(215,25,32,.28);
}


.pl-button-primary:hover {
  transform: translateY(-2px);

  background: var(--pl-red-dark);

  color: #ffffff;
}


.pl-button-glass {
  border:
    1px solid
    rgba(255,255,255,.38);

  background:
    rgba(255,255,255,.11);

  color: #ffffff;

  backdrop-filter: blur(8px);
}


.pl-button-glass:hover {
  transform: translateY(-2px);

  background:
    rgba(255,255,255,.18);

  color: #ffffff;
}


.pl-hero-zoom {
  position: absolute;

  right: 0;
  bottom: 75px;

  width: 48px;
  height: 48px;

  display: grid;

  place-items: center;

  border:
    1px solid
    rgba(255,255,255,.32);

  border-radius: 12px;

  background:
    rgba(20,20,20,.38);

  color: #ffffff;

  cursor: pointer;

  backdrop-filter: blur(8px);

  transition:
    transform .2s ease,
    background .2s ease;
}


.pl-hero-zoom:hover {
  transform: scale(1.05);

  background:
    rgba(215,25,32,.8);
}


/* =====================================================
   QUICK INFO
===================================================== */

.pl-quick-section {
  position: relative;

  z-index: 8;

  margin-top: -37px;
}


.pl-quick-grid {
  display: grid;

  grid-template-columns:
    repeat(
      4,
      minmax(
        0,
        1fr
      )
    );

  overflow: hidden;

  border:
    1px solid
    #e7e7e7;

  border-radius: 17px;

  background: #ffffff;

  box-shadow:
    0 18px 48px
    rgba(50,25,25,.10);
}


.pl-quick-card {
  min-width: 0;

  display: flex;

  align-items: center;

  gap: 12px;

  min-height: 94px;

  padding: 18px;

  border-right:
    1px solid
    #eeeeee;
}


.pl-quick-card:last-child {
  border-right: 0;
}


.pl-quick-icon {
  width: 42px;
  height: 42px;

  flex-shrink: 0;

  display: grid;

  place-items: center;

  border-radius: 11px;

  background: var(--pl-red-soft);

  color: var(--pl-red);
}


.pl-quick-card span {
  display: block;

  color: #9a9a9a;

  font-size: 7.5px;
  font-weight: 850;

  text-transform: uppercase;

  letter-spacing: .07em;
}


.pl-quick-card strong {
  overflow: hidden;

  display: -webkit-box;

  margin-top: 5px;

  color: #373737;

  font-size: 11px;
  font-weight: 800;

  line-height: 1.45;

  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}


/* =====================================================
   LANDING NAV
===================================================== */

.pl-nav-wrap {
  position: sticky;

  z-index: 40;

  top: 0;

  margin-top: 28px;

  border-top:
    1px solid
    #eeeeee;

  border-bottom:
    1px solid
    #eeeeee;

  background:
    rgba(255,255,255,.95);

  backdrop-filter:
    blur(12px);
}


.pl-nav {
  min-height: 62px;

  display: flex;

  align-items: center;

  gap: 5px;

  overflow-x: auto;

  scrollbar-width: none;
}


.pl-nav::-webkit-scrollbar {
  display: none;
}


.pl-nav a {
  min-height: 38px;

  display: inline-flex;

  align-items: center;

  justify-content: center;

  flex-shrink: 0;

  padding: 0 12px;

  border-radius: 9px;

  color: #626262;

  font-size: 9px;
  font-weight: 800;

  text-decoration: none;

  transition:
    background .18s ease,
    color .18s ease;
}


.pl-nav a:hover {
  background: var(--pl-red-soft);

  color: var(--pl-red);
}


.pl-nav a.pl-nav-cta {
  margin-left: auto;

  padding-left: 15px;
  padding-right: 15px;

  background: var(--pl-red);

  color: #ffffff;
}


.pl-nav a.pl-nav-cta:hover {
  background: var(--pl-red-dark);

  color: #ffffff;
}


/* =====================================================
   COMMON SECTION
===================================================== */

.pl-section {
  scroll-margin-top: 80px;

  padding:
    92px 0;
}


.pl-section-heading {
  display: grid;

  grid-template-columns:
    190px
    minmax(
      0,
      1fr
    );

  gap: 35px;

  align-items: start;

  margin-bottom: 42px;
}


.pl-section-heading > span {
  padding-top: 8px;

  color: var(--pl-red);

  font-size: 8px;
  font-weight: 900;

  letter-spacing: .14em;
}


.pl-section-heading h2 {
  margin: 0;

  color: #262626;

  font-size:
    clamp(
      29px,
      3.6vw,
      45px
    );

  font-weight: 850;

  line-height: 1.12;

  letter-spacing: -.035em;
}


.pl-section-heading p {
  max-width: 650px;

  margin:
    11px 0 0;

  color: #868686;

  font-size: 11px;

  line-height: 1.75;
}


.pl-section-heading.light h2 {
  color: #ffffff;
}


.pl-section-heading.light p {
  color:
    rgba(255,255,255,.58);
}


.pl-section-heading.light > span {
  color: #ff777c;
}


/* =====================================================
   OVERVIEW
===================================================== */

.pl-overview {
  background: #ffffff;
}


/* =====================================================
   OVERVIEW LAYOUT
===================================================== */

.pl-overview-layout {
  display: grid;

  grid-template-columns:
    minmax(
      0,
      .85fr
    )
    minmax(
      0,
      1.15fr
    );

  gap: 55px;

  /*
   * Quan trọng:
   * Text và ảnh đều bắt đầu từ phía trên.
   */
  align-items: start !important;
}


.pl-overview-layout.text-only {
  grid-template-columns: 1fr;
}


/* =====================================================
   OVERVIEW TEXT
===================================================== */

.pl-overview-copy {
  min-width: 0;

  width: 100%;

  /*
   * Không dùng flex để tránh text bị căn giữa.
   */
  display: block !important;

  /*
   * Luôn bắt đầu từ phía trên.
   */
  align-self: start !important;

  /*
   * Không tạo khoảng trống đẩy text vào giữa.
   */
  padding: 0 !important;

  margin: 0;

  border: 0;

  outline: 0;

  background: transparent;

  box-shadow: none;

  text-align: left;
}


/*
 * Không còn đường đỏ / đường trang trí
 * ở bên cạnh phần text.
 */
.pl-overview-copy::before,
.pl-overview-copy::after {
  display: none !important;

  content: none !important;
}


/* =====================================================
   DESCRIPTION TEXT
===================================================== */

.pl-overview-copy > p {
  width: 100%;

  max-width: none;

  margin: 0;

  padding: 0;

  border: 0;

  color: #484848;

  /*
   * Kích thước dễ đọc hơn cho landing page.
   */
  font-size: 14px;

  font-weight: 450;

  line-height: 2;

  letter-spacing: -.005em;

  /*
   * Nội dung luôn bắt đầu từ bên trái.
   */
  text-align: left;

  /*
   * Giữ xuống dòng do Agent nhập,
   * đồng thời đoạn dài vẫn tự xuống hàng.
   */
  white-space: pre-line;

  overflow-wrap: break-word;

  word-wrap: break-word;

  word-break: normal;
}


/* =====================================================
   OVERVIEW IMAGES
===================================================== */

.pl-overview-images {
  display: grid;

  grid-template-columns:
    1.35fr
    .65fr;

  grid-template-rows:
    repeat(
      2,
      minmax(
        0,
        1fr
      )
    );

  gap: 10px;

  min-height: 520px;

  align-self: start;
}


.pl-overview-images.single {
  grid-template-columns: 1fr;

  grid-template-rows: 1fr;
}


.pl-overview-image {
  position: relative;

  overflow: hidden;

  padding: 0;

  border: 0;

  outline: 0;

  border-radius: 15px;

  background: #f2f2f2;

  cursor: pointer;
}


.pl-overview-image.main {
  grid-row:
    1 / 3;
}


.pl-overview-image > img {
  width: 100%;

  height: 100%;

  display: block;

  object-fit: cover;

  transition:
    transform .35s ease;
}


.pl-overview-image:hover > img {
  transform:
    scale(1.035);
}


.pl-overview-image > span {
  position: absolute;

  right: 12px;

  bottom: 12px;

  width: 37px;

  height: 37px;

  display: grid;

  place-items: center;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .35
    );

  border-radius: 10px;

  background:
    rgba(
      25,
      25,
      25,
      .46
    );

  color: #ffffff;

  backdrop-filter:
    blur(7px);
}


/* =====================================================
   TABLET
===================================================== */

@media (
  max-width: 1050px
) {

  .pl-overview-layout {
    grid-template-columns: 1fr;

    gap: 30px;

    align-items: start !important;
  }


  .pl-overview-copy {
    width: 100%;

    padding: 0 !important;

    align-self: start !important;
  }


  .pl-overview-copy > p {
    width: 100%;

    max-width: none;

    text-align: left;
  }


  .pl-overview-images {
    min-height: 470px;
  }
}


/* =====================================================
   MOBILE
===================================================== */

@media (
  max-width: 620px
) {

  .pl-overview-layout {
    gap: 23px;

    align-items: start !important;
  }


  .pl-overview-copy {
    width: 100%;

    padding: 0 !important;

    margin: 0;

    align-self: start !important;
  }


  .pl-overview-copy > p {
    width: 100%;

    max-width: none;

    margin: 0;

    padding: 0;

    font-size: 11px;

    line-height: 1.9;

    text-align: left;

    white-space: pre-line;

    overflow-wrap: break-word;

    word-break: normal;
  }


  .pl-overview-images {
    grid-template-columns: 1fr;

    grid-template-rows: auto;

    min-height: auto;
  }


  .pl-overview-image,
  .pl-overview-image.main {
    grid-row: auto;

    aspect-ratio: 16 / 10;
  }
}


/* =====================================================
   SCALE & PRICE
===================================================== */

.pl-scale-section {
  scroll-margin-top: 80px;

  padding:
    90px 0;

  background:
    linear-gradient(
      135deg,
      #bd1118,
      #d71920 55%,
      #9f0b11
    );

  color: #ffffff;
}


.pl-scale-heading {
  display: grid;

  grid-template-columns:
    minmax(
      0,
      1fr
    )
    minmax(
      300px,
      .7fr
    );

  gap: 50px;

  align-items: end;

  margin-bottom: 37px;
}


.pl-scale-heading span {
  color:
    rgba(255,255,255,.68);

  font-size: 8px;
  font-weight: 900;

  letter-spacing: .15em;
}


.pl-scale-heading h2 {
  margin:
    8px 0 0;

  color: #ffffff;

  font-size:
    clamp(
      31px,
      4vw,
      48px
    );

  line-height: 1.12;

  letter-spacing: -.035em;
}


.pl-scale-heading > p {
  margin: 0;

  color:
    rgba(255,255,255,.7);

  font-size: 11px;

  line-height: 1.75;
}


.pl-scale-grid {
  display: grid;

  grid-template-columns:
    repeat(
      2,
      minmax(
        0,
        1fr
      )
    );

  gap: 14px;
}


.pl-scale-card {
  min-height: 210px;

  display: grid;

  grid-template-columns:
    54px
    minmax(
      0,
      1fr
    );

  gap: 17px;

  align-items: start;

  padding: 27px;

  border:
    1px solid
    rgba(255,255,255,.22);

  border-radius: 17px;

  background:
    rgba(255,255,255,.10);

  backdrop-filter: blur(8px);
}


.pl-price-card {
  background:
    rgba(255,255,255,.95);

  color: #333333;
}


.pl-scale-icon {
  width: 54px;
  height: 54px;

  display: grid;

  place-items: center;

  border-radius: 14px;

  background:
    rgba(255,255,255,.15);

  color: #ffffff;
}


.pl-price-card
.pl-scale-icon {
  background: var(--pl-red-soft);

  color: var(--pl-red);
}


.pl-scale-card span {
  display: block;

  margin-top: 4px;

  color:
    rgba(255,255,255,.65);

  font-size: 8px;
  font-weight: 900;

  letter-spacing: .12em;
}


.pl-price-card span {
  color: var(--pl-red);
}


.pl-scale-card p {
  margin:
    12px 0 0;

  color: #ffffff;

  font-size: 15px;
  font-weight: 650;

  line-height: 1.8;

  white-space: pre-line;
}


.pl-price-card p {
  color: #454545;
}


/* =====================================================
   FLOOR PLAN
===================================================== */

.pl-floor-section {
  background: #fafafa;
}


/* =====================================================
   FLOOR PLAN TEXT
===================================================== */

.pl-floor-copy {
  width: 100%;

  max-width: none;

  display: block;

  align-self: start;

  margin:
    0 0 32px;

  padding: 0;

  border: 0;

  outline: 0;

  border-radius: 0;

  background: transparent;

  box-shadow: none;

  text-align: left;
}


/*
 * Không còn icon cũ bên cạnh text.
 */
.pl-floor-copy-icon {
  display: none !important;
}


/*
 * Nội dung mặt bằng bắt đầu từ
 * góc trên bên trái và tự xuống hàng.
 */
.pl-floor-copy p {
  width: 100%;

  max-width: none;

  margin: 0;

  padding: 0;

  border: 0;

  color: #484848;

  font-size: 14px;

  font-weight: 450;

  line-height: 2;

  letter-spacing: -.005em;

  text-align: left;

  white-space: pre-line;

  overflow-wrap: break-word;

  word-wrap: break-word;

  word-break: normal;
}


/* =====================================================
   TABLET
===================================================== */

@media (
  max-width: 1050px
) {

  .pl-floor-copy {
    width: 100%;

    margin-bottom: 27px;

    padding: 0;
  }


  .pl-floor-copy p {
    width: 100%;

    max-width: none;

    text-align: left;
  }
}


/* =====================================================
   MOBILE
===================================================== */

@media (
  max-width: 620px
) {

  .pl-floor-copy {
    width: 100%;

    margin:
      0 0 23px;

    padding: 0;
  }


  .pl-floor-copy p {
    width: 100%;

    max-width: none;

    margin: 0;

    padding: 0;

    font-size: 11px;

    line-height: 1.9;

    text-align: left;

    white-space: pre-line;

    overflow-wrap: break-word;

    word-break: normal;
  }
}


/* =====================================================
   IMAGE GALLERY
===================================================== */

.pl-image-grid {
  display: grid;

  grid-template-columns:
    repeat(
      2,
      minmax(
        0,
        1fr
      )
    );

  gap: 12px;
}


.pl-image-grid.single {
  grid-template-columns: 1fr;
}


.pl-image-grid.large
.pl-gallery-image {
  aspect-ratio: 16 / 9;
}


.pl-gallery-image {
  position: relative;

  min-width: 0;

  aspect-ratio: 16 / 10;

  overflow: hidden;

  padding: 0;

  border: 0;

  border-radius: 14px;

  background: #f2f2f2;

  cursor: pointer;
}


.pl-gallery-image > img {
  width: 100%;
  height: 100%;

  display: block;

  object-fit: cover;

  transition:
    transform .35s ease;
}


.pl-gallery-image.contain > img {
  object-fit: contain;

  padding: 15px;

  box-sizing: border-box;

  background: #ffffff;
}


.pl-gallery-image:hover > img {
  transform: scale(1.035);
}


.pl-gallery-image.contain:hover > img {
  transform: scale(1.015);
}


.pl-gallery-overlay {
  position: absolute;

  inset: 0;

  display: grid;

  place-items: center;

  opacity: 0;

  background:
    rgba(45,10,12,.40);

  color: #ffffff;

  transition:
    opacity .22s ease;
}


.pl-gallery-image:hover
.pl-gallery-overlay {
  opacity: 1;
}


/* =====================================================
   AMENITIES
===================================================== */

.pl-amenity-section {
  background: #ffffff;
}


.pl-amenity-grid {
  display: grid;

  grid-template-columns:
    repeat(
      4,
      minmax(
        0,
        1fr
      )
    );

  gap: 11px;
}


.pl-amenity-card {
  position: relative;

  min-height: 155px;

  overflow: hidden;

  padding: 20px;

  border:
    1px solid
    #ececec;

  border-radius: 15px;

  background:
    linear-gradient(
      145deg,
      #ffffff,
      #fffafa
    );

  transition:
    transform .2s ease,
    border-color .2s ease,
    box-shadow .2s ease;
}


.pl-amenity-card:hover {
  transform: translateY(-3px);

  border-color:
    #efbfc1;

  box-shadow:
    0 12px 26px
    rgba(215,25,32,.07);
}


.pl-amenity-number {
  position: absolute;

  right: 15px;
  top: 13px;

  color:
    rgba(215,25,32,.12);

  font-size: 27px;
  font-weight: 950;
}


.pl-amenity-icon {
  width: 40px;
  height: 40px;

  display: grid;

  place-items: center;

  margin-bottom: 24px;

  border-radius: 11px;

  background: var(--pl-red-soft);

  color: var(--pl-red);
}


.pl-amenity-card strong {
  display: block;

  color: #3a3a3a;

  font-size: 11px;

  line-height: 1.45;
}


/* =====================================================
   DARK GALLERY
===================================================== */

.pl-gallery-section {
  scroll-margin-top: 80px;

  padding:
    92px 0;

  background: #1f1f1f;
}


.pl-image-grid.dark
.pl-gallery-image {
  background: #292929;
}


/* =====================================================
   FACTS
===================================================== */

.pl-facts-section {
  padding:
    85px 0;

  background: #fafafa;
}


.pl-facts-layout {
  display: grid;

  grid-template-columns:
    minmax(
      250px,
      .65fr
    )
    minmax(
      0,
      1.35fr
    );

  gap: 65px;

  align-items: start;
}


.pl-facts-intro > span {
  color: var(--pl-red);

  font-size: 8px;
  font-weight: 900;

  letter-spacing: .14em;
}


.pl-facts-intro h2 {
  margin:
    9px 0 17px;

  color: #292929;

  font-size:
    clamp(
      27px,
      3.5vw,
      41px
    );

  line-height: 1.15;

  letter-spacing: -.035em;
}


.pl-facts {
  display: grid;

  grid-template-columns:
    repeat(
      2,
      minmax(
        0,
        1fr
      )
    );

  border-top:
    1px solid
    #e5e5e5;
}


.pl-fact {
  min-width: 0;

  padding:
    19px 8px;

  border-bottom:
    1px solid
    #e5e5e5;
}


.pl-fact:nth-child(odd) {
  padding-right: 25px;

  border-right:
    1px solid
    #e5e5e5;
}


.pl-fact:nth-child(even) {
  padding-left: 25px;
}


.pl-fact.full {
  grid-column:
    1 / -1;

  padding-left: 8px;

  border-right: 0;
}


.pl-fact span {
  display: block;

  color: #9a9a9a;

  font-size: 7px;
  font-weight: 850;

  text-transform: uppercase;

  letter-spacing: .08em;
}


.pl-fact strong {
  display: block;

  margin-top: 7px;

  color: #424242;

  font-size: 11px;

  line-height: 1.55;
}


.pl-fact.highlighted strong {
  color: var(--pl-red);

  font-size: 13px;
}


/* =====================================================
   CONSULT CTA
===================================================== */

.pl-consult-section {
  scroll-margin-top: 80px;

  padding:
    30px 0 90px;

  background: #fafafa;
}


.pl-consult-card {
  position: relative;

  overflow: hidden;

  display: grid;

  grid-template-columns:
    minmax(
      0,
      1.45fr
    )
    minmax(
      270px,
      .55fr
    );

  min-height: 390px;

  border-radius: 24px;

  background:
    linear-gradient(
      135deg,
      #b90d14,
      #d71920 55%,
      #9a0910
    );

  color: #ffffff;

  box-shadow:
    0 24px 60px
    rgba(160,12,18,.18);
}


.pl-consult-decoration {
  position: absolute;

  border:
    1px solid
    rgba(255,255,255,.09);

  border-radius: 50%;

  pointer-events: none;
}


.pl-consult-decoration.one {
  width: 380px;
  height: 380px;

  right: -180px;
  top: -220px;
}


.pl-consult-decoration.two {
  width: 260px;
  height: 260px;

  left: -150px;
  bottom: -170px;
}


.pl-consult-content {
  position: relative;

  z-index: 2;

  display: flex;
  flex-direction: column;

  justify-content: center;

  padding:
    50px;
}


.pl-consult-icon {
  width: 49px;
  height: 49px;

  display: grid;

  place-items: center;

  margin-bottom: 19px;

  border:
    1px solid
    rgba(255,255,255,.22);

  border-radius: 13px;

  background:
    rgba(255,255,255,.12);
}


.pl-consult-content > span {
  color:
    rgba(255,255,255,.67);

  font-size: 8px;
  font-weight: 900;

  letter-spacing: .15em;
}


.pl-consult-content h2 {
  max-width: 700px;

  margin:
    9px 0 13px;

  color: #ffffff;

  font-size:
    clamp(
      29px,
      3.6vw,
      46px
    );

  line-height: 1.12;

  letter-spacing: -.035em;
}


.pl-consult-content h2 em {
  font-style: normal;

  color: #ffd2d4;
}


.pl-consult-content > p {
  max-width: 650px;

  margin: 0;

  color:
    rgba(255,255,255,.73);

  font-size: 11px;

  line-height: 1.75;
}


.pl-consult-actions {
  display: flex;

  flex-wrap: wrap;

  gap: 9px;

  margin-top: 25px;
}


.pl-consult-primary,
.pl-consult-secondary {
  min-height: 47px;

  display: inline-flex;

  align-items: center;
  justify-content: center;

  gap: 8px;

  padding:
    0 16px;

  border-radius: 10px;

  font-size: 9px;
  font-weight: 850;

  text-decoration: none;
}


.pl-consult-primary {
  background: #ffffff;

  color: var(--pl-red);
}


.pl-consult-primary:hover {
  color: var(--pl-red-dark);
}


.pl-consult-secondary {
  border:
    1px solid
    rgba(255,255,255,.28);

  background:
    rgba(255,255,255,.08);

  color: #ffffff;
}


.pl-consult-secondary:hover {
  background:
    rgba(255,255,255,.14);

  color: #ffffff;
}


.pl-consult-side {
  position: relative;

  z-index: 2;

  display: flex;

  flex-direction: column;

  justify-content: center;

  padding:
    45px 35px;

  border-left:
    1px solid
    rgba(255,255,255,.14);

  background:
    rgba(110,0,6,.12);
}


.pl-consult-side > span {
  color:
    rgba(255,255,255,.58);

  font-size: 7px;
  font-weight: 900;

  letter-spacing: .13em;
}


.pl-consult-side > strong {
  display: block;

  margin-top: 8px;

  color: #ffffff;

  font-size: 18px;

  line-height: 1.4;
}


.pl-consult-side p {
  display: flex;

  align-items: flex-start;

  gap: 7px;

  margin:
    20px 0 0;

  color:
    rgba(255,255,255,.69);

  font-size: 9px;

  line-height: 1.6;
}


.pl-consult-side p svg {
  flex-shrink: 0;

  color: #ffb5b8;
}


/* =====================================================
   PROPERTIES
===================================================== */

.pl-properties-section {
  scroll-margin-top: 80px;

  padding:
    80px 0;

  background: #ffffff;
}


.pl-properties-heading {
  display: flex;

  align-items: flex-end;
  justify-content: space-between;

  gap: 30px;

  margin-bottom: 30px;
}


.pl-properties-heading > div > span {
  color: var(--pl-red);

  font-size: 8px;
  font-weight: 900;

  letter-spacing: .14em;
}


.pl-properties-heading h2 {
  margin:
    7px 0 7px;

  color: #292929;

  font-size:
    clamp(
      27px,
      3.3vw,
      40px
    );

  line-height: 1.16;

  letter-spacing: -.03em;
}


.pl-properties-heading p {
  margin: 0;

  color: #8a8a8a;

  font-size: 10px;
}


.pl-properties-heading p strong {
  color: var(--pl-red);
}


.pl-view-all {
  min-height: 43px;

  display: inline-flex;

  align-items: center;

  gap: 7px;

  flex-shrink: 0;

  padding:
    0 15px;

  border:
    1px solid
    #efcacc;

  border-radius: 10px;

  background: #ffffff;

  color: var(--pl-red);

  font-size: 9px;
  font-weight: 850;

  text-decoration: none;

  transition:
    background .18s ease,
    color .18s ease;
}


.pl-view-all:hover {
  background: var(--pl-red);

  color: #ffffff;
}


.pl-no-properties {
  min-height: 250px;

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  padding: 30px;

  border:
    1px dashed
    #e6cfd0;

  border-radius: 17px;

  background: #fffafa;

  text-align: center;
}


.pl-no-properties > div {
  width: 55px;
  height: 55px;

  display: grid;

  place-items: center;

  border-radius: 14px;

  background: var(--pl-red-soft);

  color: var(--pl-red);
}


.pl-no-properties h3 {
  margin:
    13px 0 5px;

  color: #3c3c3c;

  font-size: 15px;
}


.pl-no-properties p {
  margin: 0;

  color: #909090;

  font-size: 10px;
}


/* =====================================================
   IMAGE MODAL
===================================================== */

.pl-modal {
  position: fixed;

  inset: 0;

  z-index: 1500;

  display: flex;

  align-items: center;
  justify-content: center;

  padding: 30px;

  background:
    rgba(16,16,16,.92);

  backdrop-filter:
    blur(8px);
}


.pl-modal-content {
  max-width:
    min(
      1250px,
      100%
    );

  max-height:
    calc(
      100vh - 60px
    );

  display: flex;

  align-items: center;
  justify-content: center;
}


.pl-modal-content img {
  max-width: 100%;

  max-height:
    calc(
      100vh - 75px
    );

  display: block;

  object-fit: contain;

  border-radius: 11px;

  box-shadow:
    0 26px 75px
    rgba(0,0,0,.35);
}


.pl-modal-close {
  position: fixed;

  right: 24px;
  top: 22px;

  width: 44px;
  height: 44px;

  display: grid;

  place-items: center;

  border:
    1px solid
    rgba(255,255,255,.22);

  border-radius: 11px;

  background:
    rgba(255,255,255,.09);

  color: #ffffff;

  cursor: pointer;
}


/* =====================================================
   LOADING
===================================================== */

.pl-loading {
  min-height:
    calc(
      100vh - 140px
    );

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  gap: 11px;

  color: #d71920;
}


.pl-loading strong {
  color: #777777;

  font-size: 11px;
}


.pl-spin {
  animation:
    plSpin
    .8s
    linear
    infinite;
}


@keyframes plSpin {

  to {
    transform: rotate(360deg);
  }
}


/* =====================================================
   ERROR
===================================================== */

.pl-error-page {
  min-height:
    calc(
      100vh - 130px
    );

  display: flex;

  align-items: center;

  padding:
    50px 0;

  background: #fafafa;
}


.pl-error-card {
  max-width: 600px;

  margin: 0 auto;

  padding:
    45px 32px;

  border:
    1px solid
    #ecdcdc;

  border-radius: 19px;

  background: #ffffff;

  color: #858585;

  text-align: center;

  box-shadow:
    0 15px 40px
    rgba(65,25,25,.06);
}


.pl-error-card > svg {
  color: #d71920;
}


.pl-error-card h1 {
  margin:
    14px 0 7px;

  color: #353535;

  font-size: 24px;
}


.pl-error-card p {
  margin: 0;

  font-size: 11px;

  line-height: 1.7;
}


.pl-error-card a {
  min-height: 42px;

  display: inline-flex;

  align-items: center;

  gap: 6px;

  margin-top: 18px;

  padding:
    0 14px;

  border-radius: 9px;

  background: #d71920;

  color: #ffffff;

  font-size: 10px;
  font-weight: 800;

  text-decoration: none;
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width: 1050px
) {

  .pl-quick-grid {
    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }


  .pl-quick-card:nth-child(2) {
    border-right: 0;
  }


  .pl-quick-card:nth-child(-n + 2) {
    border-bottom:
      1px solid
      #eeeeee;
  }


  .pl-overview-layout {
    grid-template-columns:
      1fr;
  }


  .pl-overview-images {
    min-height: 470px;
  }


  .pl-amenity-grid {
    grid-template-columns:
      repeat(
        3,
        minmax(
          0,
          1fr
        )
      );
  }


  .pl-facts-layout {
    grid-template-columns:
      .7fr
      1.3fr;

    gap: 40px;
  }
}


@media (
  max-width: 820px
) {

  .pl-hero {
    min-height: 650px;
  }


  .pl-hero-inner {
    min-height: 650px;

    padding-bottom: 55px;
  }


  .pl-hero-zoom {
    right: 0;
    bottom: 55px;
  }


  .pl-nav a.pl-nav-cta {
    margin-left: 0;
  }


  .pl-section-heading {
    grid-template-columns:
      1fr;

    gap: 9px;
  }


  .pl-scale-heading {
    grid-template-columns:
      1fr;

    gap: 15px;
  }


  .pl-scale-grid {
    grid-template-columns:
      1fr;
  }


  .pl-image-grid {
    grid-template-columns:
      1fr;
  }


  .pl-amenity-grid {
    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }


  .pl-facts-layout {
    grid-template-columns:
      1fr;

    gap: 30px;
  }


  .pl-consult-card {
    grid-template-columns:
      1fr;
  }


  .pl-consult-side {
    border-left: 0;

    border-top:
      1px solid
      rgba(255,255,255,.14);
  }
}


@media (
  max-width: 620px
) {

  .pl-container {
    width:
      calc(
        100% - 24px
      );
  }


  .pl-hero {
    min-height: 610px;
  }


  .pl-hero-inner {
    min-height: 610px;

    padding-top: 18px;
    padding-bottom: 40px;
  }


  .pl-hero-top {
    align-items: flex-start;

    flex-direction: column;
  }


  .pl-hero-content h1 {
    font-size:
      clamp(
        34px,
        11vw,
        47px
      );
  }


  .pl-hero-address {
    font-size: 11px;
  }


  .pl-hero-actions {
    align-items: stretch;

    flex-direction: column;
  }


  .pl-button {
    width: 100%;

    box-sizing: border-box;
  }


  .pl-hero-zoom {
    display: none;
  }


  .pl-quick-section {
    margin-top: -22px;
  }


  .pl-quick-grid {
    grid-template-columns:
      1fr;
  }


  .pl-quick-card {
    min-height: 78px;

    border-right: 0;

    border-bottom:
      1px solid
      #eeeeee;
  }


  .pl-quick-card:last-child {
    border-bottom: 0;
  }


  .pl-nav-wrap {
    margin-top: 20px;
  }


  .pl-section,
  .pl-gallery-section {
    padding:
      65px 0;
  }


  .pl-section-heading {
    margin-bottom: 27px;
  }


  .pl-section-heading h2 {
    font-size: 30px;
  }


  .pl-overview-copy {
    padding: 24px;
  }


  .pl-overview-copy::before {
    top: 20px;
    bottom: 20px;
  }


  .pl-overview-copy > p {
    font-size: 11px;

    line-height: 1.9;
  }


  .pl-overview-images {
    grid-template-columns:
      1fr;

    grid-template-rows:
      auto;

    min-height: auto;
  }


  .pl-overview-image,
  .pl-overview-image.main {
    grid-row: auto;

    aspect-ratio: 16 / 10;
  }


  .pl-scale-section {
    padding:
      65px 0;
  }


  .pl-scale-heading h2 {
    font-size: 32px;
  }


  .pl-scale-card {
    min-height: 0;

    grid-template-columns:
      45px
      minmax(
        0,
        1fr
      );

    padding: 21px;
  }


  .pl-scale-icon {
    width: 45px;
    height: 45px;
  }


  .pl-scale-card p {
    font-size: 12px;
  }


  .pl-floor-copy {
    grid-template-columns:
      40px
      1fr;

    padding: 16px;
  }


  .pl-floor-copy-icon {
    width: 40px;
    height: 40px;
  }


  .pl-amenity-grid {
    grid-template-columns:
      1fr;
  }


  .pl-amenity-card {
    min-height: 120px;
  }


  .pl-facts-section {
    padding:
      65px 0;
  }


  .pl-facts {
    grid-template-columns:
      1fr;
  }


  .pl-fact,
  .pl-fact:nth-child(odd),
  .pl-fact:nth-child(even),
  .pl-fact.full {
    grid-column: auto;

    padding:
      16px 5px;

    border-right: 0;
  }


  .pl-consult-section {
    padding:
      10px 0 65px;
  }


  .pl-consult-card {
    min-height: 0;

    border-radius: 18px;
  }


  .pl-consult-content {
    padding:
      31px 23px;
  }


  .pl-consult-content h2 {
    font-size: 30px;
  }


  .pl-consult-actions {
    flex-direction: column;
  }


  .pl-consult-primary,
  .pl-consult-secondary {
    width: 100%;

    box-sizing: border-box;
  }


  .pl-consult-side {
    padding:
      24px 23px;
  }


  .pl-properties-section {
    padding:
      65px 0;
  }


  .pl-properties-heading {
    align-items: flex-start;

    flex-direction: column;
  }


  .pl-view-all {
    width: 100%;

    box-sizing: border-box;

    justify-content: center;
  }


  .pl-modal {
    padding: 12px;
  }


  .pl-modal-close {
    right: 12px;
    top: 12px;
  }
}


@media (
  max-width: 420px
) {

  .pl-project-code {
    display: none;
  }


  .pl-hero-content h1 {
    font-size: 34px;
  }


  .pl-section-heading h2 {
    font-size: 27px;
  }


  .pl-scale-heading h2 {
    font-size: 29px;
  }


  .pl-consult-content h2 {
    font-size: 27px;
  }
}

`;