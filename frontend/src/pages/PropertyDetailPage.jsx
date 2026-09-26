import {
  useEffect,
  useState,
} from "react";

import {
  Bath,
  BedDouble,
  CheckCircle2,
  ChevronLeft,
  Compass,
  Home,
  Layers3,
  LoaderCircle,
  Mail,
  MapPin,
  Maximize2,
  MessageSquareText,
  Phone,
  Send,
  ShieldCheck,
  Sofa,
  Sparkles,
  UserRound,
} from "lucide-react";

import {
  Link,
  useParams,
} from "react-router-dom";

import http
  from "../api/http";

import {
  propertyApi,
} from "../api/propertyApi";

import {
  imageApi,
} from "../api/imageApi";

import {
  useAuth,
} from "../context/AuthContext";

import ImageGallery
  from "../components/common/ImageGallery";

import FavoriteButton
  from "../components/property/FavoriteButton";

import PropertyGrid
  from "../components/property/PropertyGrid";

import PropertyGoogleMap
  from "../components/map/PropertyGoogleMap";


export default function PropertyDetailPage() {

  const { slug } =
    useParams();

  const {
    user,
  } =
    useAuth();


  // =====================================================
  // PROPERTY
  // =====================================================

  const [
    property,
    setProperty,
  ] =
    useState(null);

  const [
    images,
    setImages,
  ] =
    useState([]);

  const [
    similar,
    setSimilar,
  ] =
    useState([]);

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


  // =====================================================
  // INQUIRY
  // =====================================================

  const [
    inquiryForm,
    setInquiryForm,
  ] =
    useState({
      fullName: "",
      phone: "",
      email: "",
      message: "",
    });

  const [
    inquirySubmitting,
    setInquirySubmitting,
  ] =
    useState(false);

  const [
    inquiryError,
    setInquiryError,
  ] =
    useState("");

  const [
    inquirySuccess,
    setInquirySuccess,
  ] =
    useState("");


  // =====================================================
  // PREFILL USER
  // =====================================================

  useEffect(() => {

    if (!user) {
      return;
    }

    setInquiryForm(
      (current) => ({
        ...current,

        fullName:
          current.fullName
          ||
          user.fullName
          ||
          user.name
          ||
          "",

        phone:
          current.phone
          ||
          user.phone
          ||
          "",

        email:
          user.email
          ||
          current.email
          ||
          "",
      })
    );

  }, [user]);


  // =====================================================
  // LOAD PROPERTY
  // =====================================================

  useEffect(() => {

    let cancelled =
      false;

    const load =
      async () => {

        try {

          setLoading(true);
          setError("");

          setInquiryError("");
          setInquirySuccess("");

          setProperty(null);
          setImages([]);
          setSimilar([]);


          const detailResponse =
            await propertyApi
              .getBySlug(slug);


          if (cancelled) {
            return;
          }


          const propertyData =
            detailResponse.data;


          setProperty(
            propertyData
          );


          const [
            imageResult,
            similarResult,
          ] =
            await Promise.allSettled([

              imageApi
                .getPropertyImages(
                  propertyData.id
                ),

              propertyApi
                .getSimilar(
                  slug,
                  4
                ),
            ]);


          if (cancelled) {
            return;
          }


          if (
            imageResult.status
            === "fulfilled"
          ) {

            const imageData =
              imageResult.value.data;

            setImages(
              Array.isArray(
                imageData
              )
                ? imageData
                : []
            );

          } else {

            console.error(
              "Không tải được ảnh BĐS:",
              imageResult.reason
            );

            setImages([]);
          }


          if (
            similarResult.status
            === "fulfilled"
          ) {

            const similarData =
              similarResult.value.data;

            setSimilar(
              Array.isArray(
                similarData
              )
                ? similarData
                : []
            );

          } else {

            console.error(
              "Không tải được BĐS tương tự:",
              similarResult.reason
            );

            setSimilar([]);
          }


        } catch (
          loadError
        ) {

          console.error(
            "Property Detail Error:",
            loadError
          );


          if (
            !cancelled
          ) {

            setError(
              loadError.response
                ?.data
                ?.message
              ||
              "Không tìm thấy bất động sản"
            );
          }


        } finally {

          if (
            !cancelled
          ) {

            setLoading(false);
          }
        }
      };


    load();


    window.scrollTo(
      0,
      0
    );


    return () => {

      cancelled =
        true;
    };

  }, [slug]);


  // =====================================================
  // INQUIRY CHANGE
  // =====================================================

  const handleInquiryChange =
    (event) => {

      const {
        name,
        value,
      } =
        event.target;


      setInquiryForm(
        (current) => ({
          ...current,
          [name]: value,
        })
      );


      if (
        inquiryError
      ) {

        setInquiryError("");
      }


      if (
        inquirySuccess
      ) {

        setInquirySuccess("");
      }
    };


  // =====================================================
  // SUBMIT INQUIRY
  // =====================================================

  const handleInquirySubmit =
    async (event) => {

      event.preventDefault();


      if (
        !property?.id
      ) {

        setInquiryError(
          "Không xác định được bất động sản cần tư vấn."
        );

        return;
      }


      const fullName =
        inquiryForm
          .fullName
          .trim();

      const phone =
        inquiryForm
          .phone
          .trim();

      const email =
        inquiryForm
          .email
          .trim();

      const message =
        inquiryForm
          .message
          .trim();


      if (
        !fullName
      ) {

        setInquiryError(
          "Vui lòng nhập họ và tên."
        );

        return;
      }


      if (
        !phone
      ) {

        setInquiryError(
          "Vui lòng nhập số điện thoại."
        );

        return;
      }


      try {

        setInquirySubmitting(true);

        setInquiryError("");
        setInquirySuccess("");


        const response =
          await http.post(
            "/inquiries",
            {
              propertyId:
                property.id,

              fullName,

              phone,

              email:
                email
                  ? email
                  : null,

              message:
                message
                  ? message
                  : null,
            }
          );


        const inquiryId =
          response.data?.id;


        setInquirySuccess(
          inquiryId
            ? `Yêu cầu tư vấn #${inquiryId} đã được gửi thành công. Nhân viên sẽ liên hệ với bạn sớm.`
            : "Yêu cầu tư vấn đã được gửi thành công. Nhân viên sẽ liên hệ với bạn sớm."
        );


        setInquiryForm(
          (current) => ({
            ...current,
            message: "",
          })
        );


      } catch (
        submitError
      ) {

        console.error(
          "Không gửi được yêu cầu tư vấn:",
          submitError
        );


        setInquiryError(
          getApiErrorMessage(
            submitError
          )
        );


      } finally {

        setInquirySubmitting(
          false
        );
      }
    };


  // =====================================================
  // LOADING
  // =====================================================

  if (
    loading
  ) {

    return (

      <div className="page-loader-inline">

        <div className="spinner" />

        <p>
          Đang tải bất động sản...
        </p>

      </div>
    );
  }


  // =====================================================
  // ERROR
  // =====================================================

  if (
    error
    ||
    !property
  ) {

    return (

      <section className="page-section">

        <div className="container">

          <div className="alert alert-error">

            {
              error
              ||
              "Không tìm thấy bất động sản"
            }

          </div>


          <Link
            to="/properties"
            className="button button-primary"
          >

            Quay lại danh sách

          </Link>

        </div>

      </section>
    );
  }


  // =====================================================
  // LOCATION
  // =====================================================

  const displayAddress =
    property.address
    ||
    property.project?.address
    ||
    property.project?.name
    ||
    "Đang cập nhật địa chỉ";


  const hasCoordinates =
    hasValidCoordinates(
      property.latitude,
      property.longitude
    );


  // =====================================================
  // PAGE
  // =====================================================

  return (

    <>

      <style>
        {DETAIL_PAGE_STYLES}
      </style>


      <div className="pd-page">

        {/* =================================================
            TOP / GALLERY
        ================================================= */}

        <section className="pd-top">

          <div className="pd-container">

            <Link
              to="/properties"
              className="pd-back"
            >

              <ChevronLeft
                size={17}
              />

              Quay lại danh sách

            </Link>


            <div className="pd-gallery">

              <ImageGallery
                images={
                  images
                }
                title={
                  property.title
                }
              />


              <div className="pd-favorite">

                <FavoriteButton
                  propertyId={
                    property.id
                  }
                  size={23}
                />

              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            PROPERTY HEADING
        ================================================= */}

        <section className="pd-heading-section">

          <div className="pd-container">

            <div className="pd-heading-grid">

              <div className="pd-heading-main">

                <div className="pd-tags">

                  <span
                    className={
                      property.transactionType
                        === "SALE"
                        ? "pd-tag pd-tag-sale"
                        : "pd-tag pd-tag-rent"
                    }
                  >

                    {
                      property.transactionType
                        === "SALE"
                        ? "Đang bán"
                        : "Cho thuê"
                    }

                  </span>


                  {property.verified && (

                    <span className="pd-tag pd-tag-verified">

                      <ShieldCheck
                        size={14}
                      />

                      Đã xác minh

                    </span>
                  )}


                  {property.featured && (

                    <span className="pd-tag pd-tag-featured">

                      <Sparkles
                        size={14}
                      />

                      Nổi bật

                    </span>
                  )}

                </div>


                <h1 className="pd-title">

                  {property.title}

                </h1>


                <div className="pd-location">

                  <MapPin
                    size={18}
                  />

                  <span>
                    {displayAddress}
                  </span>

                </div>

              </div>


              {/* PRICE MOBILE / TOP */}

              <div className="pd-heading-price">

                <span>
                  Giá bất động sản
                </span>

                <strong>

                  {formatPrice(
                    property.price,
                    property.currency
                  )}

                </strong>


                {property.priceNegotiable && (

                  <small>
                    Có thương lượng
                  </small>
                )}

              </div>

            </div>


            <div className="pd-main-stats">

              <DetailInfo
                icon={
                  <Maximize2 />
                }
                label="Diện tích"
                value={
                  property.area != null
                    ? `${formatNumber(
                        property.area
                      )} m²`
                    : "—"
                }
              />


              <DetailInfo
                icon={
                  <BedDouble />
                }
                label="Phòng ngủ"
                value={
                  property.bedrooms
                  ??
                  "—"
                }
              />


              <DetailInfo
                icon={
                  <Bath />
                }
                label="Phòng tắm"
                value={
                  property.bathrooms
                  ??
                  "—"
                }
              />


              <DetailInfo
                icon={
                  <Layers3 />
                }
                label="Tầng"
                value={
                  property.floor
                  ??
                  "—"
                }
              />

            </div>

          </div>

        </section>


        {/* =================================================
            BODY
        ================================================= */}

        <section className="pd-body">

          <div className="pd-container">

            <div className="pd-layout">

              {/* =============================================
                  LEFT CONTENT
              ============================================= */}

              <main className="pd-content">

                {/* ===========================================
                    PROPERTY INFO
                =========================================== */}

                <DetailSection
                  title="Thông tin bất động sản"
                  subtitle="Thông số và đặc điểm chính của bất động sản"
                >

                  <div className="pd-spec-grid">

                    <Spec
                      icon={
                        <Home />
                      }
                      label="Loại BĐS"
                      value={
                        property.propertyType
                          ?.name
                      }
                    />


                    <Spec
                      icon={
                        <Compass />
                      }
                      label="Hướng"
                      value={
                        translateDirection(
                          property.direction
                        )
                      }
                    />


                    <Spec
                      icon={
                        <Compass />
                      }
                      label="Hướng ban công"
                      value={
                        translateDirection(
                          property
                            .balconyDirection
                        )
                      }
                    />


                    <Spec
                      icon={
                        <Sofa />
                      }
                      label="Nội thất"
                      value={
                        translateFurniture(
                          property
                            .furnitureStatus
                        )
                      }
                    />


                    <Spec
                      icon={
                        <ShieldCheck />
                      }
                      label="Pháp lý"
                      value={
                        translateLegal(
                          property
                            .legalStatus
                        )
                      }
                    />


                    <Spec
                      icon={
                        <CheckCircle2 />
                      }
                      label="Trạng thái"
                      value={
                        translateStatus(
                          property.status
                        )
                      }
                    />

                  </div>

                </DetailSection>


                {/* ===========================================
                    MAP
                =========================================== */}

                <DetailSection
                  title="Vị trí bất động sản"
                  subtitle={displayAddress}
                >

                  <div className="pd-map-location">

                    <div className="pd-map-pin">

                      <MapPin
                        size={18}
                      />

                    </div>


                    <div>

                      <span>
                        Địa chỉ
                      </span>

                      <strong>
                        {displayAddress}
                      </strong>

                    </div>

                  </div>


                  <div className="pd-map-wrapper">

                    {
                      hasCoordinates
                        ? (

                          <PropertyGoogleMap
                            address={
                              displayAddress
                            }
                            latitude={
                              property.latitude
                            }
                            longitude={
                              property.longitude
                            }
                          />
                        )
                        : (

                          <div className="pd-map-empty">

                            <MapPin
                              size={28}
                            />

                            <strong>
                              Vị trí đang được cập nhật
                            </strong>

                            <span>
                              Bản đồ của bất động sản này
                              hiện chưa có tọa độ chính xác.
                            </span>

                          </div>
                        )
                    }

                  </div>

                </DetailSection>


                {/* ===========================================
                    VIEW + DESCRIPTION
                =========================================== */}

                {
                  (
                    property.propertyView
                    ||
                    property.description
                  )
                  && (

                    <div className="pd-text-grid">

                      {property.propertyView && (

                        <DetailSection
                          title="View"
                        >

                          <p className="pd-description">

                            {property.propertyView}

                          </p>

                        </DetailSection>
                      )}


                      {property.description && (

                        <DetailSection
                          title="Mô tả"
                        >

                          <p className="pd-description">

                            {property.description}

                          </p>

                        </DetailSection>
                      )}

                    </div>
                  )
                }


                {/* ===========================================
                    AMENITIES
                =========================================== */}

                {
                  property.amenities
                    ?.length > 0
                  && (

                    <DetailSection
                      title="Tiện ích"
                      subtitle="Các tiện ích nổi bật của bất động sản"
                    >

                      <div className="pd-amenity-list">

                        {property.amenities.map(
                          (amenity) => (

                            <div
                              key={
                                amenity.id
                              }
                              className="pd-amenity"
                            >

                              <div className="pd-amenity-icon">

                                <CheckCircle2
                                  size={16}
                                />

                              </div>

                              <span>
                                {amenity.name}
                              </span>

                            </div>
                          )
                        )}

                      </div>

                    </DetailSection>
                  )
                }


                {/* ===========================================
                    INQUIRY
                =========================================== */}

                <section
                  id="inquiry"
                  className="pd-inquiry"
                >

                  <div className="pd-inquiry-heading">

                    <div className="pd-inquiry-heading-icon">

                      <MessageSquareText
                        size={23}
                      />

                    </div>


                    <div>

                      <span className="pd-inquiry-eyebrow">
                        LIÊN HỆ TƯ VẤN
                      </span>


                      <h2>
                        Bạn quan tâm bất động sản này?
                      </h2>


                      <p>
                        Để lại thông tin. Đội ngũ GDBDS
                        sẽ tiếp nhận và liên hệ lại với
                        bạn trong thời gian sớm nhất.
                      </p>

                    </div>

                  </div>


                  {inquiryError && (

                    <div className="pd-inquiry-error">

                      {inquiryError}

                    </div>
                  )}


                  {inquirySuccess && (

                    <div className="pd-inquiry-success">

                      <CheckCircle2
                        size={20}
                      />

                      <span>
                        {inquirySuccess}
                      </span>

                    </div>
                  )}


                  <form
                    onSubmit={
                      handleInquirySubmit
                    }
                    className="pd-inquiry-form"
                  >

                    <div className="pd-inquiry-grid">

                      <InquiryField
                        label="Họ và tên"
                        icon={
                          <UserRound
                            size={16}
                          />
                        }
                        required
                      >

                        <input
                          type="text"
                          name="fullName"
                          value={
                            inquiryForm.fullName
                          }
                          onChange={
                            handleInquiryChange
                          }
                          maxLength={150}
                          placeholder="Nguyễn Văn A"
                          autoComplete="name"
                          required
                        />

                      </InquiryField>


                      <InquiryField
                        label="Số điện thoại"
                        icon={
                          <Phone
                            size={16}
                          />
                        }
                        required
                      >

                        <input
                          type="tel"
                          name="phone"
                          value={
                            inquiryForm.phone
                          }
                          onChange={
                            handleInquiryChange
                          }
                          maxLength={20}
                          placeholder="0901234567"
                          autoComplete="tel"
                          required
                        />

                      </InquiryField>


                      <InquiryField
                        label="Email"
                        icon={
                          <Mail
                            size={16}
                          />
                        }
                      >

                        <input
                          type="email"
                          name="email"
                          value={
                            inquiryForm.email
                          }
                          onChange={
                            handleInquiryChange
                          }
                          maxLength={150}
                          placeholder="email@gmail.com"
                          autoComplete="email"
                          readOnly={
                            Boolean(
                              user?.email
                            )
                          }
                        />

                      </InquiryField>


                      <InquiryField
                        label="Bất động sản"
                        icon={
                          <Home
                            size={16}
                          />
                        }
                      >

                        <input
                          type="text"
                          value={
                            property.code
                              ? `${property.code} - ${property.title}`
                              : property.title
                          }
                          readOnly
                        />

                      </InquiryField>

                    </div>


                    <InquiryField
                      label="Lời nhắn"
                      icon={
                        <MessageSquareText
                          size={16}
                        />
                      }
                      full
                    >

                      <textarea
                        name="message"
                        value={
                          inquiryForm.message
                        }
                        onChange={
                          handleInquiryChange
                        }
                        maxLength={2000}
                        rows={5}
                        placeholder="Ví dụ: Tôi muốn được tư vấn thêm về giá, pháp lý và thời gian có thể xem bất động sản."
                      />

                    </InquiryField>


                    <div className="pd-inquiry-submit-row">

                      <span>
                        Thông tin của bạn được dùng để
                        Agent liên hệ tư vấn về bất động sản này.
                      </span>


                      <button
                        type="submit"
                        className="pd-inquiry-submit"
                        disabled={
                          inquirySubmitting
                        }
                      >

                        {
                          inquirySubmitting
                            ? (
                              <>
                                <LoaderCircle
                                  size={18}
                                  className="pd-spin"
                                />

                                Đang gửi...
                              </>
                            )
                            : (
                              <>
                                <Send
                                  size={18}
                                />

                                Gửi yêu cầu tư vấn
                              </>
                            )
                        }

                      </button>

                    </div>

                  </form>

                </section>

              </main>


              {/* =============================================
                  SIDEBAR
              ============================================= */}

              <aside className="pd-sidebar">

                <div className="pd-price-card">

                  <span className="pd-price-label">
                    Giá bất động sản
                  </span>


                  <div className="pd-price">

                    {formatPrice(
                      property.price,
                      property.currency
                    )}

                  </div>


                  {property.priceNegotiable && (

                    <span className="pd-negotiable">

                      Có thương lượng

                    </span>
                  )}


                  <div className="pd-card-divider" />


                  <div className="pd-meta">

                    <span>
                      Mã BĐS
                    </span>

                    <strong>
                      {property.code}
                    </strong>

                  </div>


                  {property.project && (

                    <div className="pd-meta">

                      <span>
                        Dự án
                      </span>

                      <strong>
                        {property.project.name}
                      </strong>

                    </div>
                  )}


                  <div className="pd-meta">

                    <span>
                      Trạng thái
                    </span>

                    <strong className="pd-status">

                      <CheckCircle2
                        size={14}
                      />

                      {translateStatus(
                        property.status
                      )}

                    </strong>

                  </div>


                  <a
                    href="#inquiry"
                    className="pd-contact-button"
                  >

                    <MessageSquareText
                      size={18}
                    />

                    Yêu cầu tư vấn

                  </a>


                  <div className="pd-sidebar-note">

                    <ShieldCheck
                      size={16}
                    />

                    <span>
                      Thông tin được cung cấp từ
                      hệ thống GDBDS.
                    </span>

                  </div>

                </div>

              </aside>

            </div>

          </div>

        </section>


        {/* =================================================
            SIMILAR
        ================================================= */}

        {similar.length > 0 && (

          <section className="pd-similar">

            <div className="pd-container">

              <div className="pd-similar-heading">

                <span>
                  CÓ THỂ BẠN QUAN TÂM
                </span>

                <h2>
                  Bất động sản tương tự
                </h2>

                <p>
                  Một số bất động sản khác có thể phù hợp
                  với nhu cầu của bạn.
                </p>

              </div>


              <PropertyGrid
                properties={
                  similar
                }
              />

            </div>

          </section>
        )}

      </div>

    </>
  );
}


/* =====================================================
   DETAIL SECTION
===================================================== */

function DetailSection({
  title,
  subtitle,
  children,
}) {

  return (

    <section className="pd-section">

      <div className="pd-section-heading">

        <h2>
          {title}
        </h2>


        {subtitle && (

          <p>
            {subtitle}
          </p>
        )}

      </div>


      {children}

    </section>
  );
}


/* =====================================================
   DETAIL INFO
===================================================== */

function DetailInfo({
  icon,
  label,
  value,
}) {

  return (

    <div className="pd-stat">

      <div className="pd-stat-icon">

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
   SPEC
===================================================== */

function Spec({
  icon,
  label,
  value,
}) {

  return (

    <div className="pd-spec">

      <div className="pd-spec-icon">

        {icon}

      </div>


      <div className="pd-spec-content">

        <span>
          {label}
        </span>

        <strong>

          {
            value
            ||
            "—"
          }

        </strong>

      </div>

    </div>
  );
}


/* =====================================================
   INQUIRY FIELD
===================================================== */

function InquiryField({
  label,
  icon,
  required = false,
  full = false,
  children,
}) {

  return (

    <label
      className={
        `pd-inquiry-field ${
          full
            ? "pd-inquiry-field-full"
            : ""
        }`
      }
    >

      <span className="pd-inquiry-label">

        {icon}

        {label}


        {required && (

          <b>
            *
          </b>
        )}

      </span>


      {children}

    </label>
  );
}


/* =====================================================
   PRICE
===================================================== */

function formatPrice(
  value,
  currency = "VND"
) {

  if (
    value == null
  ) {

    return "Liên hệ";
  }


  const price =
    Number(
      value
    );


  if (
    !Number.isFinite(
      price
    )
  ) {

    return "Liên hệ";
  }


  if (
    currency === "VND"
    &&
    price >= 1_000_000_000
  ) {

    return (
      new Intl.NumberFormat(
        "vi-VN",
        {
          maximumFractionDigits:
            2,
        }
      )
        .format(
          price
          /
          1_000_000_000
        )
      +
      " tỷ"
    );
  }


  if (
    currency === "VND"
    &&
    price >= 1_000_000
  ) {

    return (
      new Intl.NumberFormat(
        "vi-VN",
        {
          maximumFractionDigits:
            2,
        }
      )
        .format(
          price
          /
          1_000_000
        )
      +
      " triệu"
    );
  }


  return (
    new Intl.NumberFormat(
      "vi-VN"
    )
      .format(
        price
      )
    +
    " "
    +
    currency
  );
}


/* =====================================================
   NUMBER
===================================================== */

function formatNumber(
  value
) {

  if (
    value == null
    ||
    value === ""
  ) {

    return "—";
  }


  const number =
    Number(
      value
    );


  if (
    !Number.isFinite(
      number
    )
  ) {

    return value;
  }


  return new Intl.NumberFormat(
    "vi-VN",
    {
      maximumFractionDigits:
        2,
    }
  )
    .format(
      number
    );
}


/* =====================================================
   API ERROR
===================================================== */

function getApiErrorMessage(
  error
) {

  const data =
    error?.response?.data;


  if (
    typeof data
    === "string"
    &&
    data.trim()
  ) {

    return data;
  }


  if (
    data?.message
  ) {

    return data.message;
  }


  if (
    Array.isArray(
      data?.errors
    )
    &&
    data.errors.length > 0
  ) {

    const firstError =
      data.errors[0];


    if (
      typeof firstError
      === "string"
    ) {

      return firstError;
    }


    if (
      firstError?.defaultMessage
    ) {

      return firstError.defaultMessage;
    }


    if (
      firstError?.message
    ) {

      return firstError.message;
    }
  }


  return "Không gửi được yêu cầu tư vấn. Vui lòng thử lại.";
}


/* =====================================================
   COORDINATES
===================================================== */

function hasValidCoordinates(
  latitude,
  longitude
) {

  if (
    latitude == null
    ||
    longitude == null
    ||
    latitude === ""
    ||
    longitude === ""
  ) {

    return false;
  }


  const lat =
    Number(
      latitude
    );


  const lng =
    Number(
      longitude
    );


  return (
    Number.isFinite(lat)
    &&
    Number.isFinite(lng)
    &&
    lat >= -90
    &&
    lat <= 90
    &&
    lng >= -180
    &&
    lng <= 180
  );
}


/* =====================================================
   TRANSLATIONS
===================================================== */

function translateDirection(
  value
) {

  const map = {

    NORTH:
      "Bắc",

    SOUTH:
      "Nam",

    EAST:
      "Đông",

    WEST:
      "Tây",

    NORTHEAST:
      "Đông Bắc",

    NORTHWEST:
      "Tây Bắc",

    SOUTHEAST:
      "Đông Nam",

    SOUTHWEST:
      "Tây Nam",
  };


  return (
    map[value]
    ||
    "—"
  );
}


function translateFurniture(
  value
) {

  const map = {

    NONE:
      "Không nội thất",

    BASIC:
      "Nội thất cơ bản",

    FULL:
      "Full nội thất",
  };


  return (
    map[value]
    ||
    "—"
  );
}


function translateLegal(
  value
) {

  const map = {

    PINK_BOOK:
      "Sổ hồng",

    SALE_CONTRACT:
      "Hợp đồng mua bán",

    WAITING_BOOK:
      "Đang chờ sổ",

    OTHER:
      "Khác",
  };


  return (
    map[value]
    ||
    "—"
  );
}


function translateStatus(
  value
) {

  const map = {

    AVAILABLE:
      "Đang có sẵn",

    RESERVED:
      "Đã giữ chỗ",

    SOLD:
      "Đã bán",

    RENTED:
      "Đã cho thuê",

    HIDDEN:
      "Đã ẩn",
  };


  return (
    map[value]
    ||
    value
    ||
    "—"
  );
}


/* =====================================================
   PAGE STYLE
===================================================== */

const DETAIL_PAGE_STYLES = `

/* =====================================================
   BASE
===================================================== */

.pd-page {
  --pd-blue: #2563eb;
  --pd-blue-dark: #1d4ed8;
  --pd-blue-soft: #eff6ff;
  --pd-navy: #0f172a;
  --pd-text: #334155;
  --pd-muted: #64748b;
  --pd-light: #94a3b8;
  --pd-border: #e2e8f0;
  --pd-bg: #f6f8fc;

  min-height: 100vh;

  background:
    var(--pd-bg);

  color:
    var(--pd-navy);
}


.pd-container {
  width:
    min(
      1240px,
      calc(100% - 40px)
    );

  margin:
    0 auto;
}


/* =====================================================
   TOP
===================================================== */

.pd-top {
  padding:
    26px 0 0;
}


.pd-back {
  display:
    inline-flex;

  align-items:
    center;

  gap:
    6px;

  margin-bottom:
    18px;

  color:
    #64748b;

  font-size:
    13px;

  font-weight:
    700;

  text-decoration:
    none;

  transition:
    color .18s ease,
    transform .18s ease;
}


.pd-back:hover {
  color:
    var(--pd-blue);

  transform:
    translateX(-2px);
}


/* =====================================================
   GALLERY
===================================================== */

.pd-gallery {
  position:
    relative;

  overflow:
    hidden;

  border:
    1px solid
    var(--pd-border);

  border-radius:
    22px;

  background:
    #ffffff;

  box-shadow:
    0 14px 45px
    rgba(
      15,
      23,
      42,
      .08
    );
}


.pd-gallery .detail-image {
  border-radius:
    0;
}


.pd-favorite {
  position:
    absolute;

  top:
    18px;

  right:
    18px;

  z-index:
    15;
}


/* =====================================================
   HEADING
===================================================== */

.pd-heading-section {
  padding:
    29px 0 0;
}


.pd-heading-grid {
  display:
    grid;

  grid-template-columns:
    minmax(0, 1fr)
    auto;

  align-items:
    end;

  gap:
    30px;
}


.pd-tags {
  display:
    flex;

  align-items:
    center;

  flex-wrap:
    wrap;

  gap:
    8px;

  margin-bottom:
    13px;
}


.pd-tag {
  display:
    inline-flex;

  align-items:
    center;

  gap:
    6px;

  min-height:
    29px;

  padding:
    0 11px;

  border-radius:
    999px;

  font-size:
    10.5px;

  font-weight:
    800;
}


.pd-tag-sale {
  background:
    #dcfce7;

  color:
    #15803d;
}


.pd-tag-rent {
  background:
    #dbeafe;

  color:
    #1d4ed8;
}


.pd-tag-verified {
  background:
    #eff6ff;

  color:
    #2563eb;
}


.pd-tag-featured {
  background:
    #fff7ed;

  color:
    #c2410c;
}


.pd-title {
  max-width:
    850px;

  margin:
    0;

  color:
    var(--pd-navy);

  font-size:
    clamp(
      31px,
      4vw,
      46px
    );

  line-height:
    1.13;

  letter-spacing:
    -.038em;
}


.pd-location {
  display:
    flex;

  align-items:
    flex-start;

  gap:
    7px;

  margin-top:
    13px;

  color:
    var(--pd-muted);

  font-size:
    13px;

  line-height:
    1.6;
}


.pd-location svg {
  flex-shrink:
    0;

  margin-top:
    1px;

  color:
    var(--pd-blue);
}


.pd-heading-price {
  min-width:
    210px;

  padding:
    17px 19px;

  border:
    1px solid
    #dbeafe;

  border-radius:
    16px;

  background:
    linear-gradient(
      135deg,
      #ffffff,
      #eff6ff
    );

  text-align:
    right;
}


.pd-heading-price span,
.pd-heading-price strong,
.pd-heading-price small {
  display:
    block;
}


.pd-heading-price span {
  margin-bottom:
    4px;

  color:
    var(--pd-muted);

  font-size:
    10px;

  font-weight:
    700;

  text-transform:
    uppercase;

  letter-spacing:
    .08em;
}


.pd-heading-price strong {
  color:
    var(--pd-blue);

  font-size:
    24px;

  letter-spacing:
    -.03em;
}


.pd-heading-price small {
  margin-top:
    5px;

  color:
    #15803d;

  font-size:
    10px;

  font-weight:
    700;
}


/* =====================================================
   MAIN STATS
===================================================== */

.pd-main-stats {
  display:
    grid;

  grid-template-columns:
    repeat(
      4,
      minmax(0, 1fr)
    );

  margin-top:
    25px;

  overflow:
    hidden;

  border:
    1px solid
    var(--pd-border);

  border-radius:
    18px;

  background:
    #ffffff;

  box-shadow:
    0 9px 28px
    rgba(
      15,
      23,
      42,
      .045
    );
}


.pd-stat {
  display:
    flex;

  align-items:
    center;

  gap:
    11px;

  min-width:
    0;

  padding:
    19px 18px;

  border-right:
    1px solid
    #edf2f7;
}


.pd-stat:last-child {
  border-right:
    none;
}


.pd-stat-icon {
  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  width:
    40px;

  height:
    40px;

  flex-shrink:
    0;

  border-radius:
    11px;

  background:
    var(--pd-blue-soft);

  color:
    var(--pd-blue);
}


.pd-stat-icon svg {
  width:
    18px;

  height:
    18px;
}


.pd-stat span,
.pd-stat strong {
  display:
    block;
}


.pd-stat span {
  color:
    var(--pd-light);

  font-size:
    10px;

  font-weight:
    600;
}


.pd-stat strong {
  margin-top:
    3px;

  color:
    var(--pd-navy);

  font-size:
    14px;

  font-weight:
    800;
}


/* =====================================================
   BODY
===================================================== */

.pd-body {
  padding:
    28px 0 70px;
}


.pd-layout {
  display:
    grid;

  grid-template-columns:
    minmax(0, 1fr)
    315px;

  gap:
    26px;

  align-items:
    start;
}


.pd-content {
  min-width:
    0;
}


/* =====================================================
   SECTION
===================================================== */

.pd-section {
  margin-bottom:
    18px;

  padding:
    27px;

  border:
    1px solid
    var(--pd-border);

  border-radius:
    18px;

  background:
    #ffffff;

  box-shadow:
    0 7px 25px
    rgba(
      15,
      23,
      42,
      .04
    );
}


.pd-section-heading {
  margin-bottom:
    22px;
}


.pd-section-heading h2 {
  position:
    relative;

  margin:
    0;

  padding-left:
    13px;

  color:
    var(--pd-navy);

  font-size:
    18px;

  letter-spacing:
    -.018em;
}


.pd-section-heading h2::before {
  content:
    "";

  position:
    absolute;

  left:
    0;

  top:
    2px;

  width:
    4px;

  height:
    20px;

  border-radius:
    999px;

  background:
    var(--pd-blue);
}


.pd-section-heading p {
  margin:
    7px 0 0 13px;

  color:
    var(--pd-muted);

  font-size:
    11px;

  line-height:
    1.6;
}


/* =====================================================
   SPEC GRID
===================================================== */

.pd-spec-grid {
  display:
    grid;

  grid-template-columns:
    repeat(
      2,
      minmax(0, 1fr)
    );

  gap:
    11px;
}


.pd-spec {
  display:
    flex;

  align-items:
    center;

  gap:
    12px;

  min-height:
    67px;

  padding:
    11px 13px;

  border:
    1px solid
    #e8edf4;

  border-radius:
    13px;

  background:
    #fbfcfe;

  transition:
    border-color .18s ease,
    transform .18s ease,
    box-shadow .18s ease;
}


.pd-spec:hover {
  transform:
    translateY(-1px);

  border-color:
    #d4e2fb;

  box-shadow:
    0 6px 15px
    rgba(
      15,
      23,
      42,
      .05
    );
}


.pd-spec-icon {
  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  width:
    39px;

  height:
    39px;

  flex-shrink:
    0;

  border-radius:
    10px;

  background:
    var(--pd-blue-soft);

  color:
    var(--pd-blue);
}


.pd-spec-icon svg {
  width:
    17px;

  height:
    17px;
}


.pd-spec-content {
  min-width:
    0;
}


.pd-spec-content span,
.pd-spec-content strong {
  display:
    block;
}


.pd-spec-content span {
  margin-bottom:
    3px;

  color:
    var(--pd-light);

  font-size:
    9.5px;

  font-weight:
    600;
}


.pd-spec-content strong {
  color:
    var(--pd-text);

  font-size:
    12px;

  font-weight:
    800;

  line-height:
    1.4;
}


/* =====================================================
   MAP
===================================================== */

.pd-map-location {
  display:
    flex;

  align-items:
    center;

  gap:
    12px;

  margin-bottom:
    17px;

  padding:
    12px 14px;

  border:
    1px solid
    #e3ebf7;

  border-radius:
    12px;

  background:
    #f8fbff;
}


.pd-map-pin {
  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  width:
    38px;

  height:
    38px;

  flex-shrink:
    0;

  border-radius:
    10px;

  background:
    #dbeafe;

  color:
    var(--pd-blue);
}


.pd-map-location span,
.pd-map-location strong {
  display:
    block;
}


.pd-map-location span {
  color:
    var(--pd-light);

  font-size:
    9px;

  font-weight:
    600;
}


.pd-map-location strong {
  margin-top:
    2px;

  color:
    var(--pd-text);

  font-size:
    12px;
}


.pd-map-wrapper {
  overflow:
    hidden;

  border-radius:
    15px;
}


.pd-map-wrapper iframe {
  width:
    100%;

  min-height:
    380px;

  border:
    none;

  border-radius:
    15px;
}


.pd-map-empty {
  display:
    flex;

  min-height:
    230px;

  flex-direction:
    column;

  align-items:
    center;

  justify-content:
    center;

  gap:
    8px;

  padding:
    30px;

  border:
    1px dashed
    #cbd5e1;

  border-radius:
    15px;

  background:
    #f8fafc;

  color:
    var(--pd-muted);

  text-align:
    center;
}


.pd-map-empty svg {
  color:
    var(--pd-blue);
}


.pd-map-empty strong {
  color:
    var(--pd-text);

  font-size:
    13px;
}


.pd-map-empty span {
  max-width:
    420px;

  font-size:
    11px;

  line-height:
    1.6;
}


/* =====================================================
   VIEW + DESCRIPTION
===================================================== */

.pd-text-grid {
  display:
    grid;

  grid-template-columns:
    repeat(
      2,
      minmax(0, 1fr)
    );

  gap:
    18px;
}


.pd-text-grid .pd-section {
  margin-bottom:
    18px;
}


.pd-description {
  margin:
    0;

  color:
    var(--pd-text);

  font-size:
    13px;

  line-height:
    1.8;

  white-space:
    pre-line;
}


/* =====================================================
   AMENITIES
===================================================== */

.pd-amenity-list {
  display:
    flex;

  flex-wrap:
    wrap;

  gap:
    10px;
}


.pd-amenity {
  display:
    inline-flex;

  align-items:
    center;

  gap:
    8px;

  min-height:
    39px;

  padding:
    0 12px;

  border:
    1px solid
    #dce8f8;

  border-radius:
    10px;

  background:
    #f8fbff;

  color:
    #334155;

  font-size:
    11px;

  font-weight:
    700;
}


.pd-amenity-icon {
  display:
    flex;

  color:
    var(--pd-blue);
}


/* =====================================================
   SIDEBAR
===================================================== */

.pd-sidebar {
  min-width:
    0;
}


.pd-price-card {
  position:
    sticky;

  top:
    100px;

  overflow:
    hidden;

  padding:
    25px;

  border:
    1px solid
    var(--pd-border);

  border-radius:
    20px;

  background:
    #ffffff;

  box-shadow:
    0 16px 42px
    rgba(
      15,
      23,
      42,
      .08
    );
}


.pd-price-card::before {
  content:
    "";

  position:
    absolute;

  width:
    150px;

  height:
    150px;

  top:
    -100px;

  right:
    -60px;

  border-radius:
    50%;

  background:
    rgba(
      37,
      99,
      235,
      .08
    );
}


.pd-price-label {
  position:
    relative;

  display:
    block;

  margin-bottom:
    5px;

  color:
    var(--pd-muted);

  font-size:
    10px;

  font-weight:
    700;

  text-transform:
    uppercase;

  letter-spacing:
    .08em;
}


.pd-price {
  position:
    relative;

  color:
    var(--pd-blue);

  font-size:
    29px;

  font-weight:
    850;

  letter-spacing:
    -.035em;
}


.pd-negotiable {
  display:
    inline-flex;

  margin-top:
    8px;

  padding:
    5px 9px;

  border-radius:
    999px;

  background:
    #ecfdf5;

  color:
    #15803d;

  font-size:
    9px;

  font-weight:
    800;
}


.pd-card-divider {
  height:
    1px;

  margin:
    21px 0;

  background:
    #edf2f7;
}


.pd-meta {
  display:
    flex;

  align-items:
    flex-start;

  justify-content:
    space-between;

  gap:
    16px;

  margin-bottom:
    14px;
}


.pd-meta > span {
  color:
    var(--pd-light);

  font-size:
    10px;
}


.pd-meta > strong {
  max-width:
    175px;

  color:
    var(--pd-text);

  font-size:
    11px;

  text-align:
    right;

  line-height:
    1.45;

  word-break:
    break-word;
}


.pd-status {
  display:
    inline-flex;

  align-items:
    center;

  gap:
    5px;

  color:
    #15803d !important;
}


.pd-contact-button {
  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  gap:
    8px;

  min-height:
    49px;

  margin-top:
    22px;

  border-radius:
    12px;

  background:
    linear-gradient(
      135deg,
      #2563eb,
      #1d4ed8
    );

  color:
    #ffffff;

  font-size:
    12px;

  font-weight:
    800;

  text-decoration:
    none;

  box-shadow:
    0 9px 21px
    rgba(
      37,
      99,
      235,
      .22
    );

  transition:
    transform .18s ease,
    box-shadow .18s ease;
}


.pd-contact-button:hover {
  transform:
    translateY(-1px);

  box-shadow:
    0 12px 28px
    rgba(
      37,
      99,
      235,
      .28
    );
}


.pd-sidebar-note {
  display:
    flex;

  align-items:
    flex-start;

  gap:
    7px;

  margin-top:
    16px;

  padding:
    11px;

  border-radius:
    10px;

  background:
    #f8fafc;

  color:
    var(--pd-muted);

  font-size:
    9.5px;

  line-height:
    1.55;
}


.pd-sidebar-note svg {
  flex-shrink:
    0;

  color:
    var(--pd-blue);
}


/* =====================================================
   INQUIRY
===================================================== */

.pd-inquiry {
  scroll-margin-top:
    105px;

  margin-top:
    26px;

  padding:
    30px;

  overflow:
    hidden;

  border:
    1px solid
    #dce8fb;

  border-radius:
    20px;

  background:
    linear-gradient(
      145deg,
      #ffffff 0%,
      #f8fbff 100%
    );

  box-shadow:
    0 12px 38px
    rgba(
      15,
      23,
      42,
      .055
    );
}


.pd-inquiry-heading {
  display:
    flex;

  align-items:
    flex-start;

  gap:
    14px;

  margin-bottom:
    25px;
}


.pd-inquiry-heading-icon {
  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  width:
    47px;

  height:
    47px;

  flex-shrink:
    0;

  border-radius:
    13px;

  background:
    linear-gradient(
      135deg,
      #dbeafe,
      #eff6ff
    );

  color:
    var(--pd-blue);
}


.pd-inquiry-eyebrow {
  display:
    block;

  margin-bottom:
    5px;

  color:
    var(--pd-blue);

  font-size:
    9px;

  font-weight:
    850;

  letter-spacing:
    .13em;
}


.pd-inquiry-heading h2 {
  margin:
    0 0 5px;

  color:
    var(--pd-navy);

  font-size:
    20px;
}


.pd-inquiry-heading p {
  max-width:
    620px;

  margin:
    0;

  color:
    var(--pd-muted);

  font-size:
    11.5px;

  line-height:
    1.7;
}


.pd-inquiry-grid {
  display:
    grid;

  grid-template-columns:
    repeat(
      2,
      minmax(0, 1fr)
    );

  gap:
    16px;
}


.pd-inquiry-field {
  display:
    flex;

  min-width:
    0;

  flex-direction:
    column;

  gap:
    7px;
}


.pd-inquiry-field-full {
  margin-top:
    16px;
}


.pd-inquiry-label {
  display:
    flex;

  align-items:
    center;

  gap:
    6px;

  color:
    #475569;

  font-size:
    11px;

  font-weight:
    700;
}


.pd-inquiry-label svg {
  color:
    var(--pd-blue);
}


.pd-inquiry-label b {
  color:
    #dc2626;
}


.pd-inquiry-field input,
.pd-inquiry-field textarea {
  width:
    100%;

  box-sizing:
    border-box;

  border:
    1px solid
    #d8e0ea;

  border-radius:
    11px;

  outline:
    none;

  background:
    #ffffff;

  color:
    var(--pd-navy);

  font-family:
    inherit;

  font-size:
    12px;

  transition:
    border-color .18s ease,
    box-shadow .18s ease;
}


.pd-inquiry-field input {
  min-height:
    47px;

  padding:
    0 13px;
}


.pd-inquiry-field textarea {
  min-height:
    125px;

  padding:
    12px 13px;

  resize:
    vertical;

  line-height:
    1.6;
}


.pd-inquiry-field input:focus,
.pd-inquiry-field textarea:focus {
  border-color:
    var(--pd-blue);

  box-shadow:
    0 0 0 4px
    rgba(
      37,
      99,
      235,
      .08
    );
}


.pd-inquiry-field input[readonly] {
  background:
    #f8fafc;

  color:
    #64748b;
}


.pd-inquiry-submit-row {
  display:
    flex;

  align-items:
    center;

  justify-content:
    space-between;

  gap:
    20px;

  margin-top:
    20px;
}


.pd-inquiry-submit-row > span {
  max-width:
    450px;

  color:
    var(--pd-light);

  font-size:
    9.5px;

  line-height:
    1.55;
}


.pd-inquiry-submit {
  display:
    inline-flex;

  align-items:
    center;

  justify-content:
    center;

  gap:
    8px;

  min-width:
    190px;

  min-height:
    47px;

  padding:
    0 18px;

  border:
    none;

  border-radius:
    11px;

  background:
    var(--pd-blue);

  color:
    #ffffff;

  font-size:
    11.5px;

  font-weight:
    800;

  cursor:
    pointer;

  box-shadow:
    0 8px 18px
    rgba(
      37,
      99,
      235,
      .2
    );

  transition:
    transform .18s ease,
    background .18s ease;
}


.pd-inquiry-submit:hover:not(:disabled) {
  transform:
    translateY(-1px);

  background:
    var(--pd-blue-dark);
}


.pd-inquiry-submit:disabled {
  opacity:
    .65;

  cursor:
    not-allowed;
}


.pd-inquiry-error,
.pd-inquiry-success {
  margin-bottom:
    18px;

  padding:
    13px 15px;

  border-radius:
    11px;

  font-size:
    11px;

  line-height:
    1.6;
}


.pd-inquiry-error {
  border:
    1px solid
    #fecaca;

  background:
    #fff7f7;

  color:
    #991b1b;
}


.pd-inquiry-success {
  display:
    flex;

  align-items:
    flex-start;

  gap:
    9px;

  border:
    1px solid
    #bbf7d0;

  background:
    #f0fdf4;

  color:
    #166534;
}


.pd-inquiry-success svg {
  flex-shrink:
    0;
}


/* =====================================================
   SIMILAR
===================================================== */

.pd-similar {
  padding:
    58px 0 72px;

  border-top:
    1px solid
    var(--pd-border);

  background:
    #ffffff;
}


.pd-similar-heading {
  margin-bottom:
    27px;
}


.pd-similar-heading > span {
  display:
    block;

  margin-bottom:
    6px;

  color:
    var(--pd-blue);

  font-size:
    9px;

  font-weight:
    850;

  letter-spacing:
    .14em;
}


.pd-similar-heading h2 {
  margin:
    0;

  color:
    var(--pd-navy);

  font-size:
    27px;

  letter-spacing:
    -.025em;
}


.pd-similar-heading p {
  margin:
    7px 0 0;

  color:
    var(--pd-muted);

  font-size:
    11px;
}


/* =====================================================
   SPIN
===================================================== */

.pd-spin {
  animation:
    pd-spin
    .8s
    linear
    infinite;
}


@keyframes pd-spin {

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

  .pd-layout {
    grid-template-columns:
      1fr;
  }


  .pd-price-card {
    position:
      static;
  }


  .pd-sidebar {
    order:
      -1;
  }


  .pd-heading-price {
    display:
      none;
  }


  .pd-heading-grid {
    grid-template-columns:
      1fr;
  }
}


@media (
  max-width: 760px
) {

  .pd-container {
    width:
      calc(100% - 24px);
  }


  .pd-top {
    padding-top:
      18px;
  }


  .pd-gallery {
    border-radius:
      16px;
  }


  .pd-title {
    font-size:
      29px;
  }


  .pd-main-stats {
    grid-template-columns:
      repeat(
        2,
        minmax(0, 1fr)
      );
  }


  .pd-stat:nth-child(2) {
    border-right:
      none;
  }


  .pd-stat:nth-child(-n + 2) {
    border-bottom:
      1px solid
      #edf2f7;
  }


  .pd-spec-grid {
    grid-template-columns:
      1fr;
  }


  .pd-text-grid {
    grid-template-columns:
      1fr;

    gap:
      0;
  }


  .pd-section {
    padding:
      21px 18px;

    border-radius:
      15px;
  }


  .pd-inquiry {
    padding:
      22px 18px;

    border-radius:
      16px;
  }


  .pd-inquiry-grid {
    grid-template-columns:
      1fr;
  }


  .pd-inquiry-submit-row {
    align-items:
      stretch;

    flex-direction:
      column;
  }


  .pd-inquiry-submit {
    width:
      100%;
  }


  .pd-map-wrapper iframe {
    min-height:
      300px;
  }
}


@media (
  max-width: 480px
) {

  .pd-main-stats {
    grid-template-columns:
      1fr;
  }


  .pd-stat {
    border-right:
      none;

    border-bottom:
      1px solid
      #edf2f7;
  }


  .pd-stat:last-child {
    border-bottom:
      none;
  }


  .pd-heading-section {
    padding-top:
      22px;
  }


  .pd-title {
    font-size:
      26px;
  }


  .pd-inquiry-heading-icon {
    width:
      42px;

    height:
      42px;
  }


  .pd-price-card {
    padding:
      21px;
  }


  .pd-price {
    font-size:
      26px;
  }
}

`;