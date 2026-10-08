import {
  useEffect,
  useState,
} from "react";

import {
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  CheckCircle2,
  ChevronLeft,
  Compass,
  Eye,
  FileText,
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

import http from "../api/http";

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

  const {
    slug,
  } = useParams();


  const {
    user,
  } = useAuth();


  const [
    property,
    setProperty,
  ] = useState(null);


  const [
    images,
    setImages,
  ] = useState([]);


  const [
    similar,
    setSimilar,
  ] = useState([]);


  const [
    loading,
    setLoading,
  ] = useState(true);


  const [
    error,
    setError,
  ] = useState("");


  const [
    inquiryForm,
    setInquiryForm,
  ] = useState({
    fullName: "",
    phone: "",
    email: "",
    message: "",
  });


  const [
    inquirySubmitting,
    setInquirySubmitting,
  ] = useState(false);


  const [
    inquiryError,
    setInquiryError,
  ] = useState("");


  const [
    inquirySuccess,
    setInquirySuccess,
  ] = useState("");


  useEffect(
    () => {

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

    },
    [
      user,
    ]
  );


  useEffect(
    () => {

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
                .getBySlug(
                  slug
                );


            if (cancelled) {
              return;
            }


            const propertyData =
              detailResponse.data;


            if (!propertyData?.id) {

              throw new Error(
                "Không tìm thấy bất động sản"
              );
            }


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
              ===
              "fulfilled"
            ) {

              setImages(
                Array.isArray(
                  imageResult.value.data
                )
                  ? imageResult.value.data
                  : []
              );


            } else {

              console.error(
                "Không tải được ảnh BĐS:",
                imageResult.reason
              );
            }


            if (
              similarResult.status
              ===
              "fulfilled"
            ) {

              setSimilar(
                Array.isArray(
                  similarResult.value.data
                )
                  ? similarResult.value.data
                  : []
              );


            } else {

              console.error(
                "Không tải được BĐS tương tự:",
                similarResult.reason
              );
            }


          } catch (
            loadError
          ) {

            console.error(
              "Property Detail Error:",
              loadError
            );


            if (!cancelled) {

              setError(
                loadError?.response
                  ?.data
                  ?.message
                ||
                loadError?.message
                ||
                "Không tìm thấy bất động sản"
              );
            }


          } finally {

            if (!cancelled) {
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

    },
    [
      slug,
    ]
  );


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


      if (inquiryError) {
        setInquiryError("");
      }


      if (inquirySuccess) {
        setInquirySuccess("");
      }
    };


  const handleInquirySubmit =
    async (
      event
    ) => {

      event.preventDefault();


      if (!property?.id) {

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


      if (!fullName) {

        setInquiryError(
          "Vui lòng nhập họ và tên."
        );

        return;
      }


      if (!phone) {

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

        setInquirySubmitting(false);
      }
    };


  if (loading) {

    return (

      <>

        <style>
          {DETAIL_PAGE_STYLES}
        </style>


        <div className="pd-loading">

          <LoaderCircle
            size={30}
            className="pd-spin"
          />

          <strong>
            Đang tải bất động sản...
          </strong>

        </div>

      </>
    );
  }


  if (
    error
    ||
    !property
  ) {

    return (

      <>

        <style>
          {DETAIL_PAGE_STYLES}
        </style>


        <section className="pd-error-page">

          <div className="pd-container">

            <div className="pd-error-card">

              <Home
                size={38}
              />

              <h1>
                Không tìm thấy bất động sản
              </h1>

              <p>
                {
                  error
                  ||
                  "Bất động sản không tồn tại hoặc không còn được hiển thị."
                }
              </p>

              <Link
                to="/properties"
              >

                <ChevronLeft
                  size={16}
                />

                Quay lại danh sách

              </Link>

            </div>

          </div>

        </section>

      </>
    );
  }


  const isSale =
    property.transactionType
    ===
    "SALE";


  const isRent =
    property.transactionType
    ===
    "RENT";


  const displayAddress =
    property.address
    ||
    property.project?.address
    ||
    property.project?.name
    ||
    "Đang cập nhật địa chỉ";


  const displayPrice =
    formatTransactionPrice(
      property.price,
      property.currency,
      property.transactionType
    );


  const hasCoordinates =
    hasValidCoordinates(
      property.latitude,
      property.longitude
    );


  const hasStory =
    Boolean(
      property.propertyView
      ||
      property.description
    );


  const hasLifestyleDetails =
    Boolean(
      property.interiorDescription
      ||
      property.buildingAmenitiesText
      ||
      property.externalAmenitiesText
    );


  return (

    <>

      <style>
        {DETAIL_PAGE_STYLES}
      </style>


      <div className="pd-page">

        {/* GALLERY */}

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


        {/* HEADING */}

        <section className="pd-heading-section">

          <div className="pd-container">

            <div className="pd-heading-grid">

              <div className="pd-heading-main">

                <div className="pd-tags">

                  <span
                    className={
                      property.transactionType
                      ===
                      "SALE"
                        ? "pd-tag pd-tag-sale"
                        : "pd-tag pd-tag-rent"
                    }
                  >

                    {
                      property.transactionType
                      ===
                      "SALE"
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


                {property.project && (

                  <Link
                    to={
                      `/projects/${property.project.slug}`
                    }
                    className="pd-project-chip"
                  >

                    <Building2
                      size={15}
                    />

                    <span>
                      Thuộc dự án
                    </span>

                    <strong>
                      {property.project.name}
                    </strong>

                    <ArrowRight
                      size={14}
                    />

                  </Link>
                )}

              </div>


              <div className="pd-heading-price">

                <span>
                  {
                    isRent
                      ? "Giá thuê"
                      : "Giá bán"
                  }
                </span>

                <strong>

                  {
                    displayPrice
                  }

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
                  property.area
                  !=
                  null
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
                label="WC"
                value={
                  property.bathrooms
                  ??
                  "—"
                }
              />


              <DetailInfo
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

            </div>

          </div>

        </section>


        {/* BODY */}

        <section className="pd-body">

          <div className="pd-container">

            <div className="pd-layout">

              <main className="pd-content">

                {/* PROJECT */}

                {property.project && (

                  <DetailSection
                    title="Dự án"
                    subtitle="Bất động sản này đang thuộc dự án bên dưới"
                  >

                    <Link
                      to={
                        `/projects/${property.project.slug}`
                      }
                      className="pd-project-card"
                    >

                      <div className="pd-project-card-icon">

                        <Building2
                          size={24}
                        />

                      </div>


                      <div className="pd-project-card-content">

                        <span>
                          DỰ ÁN BẤT ĐỘNG SẢN
                        </span>

                        <h3>
                          {property.project.name}
                        </h3>


                        {property.project.projectCode && (

                          <small>
                            Mã dự án:{" "}
                            {
                              property
                                .project
                                .projectCode
                            }
                          </small>
                        )}


                        {property.project.address && (

                          <p>

                            <MapPin
                              size={14}
                            />

                            {
                              property
                                .project
                                .address
                            }

                          </p>
                        )}

                      </div>


                      <div className="pd-project-card-action">

                        <span>
                          Xem dự án
                        </span>

                        <ArrowRight
                          size={17}
                        />

                      </div>

                    </Link>

                  </DetailSection>
                )}


                {/* INFO */}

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
                        property
                          .propertyType
                          ?.name
                      }
                    />


                    <Spec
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


                {/* SALE DETAILS */}

                {isSale && (

                  <DetailSection
                    title="Hình thức mua bán"
                    subtitle="Thông tin sang nhượng và tình trạng hiện tại của bất động sản"
                  >

                    <div className="pd-deal-grid">

                      <DealInfo
                        icon={
                          <ShieldCheck />
                        }
                        label="Pháp lý sang nhượng"
                        value={
                          translateSaleTransferType(
                            property.saleTransferType
                          )
                        }
                      />


                      <DealInfo
                        icon={
                          <CheckCircle2 />
                        }
                        label="Tình trạng"
                        value={
                          translateOccupancyStatus(
                            property.occupancyStatus
                          )
                        }
                      />

                    </div>


                    {property.transferFeeDescription && (

                      <TextDetailBlock
                        icon={
                          <FileText />
                        }
                        title="Phí sang nhượng"
                        text={
                          property.transferFeeDescription
                        }
                      />
                    )}

                  </DetailSection>
                )}


                {/* RENT DETAILS */}

                {isRent && (

                  <DetailSection
                    title="Điều kiện thuê"
                    subtitle="Tiền cọc, chu kỳ thanh toán và các chi phí phát sinh"
                  >

                    <div className="pd-deal-grid">

                      <DealInfo
                        icon={
                          <ShieldCheck />
                        }
                        label="Tiền cọc"
                        value={
                          property.depositMonths
                          !=
                          null
                            ? `${property.depositMonths} tháng`
                            : "—"
                        }
                      />


                      <DealInfo
                        icon={
                          <CheckCircle2 />
                        }
                        label="Thanh toán"
                        value={
                          property.paymentCycleMonths
                          !=
                          null
                            ? `${property.paymentCycleMonths} tháng/lần`
                            : "—"
                        }
                      />

                    </div>


                    {property.monthlyCostsText && (

                      <TextDetailBlock
                        icon={
                          <FileText />
                        }
                        title="Chi phí hàng tháng / Chi phí phát sinh"
                        text={
                          property.monthlyCostsText
                        }
                      />
                    )}

                  </DetailSection>
                )}


                {/* LOCATION */}

                <DetailSection
                  title="Vị trí"
                  subtitle="Địa chỉ và vị trí bất động sản"
                >

                  <div className="pd-address">

                    <div className="pd-address-icon">

                      <MapPin
                        size={20}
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

                    {hasCoordinates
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
                            Bản đồ của bất động sản này hiện chưa có tọa độ chính xác.
                          </span>

                        </div>
                      )
                    }

                  </div>

                </DetailSection>


                {/* VIEW + DESCRIPTION */}

                {hasStory && (

                  <section className="pd-experience">

                    <div className="pd-experience-heading">

                      <div>

                        <span className="pd-experience-eyebrow">
                          THÔNG TIN KHÔNG GIAN
                        </span>


                        <h2>
                          Không gian & mô tả
                        </h2>


                        <p>
                          Khám phá tầm nhìn và những đặc điểm nổi bật của bất động sản.
                        </p>

                      </div>


                      <div className="pd-experience-heading-icon">

                        <Sparkles
                          size={21}
                        />

                      </div>

                    </div>


                    {property.propertyView && (

                      <div className="pd-experience-view">

                        <div className="pd-experience-view-icon">

                          <Eye
                            size={20}
                          />

                        </div>


                        <div className="pd-experience-view-copy">

                          <span>
                            VIEW
                          </span>


                          <strong>
                            Tầm nhìn từ bất động sản
                          </strong>


                          <p>
                            {property.propertyView}
                          </p>

                        </div>


                        <span className="pd-experience-view-mark">
                          VIEW
                        </span>

                      </div>
                    )}


                    {property.description && (

                      <div className="pd-experience-description">

                        <div className="pd-experience-description-head">

                          <div className="pd-experience-description-icon">

                            <FileText
                              size={19}
                            />

                          </div>


                          <div>

                            <span>
                              MÔ TẢ CHI TIẾT
                            </span>

                            <h3>
                              Thông tin bất động sản
                            </h3>

                          </div>

                        </div>


                        <div className="pd-experience-description-body">

                          <p>
                            {property.description}
                          </p>

                        </div>

                      </div>
                    )}

                  </section>
                )}


                {/* INTERIOR + TEXT AMENITIES */}

                {hasLifestyleDetails && (

                  <DetailSection
                    title="Nội thất & tiện ích"
                    subtitle="Thông tin chi tiết do Agent cập nhật cho bất động sản"
                  >

                    <div className="pd-text-detail-list">

                      {property.interiorDescription && (

                        <TextDetailBlock
                          icon={
                            <Sofa />
                          }
                          title="Danh mục nội thất"
                          text={
                            property.interiorDescription
                          }
                        />
                      )}


                      {property.buildingAmenitiesText && (

                        <TextDetailBlock
                          icon={
                            <Building2 />
                          }
                          title="Tiện ích trong tòa nhà"
                          text={
                            property.buildingAmenitiesText
                          }
                        />
                      )}


                      {property.externalAmenitiesText && (

                        <TextDetailBlock
                          icon={
                            <MapPin />
                          }
                          title="Tiện ích ngoại khu"
                          text={
                            property.externalAmenitiesText
                          }
                        />
                      )}

                    </div>

                  </DetailSection>
                )}


                {/* AMENITIES */}

                {Array.isArray(
                  property.amenities
                )
                  &&
                  property.amenities.length
                  >
                  0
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


                {/* INQUIRY */}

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
                        Để lại thông tin. Đội ngũ GDBDS sẽ tiếp nhận và liên hệ lại với bạn trong thời gian sớm nhất.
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
                        placeholder="Tôi muốn được tư vấn thêm về bất động sản này..."
                      />

                    </InquiryField>


                    <div className="pd-inquiry-submit-row">

                      <span>
                        Thông tin của bạn được dùng để liên hệ tư vấn về bất động sản này.
                      </span>


                      <button
                        type="submit"
                        className="pd-inquiry-submit"
                        disabled={
                          inquirySubmitting
                        }
                      >

                        {inquirySubmitting
                          ? (

                            <LoaderCircle
                              size={17}
                              className="pd-spin"
                            />

                          )
                          : (

                            <Send
                              size={17}
                            />
                          )
                        }


                        {
                          inquirySubmitting
                            ? "Đang gửi..."
                            : "Gửi yêu cầu tư vấn"
                        }

                      </button>

                    </div>

                  </form>

                </section>

              </main>


              {/* SIDEBAR */}

              <aside className="pd-sidebar">

                <div className="pd-price-card">

                  <span className="pd-price-label">
                    {
                      isRent
                        ? "GIÁ THUÊ"
                        : "GIÁ BÁN"
                    }
                  </span>


                  <div className="pd-price">

                    {
                      displayPrice
                    }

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
                      {
                        property.code
                        ||
                        "—"
                      }
                    </strong>

                  </div>


                  {property.project && (

                    <div className="pd-meta">

                      <span>
                        Dự án
                      </span>


                      <Link
                        to={
                          `/projects/${property.project.slug}`
                        }
                        className="pd-project-sidebar-link"
                      >

                        {property.project.name}

                        <ArrowRight
                          size={13}
                        />

                      </Link>

                    </div>
                  )}


                  <div className="pd-meta">

                    <span>
                      Loại BĐS
                    </span>

                    <strong>
                      {
                        property
                          .propertyType
                          ?.name
                        ||
                        "—"
                      }
                    </strong>

                  </div>


                  <div className="pd-meta">

                    <span>
                      Giao dịch
                    </span>

                    <strong>
                      {
                        property.transactionType
                        ===
                        "SALE"
                          ? "Bán"
                          : "Cho thuê"
                      }
                    </strong>

                  </div>


                  <div className="pd-meta">

                    <span>
                      Trạng thái
                    </span>


                    <strong className="pd-status">

                      <CheckCircle2
                        size={14}
                      />

                      {
                        translateStatus(
                          property.status
                        )
                      }

                    </strong>

                  </div>


                  <a
                    href="#inquiry"
                    className="pd-contact-button"
                  >

                    <MessageSquareText
                      size={17}
                    />

                    Liên hệ tư vấn

                  </a>


                  <div className="pd-sidebar-note">

                    <ShieldCheck
                      size={15}
                    />

                    <span>
                      Thông tin được cung cấp từ hệ thống GDBDS.
                    </span>

                  </div>

                </div>

              </aside>

            </div>

          </div>

        </section>


        {/* SIMILAR */}

        {similar.length
          >
          0
          && (

            <section className="pd-similar">

              <div className="pd-container">

                <div className="pd-similar-heading">

                  <span>
                    GỢI Ý THÊM
                  </span>

                  <h2>
                    Bất động sản tương tự
                  </h2>

                  <p>
                    Một số lựa chọn khác có thể phù hợp với nhu cầu của bạn.
                  </p>

                </div>


                <PropertyGrid
                  properties={
                    similar
                  }
                />

              </div>

            </section>
          )
        }

      </div>

    </>
  );
}


/* =====================================================
   SMALL COMPONENTS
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


function DealInfo({
  icon,
  label,
  value,
}) {

  return (

    <div className="pd-deal-card">

      <div className="pd-deal-card-icon">
        {icon}
      </div>


      <div className="pd-deal-card-content">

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


function TextDetailBlock({
  icon,
  title,
  text,
}) {

  return (

    <div className="pd-text-detail">

      <div className="pd-text-detail-heading">

        <div className="pd-text-detail-icon">
          {icon}
        </div>


        <h3>
          {title}
        </h3>

      </div>


      <p>
        {text}
      </p>

    </div>
  );
}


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
          <b>*</b>
        )}

      </span>


      {children}

    </label>
  );
}


/* =====================================================
   HELPERS
===================================================== */

function formatTransactionPrice(
  value,
  currency = "VND",
  transactionType
) {

  if (
    transactionType
    ===
    "RENT"
  ) {

    if (
      value
      ==
      null
    ) {

      return "Liên hệ";
    }


    const price =
      Number(value);


    if (
      !Number.isFinite(
        price
      )
    ) {

      return "Liên hệ";
    }


    const formatted =
      new Intl.NumberFormat(
        "vi-VN"
      ).format(
        price
      );


    return (
      currency
      ===
      "VND"
        ? `${formatted} đ / tháng`
        : `${formatted} ${currency} / tháng`
    );
  }


  return formatPrice(
    value,
    currency
  );
}


function formatPrice(
  value,
  currency = "VND"
) {

  if (
    value
    ==
    null
  ) {

    return "Liên hệ";
  }


  const price =
    Number(value);


  if (
    !Number.isFinite(
      price
    )
  ) {

    return "Liên hệ";
  }


  if (
    currency
    ===
    "VND"
    &&
    price
    >=
    1_000_000_000
  ) {

    return (
      new Intl.NumberFormat(
        "vi-VN",
        {
          maximumFractionDigits: 2,
        }
      ).format(
        price
        /
        1_000_000_000
      )
      +
      " tỷ"
    );
  }


  if (
    currency
    ===
    "VND"
    &&
    price
    >=
    1_000_000
  ) {

    return (
      new Intl.NumberFormat(
        "vi-VN",
        {
          maximumFractionDigits: 2,
        }
      ).format(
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
    ).format(
      price
    )
    +
    " "
    +
    currency
  );
}


function formatNumber(
  value
) {

  if (
    value
    ==
    null
    ||
    value
    ===
    ""
  ) {

    return "—";
  }


  const number =
    Number(value);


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
      maximumFractionDigits: 2,
    }
  ).format(
    number
  );
}


function getApiErrorMessage(
  error
) {

  const data =
    error?.response?.data;


  if (
    typeof data
    ===
    "string"
    &&
    data.trim()
  ) {

    return data;
  }


  if (data?.message) {
    return data.message;
  }


  if (data?.error) {
    return data.error;
  }


  if (
    Array.isArray(
      data?.errors
    )
    &&
    data.errors.length
    >
    0
  ) {

    const firstError =
      data.errors[0];


    if (
      typeof firstError
      ===
      "string"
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


function hasValidCoordinates(
  latitude,
  longitude
) {

  if (
    latitude
    ==
    null
    ||
    longitude
    ==
    null
    ||
    latitude
    ===
    ""
    ||
    longitude
    ===
    ""
  ) {

    return false;
  }


  const lat =
    Number(latitude);


  const lng =
    Number(longitude);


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


function translateDirection(
  value
) {

  const map = {
    NORTH: "Bắc",
    SOUTH: "Nam",
    EAST: "Đông",
    WEST: "Tây",
    NORTHEAST: "Đông Bắc",
    NORTHWEST: "Tây Bắc",
    SOUTHEAST: "Đông Nam",
    SOUTHWEST: "Tây Nam",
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
    NONE: "Không nội thất",
    BASIC: "Nội thất cơ bản",
    FULL: "Full nội thất",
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
    PINK_BOOK: "Sổ hồng",
    SALE_CONTRACT: "Hợp đồng mua bán",
    WAITING_BOOK: "Đang chờ sổ",
    OTHER: "Khác",
  };


  return (
    map[value]
    ||
    "—"
  );
}


function translateSaleTransferType(
  value
) {

  const map = {
    BOOK_TRANSFER: "Sang sổ",
    SALE_CONTRACT_TRANSFER: "Sang HĐMB",
  };


  return (
    map[value]
    ||
    "—"
  );
}


function translateOccupancyStatus(
  value
) {

  const map = {
    VACANT: "Đang để trống",
    LONG_TERM_CONTRACT: "HĐ dài hạn",
    BUSINESS: "Kinh doanh",
    OCCUPIED: "Đang ở",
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
    AVAILABLE: "Đang có sẵn",
    RESERVED: "Đã giữ chỗ",
    SOLD: "Đã bán",
    RENTED: "Đã cho thuê",
    HIDDEN: "Đã ẩn",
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
   STYLES
===================================================== */

const DETAIL_PAGE_STYLES = `

.pd-page {
  --pd-red: #d71920;
  --pd-red-dark: #ae1016;
  --pd-red-soft: #fff1f2;
  --pd-red-softer: #fff8f8;

  --pd-dark: #272727;
  --pd-text: #565656;
  --pd-muted: #898989;
  --pd-border: #e9e9e9;

  min-height: 100vh;

  background:
    linear-gradient(
      180deg,
      #ffffff 0,
      #fafafa 360px,
      #fafafa 100%
    );

  color:
    var(--pd-text);
}


.pd-container {
  width:
    min(
      1180px,
      calc(
        100% - 40px
      )
    );

  margin:
    0 auto;
}


/* LOADING */

.pd-loading {
  min-height:
    calc(
      100vh - 140px
    );

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  gap: 10px;

  color:
    var(--pd-red);
}


.pd-loading strong {
  color:
    #707070;

  font-size:
    11px;
}


/* ERROR */

.pd-error-page {
  min-height:
    calc(
      100vh - 120px
    );

  display: flex;
  align-items: center;

  padding:
    50px 0;

  background:
    #fafafa;
}


.pd-error-card {
  min-height:
    320px;

  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  padding:
    35px;

  border:
    1px solid
    #ecdada;

  border-radius:
    18px;

  background:
    #ffffff;

  color:
    #888888;

  text-align:
    center;

  box-shadow:
    0 14px 38px
    rgba(
      60,
      20,
      20,
      .06
    );
}


.pd-error-card > svg {
  color:
    var(--pd-red);
}


.pd-error-card h1 {
  margin:
    12px 0 5px;

  color:
    #333333;

  font-size:
    20px;
}


.pd-error-card p {
  margin:
    0;

  font-size:
    10px;
}


.pd-error-card a {
  min-height:
    40px;

  display:
    inline-flex;

  align-items:
    center;

  gap:
    5px;

  margin-top:
    16px;

  padding:
    0 14px;

  border-radius:
    9px;

  background:
    var(--pd-red);

  color:
    #ffffff;

  font-size:
    9px;

  font-weight:
    800;

  text-decoration:
    none;
}


/* GALLERY */

.pd-top {
  padding:
    23px 0 0;
}


.pd-back {
  width:
    fit-content;

  display:
    inline-flex;

  align-items:
    center;

  gap:
    5px;

  margin-bottom:
    13px;

  color:
    #696969;

  font-size:
    9px;

  font-weight:
    750;

  text-decoration:
    none;

  transition:
    color .18s ease,
    transform .18s ease;
}


.pd-back:hover {
  color:
    var(--pd-red);

  transform:
    translateX(-2px);
}


.pd-gallery {
  position:
    relative;

  overflow:
    hidden;

  border:
    1px solid
    #ededed;

  border-radius:
    20px;

  background:
    #f6f6f6;

  box-shadow:
    0 16px 42px
    rgba(
      35,
      20,
      20,
      .08
    );
}


.pd-gallery button:focus,
.pd-gallery button:focus-visible {
  outline:
    none !important;
}


.pd-gallery button.active,
.pd-gallery button[aria-selected="true"],
.pd-gallery button[aria-current="true"],
.pd-gallery [class*="thumbnail"].active,
.pd-gallery [class*="thumb"].active {
  border-color:
    var(--pd-red) !important;

  box-shadow:
    0 0 0 2px
    rgba(
      215,
      25,
      32,
      .13
    ) !important;
}


.pd-gallery button.active span,
.pd-gallery button[aria-selected="true"] span,
.pd-gallery button[aria-current="true"] span,
.pd-gallery [class*="thumbnail"].active span,
.pd-gallery [class*="thumb"].active span {
  background:
    var(--pd-red) !important;

  border-color:
    var(--pd-red) !important;

  color:
    #ffffff !important;
}


.pd-gallery button:hover {
  border-color:
    rgba(
      215,
      25,
      32,
      .55
    ) !important;
}


.pd-favorite {
  position:
    absolute;

  z-index:
    20;

  right:
    17px;

  top:
    17px;
}


/* HEADING */

.pd-heading-section {
  padding:
    26px 0 0;
}


.pd-heading-grid {
  display:
    grid;

  grid-template-columns:
    minmax(
      0,
      1fr
    )
    auto;

  align-items:
    flex-start;

  gap:
    30px;
}


.pd-tags {
  display:
    flex;

  flex-wrap:
    wrap;

  gap:
    7px;
}


.pd-tag {
  min-height:
    27px;

  display:
    inline-flex;

  align-items:
    center;

  gap:
    5px;

  padding:
    0 9px;

  border:
    1px solid
    transparent;

  border-radius:
    999px;

  font-size:
    8px;

  font-weight:
    800;
}


.pd-tag-sale,
.pd-tag-rent,
.pd-tag-verified {
  border-color:
    #efc7c9;

  background:
    var(--pd-red-soft);

  color:
    var(--pd-red);
}


.pd-tag-featured {
  border-color:
    var(--pd-red);

  background:
    var(--pd-red);

  color:
    #ffffff;
}


.pd-title {
  max-width:
    850px;

  margin:
    12px 0 10px;

  color:
    #252525;

  font-size:
    clamp(
      27px,
      3vw,
      39px
    );

  line-height:
    1.18;

  letter-spacing:
    -.03em;
}


.pd-location {
  display:
    flex;

  align-items:
    flex-start;

  gap:
    7px;

  color:
    #747474;

  font-size:
    11px;

  line-height:
    1.55;
}


.pd-location svg {
  flex-shrink:
    0;

  color:
    var(--pd-red);
}


.pd-project-chip {
  width:
    fit-content;

  max-width:
    100%;

  display:
    inline-flex;

  align-items:
    center;

  gap:
    7px;

  margin-top:
    13px;

  padding:
    8px 10px;

  border:
    1px solid
    #efd0d2;

  border-radius:
    999px;

  background:
    var(--pd-red-softer);

  color:
    #6d5a5b;

  font-size:
    9px;

  font-weight:
    700;

  text-decoration:
    none;
}


.pd-project-chip > svg,
.pd-project-chip > strong {
  color:
    var(--pd-red);
}


/* PRICE */

.pd-heading-price {
  min-width:
    230px;

  padding:
    19px 20px;

  border:
    1px solid
    #ecdada;

  border-radius:
    16px;

  background:
    linear-gradient(
      180deg,
      #ffffff,
      #fff8f8
    );

  box-shadow:
    0 10px 28px
    rgba(
      65,
      20,
      22,
      .06
    );
}


.pd-heading-price > span {
  display:
    block;

  color:
    #929292;

  font-size:
    8px;

  font-weight:
    750;
}


.pd-heading-price strong {
  display:
    block;

  margin-top:
    6px;

  color:
    var(--pd-red);

  font-size:
    25px;

  font-weight:
    900;
}


.pd-heading-price small {
  display:
    block;

  margin-top:
    5px;

  color:
    #777777;

  font-size:
    9px;
}


/* STATS */

.pd-main-stats {
  display:
    grid;

  grid-template-columns:
    repeat(
      4,
      minmax(
        0,
        1fr
      )
    );

  margin-top:
    24px;

  overflow:
    hidden;

  border:
    1px solid
    var(--pd-border);

  border-radius:
    17px;

  background:
    #ffffff;
}


.pd-stat {
  min-width:
    0;

  display:
    flex;

  align-items:
    center;

  gap:
    11px;

  padding:
    18px;

  border-right:
    1px solid
    #eeeeee;
}


.pd-stat:last-child {
  border-right:
    0;
}


.pd-stat-icon {
  width:
    40px;

  height:
    40px;

  flex-shrink:
    0;

  display:
    grid;

  place-items:
    center;

  border-radius:
    10px;

  background:
    var(--pd-red-soft);

  color:
    var(--pd-red);
}


.pd-stat span {
  display:
    block;

  color:
    #929292;

  font-size:
    8px;
}


.pd-stat strong {
  display:
    block;

  margin-top:
    3px;

  color:
    #3e3e3e;

  font-size:
    11px;
}


/* BODY */

.pd-body {
  padding:
    23px 0 58px;
}


.pd-layout {
  display:
    grid;

  grid-template-columns:
    minmax(
      0,
      1fr
    )
    300px;

  gap:
    22px;

  align-items:
    start;
}


.pd-content {
  min-width:
    0;

  display:
    flex;

  flex-direction:
    column;

  gap:
    17px;
}


/* SECTIONS */

.pd-section {
  padding:
    23px;

  overflow:
    hidden;

  border:
    1px solid
    var(--pd-border);

  border-radius:
    17px;

  background:
    #ffffff;

  box-shadow:
    0 7px 24px
    rgba(
      35,
      25,
      25,
      .035
    );
}


.pd-section-heading {
  margin-bottom:
    17px;
}


.pd-section-heading h2 {
  margin:
    0;

  color:
    #303030;

  font-size:
    19px;
}


.pd-section-heading p {
  margin:
    5px 0 0;

  color:
    #898989;

  font-size:
    9px;
}


/* PROJECT */

.pd-project-card {
  display:
    grid;

  grid-template-columns:
    auto
    minmax(
      0,
      1fr
    )
    auto;

  align-items:
    center;

  gap:
    14px;

  padding:
    17px;

  border:
    1px solid
    #efd7d8;

  border-radius:
    14px;

  background:
    linear-gradient(
      135deg,
      #ffffff,
      #fff6f6
    );

  color:
    inherit;

  text-decoration:
    none;
}


.pd-project-card-icon {
  width:
    48px;

  height:
    48px;

  display:
    grid;

  place-items:
    center;

  border-radius:
    12px;

  background:
    var(--pd-red);

  color:
    #ffffff;
}


.pd-project-card-content {
  min-width:
    0;
}


.pd-project-card-content > span {
  display:
    block;

  color:
    var(--pd-red);

  font-size:
    7px;

  font-weight:
    850;
}


.pd-project-card-content h3 {
  margin:
    5px 0 0;

  color:
    #343434;

  font-size:
    14px;
}


.pd-project-card-content small {
  display:
    block;

  margin-top:
    4px;

  color:
    #8e8e8e;

  font-size:
    8px;
}


.pd-project-card-content p {
  display:
    flex;

  align-items:
    flex-start;

  gap:
    5px;

  margin:
    7px 0 0;

  color:
    #707070;

  font-size:
    8px;
}


.pd-project-card-action {
  display:
    flex;

  align-items:
    center;

  gap:
    6px;

  color:
    var(--pd-red);

  font-size:
    8px;

  font-weight:
    800;
}


/* SPECS */

.pd-spec-grid {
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
    10px;
}


.pd-spec {
  display:
    flex;

  align-items:
    center;

  gap:
    10px;

  padding:
    12px;

  border:
    1px solid
    #ececec;

  border-radius:
    11px;

  background:
    #fffdfd;
}


.pd-spec-icon {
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

  border-radius:
    9px;

  background:
    var(--pd-red-soft);

  color:
    var(--pd-red);
}


.pd-spec-content span {
  display:
    block;

  color:
    #929292;

  font-size:
    7px;
}


.pd-spec-content strong {
  display:
    block;

  margin-top:
    3px;

  color:
    #454545;

  font-size:
    9px;
}


/* LOCATION */

.pd-address {
  display:
    flex;

  align-items:
    flex-start;

  gap:
    10px;

  margin-bottom:
    14px;

  padding:
    13px;

  border:
    1px solid
    #f0e1e2;

  border-radius:
    12px;

  background:
    #fffafa;
}


.pd-address-icon {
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
    var(--pd-red-soft);

  color:
    var(--pd-red);
}


.pd-address span {
  display:
    block;

  color:
    #929292;

  font-size:
    7px;
}


.pd-address strong {
  display:
    block;

  margin-top:
    4px;

  color:
    #4a4a4a;

  font-size:
    9px;

  line-height:
    1.55;
}


.pd-map-wrapper {
  overflow:
    hidden;

  border:
    1px solid
    #e8e8e8;

  border-radius:
    13px;

  background:
    #f5f5f5;
}


.pd-map-wrapper iframe {
  width:
    100%;

  min-height:
    360px;

  border:
    0;
}


.pd-map-empty {
  min-height:
    270px;

  display:
    flex;

  flex-direction:
    column;

  align-items:
    center;

  justify-content:
    center;

  gap:
    7px;

  padding:
    25px;

  color:
    #909090;

  text-align:
    center;
}


.pd-map-empty > svg {
  color:
    var(--pd-red);
}


/* =====================================================
   EXPERIENCE
===================================================== */

.pd-experience {
  position:
    relative;

  overflow:
    hidden;

  padding:
    28px;

  border:
    1px solid
    #e8e8e8;

  border-radius:
    22px;

  background:
    #ffffff;

  box-shadow:
    0 12px 34px
    rgba(
      35,
      25,
      25,
      .045
    );
}


/* HEADER */

.pd-experience-heading {
  display:
    flex;

  align-items:
    flex-start;

  justify-content:
    space-between;

  gap:
    20px;

  margin-bottom:
    23px;
}


.pd-experience-eyebrow {
  display:
    block;

  margin-bottom:
    7px;

  color:
    var(--pd-red);

  font-size:
    7.5px;

  font-weight:
    900;

  letter-spacing:
    .14em;
}


.pd-experience-heading h2 {
  margin:
    0;

  color:
    #272727;

  font-size:
    23px;

  font-weight:
    850;

  letter-spacing:
    -.025em;
}


.pd-experience-heading p {
  max-width:
    570px;

  margin:
    7px 0 0;

  color:
    #8b8b8b;

  font-size:
    9px;

  line-height:
    1.7;
}


.pd-experience-heading-icon {
  width:
    44px;

  height:
    44px;

  flex-shrink:
    0;

  display:
    grid;

  place-items:
    center;

  border:
    1px solid
    #efd4d5;

  border-radius:
    50%;

  background:
    #fff6f6;

  color:
    var(--pd-red);
}


/* VIEW */

.pd-experience-view {
  position:
    relative;

  overflow:
    hidden;

  display:
    grid;

  grid-template-columns:
    48px
    minmax(
      0,
      1fr
    )
    auto;

  align-items:
    center;

  gap:
    15px;

  margin-bottom:
    15px;

  padding:
    19px 20px;

  border:
    1px solid
    #efd6d7;

  border-radius:
    16px;

  background:
    linear-gradient(
      105deg,
      #fff2f3 0%,
      #fff9f9 52%,
      #ffffff 100%
    );
}


.pd-experience-view-icon {
  width:
    48px;

  height:
    48px;

  display:
    grid;

  place-items:
    center;

  border-radius:
    14px;

  background:
    var(--pd-red);

  color:
    #ffffff;

  box-shadow:
    0 8px 20px
    rgba(
      215,
      25,
      32,
      .16
    );
}


.pd-experience-view-copy {
  min-width:
    0;
}


.pd-experience-view-copy > span {
  display:
    block;

  margin-bottom:
    3px;

  color:
    var(--pd-red);

  font-size:
    7px;

  font-weight:
    900;

  letter-spacing:
    .12em;
}


.pd-experience-view-copy strong {
  display:
    block;

  margin-bottom:
    6px;

  color:
    #313131;

  font-size:
    13px;
}


.pd-experience-view-copy p {
  margin:
    0;

  color:
    #5c5c5c;

  font-size:
    10.5px;

  line-height:
    1.8;

  white-space:
    pre-line;
}


.pd-experience-view-mark {
  color:
    rgba(
      215,
      25,
      32,
      .09
    );

  font-size:
    38px;

  font-weight:
    950;

  letter-spacing:
    -.05em;

  pointer-events:
    none;
}


/* DESCRIPTION */

.pd-experience-description {
  padding:
    22px;

  border:
    1px solid
    #ededed;

  border-radius:
    16px;

  background:
    #ffffff;
}


.pd-experience-description-head {
  display:
    flex;

  align-items:
    center;

  gap:
    11px;

  margin-bottom:
    18px;
}


.pd-experience-description-icon {
  width:
    40px;

  height:
    40px;

  flex-shrink:
    0;

  display:
    grid;

  place-items:
    center;

  border-radius:
    11px;

  background:
    var(--pd-red-soft);

  color:
    var(--pd-red);
}


.pd-experience-description-head span {
  display:
    block;

  margin-bottom:
    3px;

  color:
    var(--pd-red);

  font-size:
    7px;

  font-weight:
    900;

  letter-spacing:
    .12em;
}


.pd-experience-description-head h3 {
  margin:
    0;

  color:
    #303030;

  font-size:
    15px;

  font-weight:
    820;
}


.pd-experience-description-body {
  padding:
    18px 20px;

  border-radius:
    13px;

  background:
    #fafafa;
}


.pd-experience-description-body p {
  margin:
    0;

  color:
    #525252;

  font-size:
    10.5px;

  line-height:
    2;

  white-space:
    pre-line;
}


/* AMENITIES */

.pd-amenity-list {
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
    8px;
}


.pd-amenity {
  display:
    flex;

  align-items:
    center;

  gap:
    7px;

  padding:
    10px;

  border:
    1px solid
    #ececec;

  border-radius:
    9px;

  background:
    #fffdfd;

  color:
    #555555;

  font-size:
    8px;

  font-weight:
    700;
}


.pd-amenity-icon {
  display:
    inline-flex;

  color:
    var(--pd-red);
}


/* SIDEBAR */

.pd-sidebar {
  min-width:
    0;
}


.pd-price-card {
  position:
    sticky;

  top:
    95px;

  padding:
    22px;

  border:
    1px solid
    #ead9da;

  border-radius:
    17px;

  background:
    #ffffff;

  box-shadow:
    0 14px 38px
    rgba(
      50,
      20,
      22,
      .075
    );
}


.pd-price-label {
  display:
    block;

  color:
    var(--pd-red);

  font-size:
    8px;

  font-weight:
    850;
}


.pd-price {
  margin-top:
    7px;

  color:
    var(--pd-red);

  font-size:
    27px;

  font-weight:
    900;
}


.pd-negotiable {
  display:
    inline-flex;

  margin-top:
    7px;

  padding:
    5px 8px;

  border:
    1px solid
    #efc8ca;

  border-radius:
    999px;

  background:
    var(--pd-red-soft);

  color:
    var(--pd-red);

  font-size:
    8px;

  font-weight:
    800;
}


.pd-card-divider {
  height:
    1px;

  margin:
    18px 0;

  background:
    #eeeeee;
}


.pd-meta {
  display:
    flex;

  align-items:
    flex-start;

  justify-content:
    space-between;

  gap:
    12px;

  margin-bottom:
    13px;
}


.pd-meta > span {
  color:
    #929292;

  font-size:
    9px;
}


.pd-meta > strong {
  max-width:
    170px;

  color:
    #444444;

  font-size:
    9px;

  text-align:
    right;
}


.pd-project-sidebar-link {
  max-width:
    170px;

  display:
    inline-flex;

  align-items:
    center;

  justify-content:
    flex-end;

  gap:
    5px;

  color:
    var(--pd-red);

  font-size:
    9px;

  font-weight:
    800;

  text-align:
    right;

  text-decoration:
    none;
}


.pd-status {
  display:
    inline-flex;

  align-items:
    center;

  gap:
    5px;

  color:
    var(--pd-red) !important;
}


.pd-contact-button {
  min-height:
    45px;

  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  gap:
    7px;

  margin-top:
    19px;

  border-radius:
    10px;

  background:
    linear-gradient(
      135deg,
      #df1b22,
      #b10e15
    );

  color:
    #ffffff;

  font-size:
    10px;

  font-weight:
    800;

  text-decoration:
    none;

  box-shadow:
    0 8px 19px
    rgba(
      215,
      25,
      32,
      .19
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
    14px;

  padding:
    10px;

  border:
    1px solid
    #f0e2e3;

  border-radius:
    9px;

  background:
    #fffafa;

  color:
    #858585;

  font-size:
    8px;

  line-height:
    1.55;
}


.pd-sidebar-note svg {
  color:
    var(--pd-red);
}


/* INQUIRY */

.pd-inquiry {
  scroll-margin-top:
    100px;

  padding:
    26px;

  border:
    1px solid
    #ecd6d7;

  border-radius:
    17px;

  background:
    linear-gradient(
      145deg,
      #ffffff,
      #fff7f7
    );
}


.pd-inquiry-heading {
  display:
    flex;

  align-items:
    flex-start;

  gap:
    13px;

  margin-bottom:
    21px;
}


.pd-inquiry-heading-icon {
  width:
    44px;

  height:
    44px;

  flex-shrink:
    0;

  display:
    grid;

  place-items:
    center;

  border-radius:
    11px;

  background:
    var(--pd-red-soft);

  color:
    var(--pd-red);
}


.pd-inquiry-eyebrow {
  display:
    block;

  margin-bottom:
    4px;

  color:
    var(--pd-red);

  font-size:
    8px;

  font-weight:
    850;
}


.pd-inquiry-heading h2 {
  margin:
    0 0 5px;

  color:
    #333333;

  font-size:
    19px;
}


.pd-inquiry-heading p {
  max-width:
    620px;

  margin:
    0;

  color:
    #828282;

  font-size:
    9px;

  line-height:
    1.7;
}


.pd-inquiry-grid {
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
    13px;
}


.pd-inquiry-field {
  min-width:
    0;

  display:
    flex;

  flex-direction:
    column;

  gap:
    6px;
}


.pd-inquiry-field-full {
  margin-top:
    13px;
}


.pd-inquiry-label {
  display:
    flex;

  align-items:
    center;

  gap:
    6px;

  color:
    #555555;

  font-size:
    9px;

  font-weight:
    750;
}


.pd-inquiry-label svg,
.pd-inquiry-label b {
  color:
    var(--pd-red);
}


.pd-inquiry-field input,
.pd-inquiry-field textarea {
  width:
    100%;

  box-sizing:
    border-box;

  border:
    1px solid
    #e2e2e2;

  border-radius:
    9px;

  outline:
    none;

  background:
    #ffffff;

  color:
    #3f3f3f;

  font-family:
    inherit;

  font-size:
    10px;
}


.pd-inquiry-field input {
  min-height:
    43px;

  padding:
    0 11px;
}


.pd-inquiry-field textarea {
  min-height:
    115px;

  padding:
    10px 11px;

  resize:
    vertical;

  line-height:
    1.6;
}


.pd-inquiry-field input:focus,
.pd-inquiry-field textarea:focus {
  border-color:
    var(--pd-red);

  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .07
    );
}


.pd-inquiry-field input[readonly] {
  background:
    #f8f8f8;
}


.pd-inquiry-submit-row {
  display:
    flex;

  align-items:
    center;

  justify-content:
    space-between;

  gap:
    18px;

  margin-top:
    17px;
}


.pd-inquiry-submit-row > span {
  max-width:
    450px;

  color:
    #909090;

  font-size:
    8px;
}


.pd-inquiry-submit {
  min-width:
    180px;

  min-height:
    43px;

  display:
    inline-flex;

  align-items:
    center;

  justify-content:
    center;

  gap:
    7px;

  padding:
    0 15px;

  border:
    0;

  border-radius:
    10px;

  background:
    var(--pd-red);

  color:
    #ffffff;

  font-size:
    9px;

  font-weight:
    800;

  cursor:
    pointer;
}


.pd-inquiry-submit:hover:not(:disabled) {
  background:
    var(--pd-red-dark);
}


.pd-inquiry-submit:disabled {
  opacity:
    .6;

  cursor:
    not-allowed;
}


.pd-inquiry-error,
.pd-inquiry-success {
  margin-bottom:
    15px;

  padding:
    11px 13px;

  border-radius:
    9px;

  font-size:
    9px;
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

  gap:
    8px;

  border:
    1px solid
    #efc9cb;

  background:
    #fff5f5;

  color:
    var(--pd-red-dark);
}


/* SIMILAR */

.pd-similar {
  padding:
    50px 0 65px;

  border-top:
    1px solid
    #eeeeee;

  background:
    #ffffff;
}


.pd-similar-heading {
  margin-bottom:
    23px;
}


.pd-similar-heading > span {
  display:
    block;

  margin-bottom:
    5px;

  color:
    var(--pd-red);

  font-size:
    8px;

  font-weight:
    850;
}


.pd-similar-heading h2 {
  margin:
    0;

  color:
    #303030;

  font-size:
    25px;
}


.pd-similar-heading p {
  margin:
    6px 0 0;

  color:
    #898989;

  font-size:
    9px;
}


/* SPINNER */

.pd-spin {
  animation:
    pdSpin
    .8s
    linear
    infinite;
}


@keyframes pdSpin {

  to {
    transform:
      rotate(360deg);
  }
}


/* RESPONSIVE */

@media (
  max-width: 1050px
) {

  .pd-layout {
    grid-template-columns:
      1fr;
  }


  .pd-sidebar {
    order:
      -1;
  }


  .pd-price-card {
    position:
      static;
  }


  .pd-heading-grid {
    grid-template-columns:
      1fr;
  }


  .pd-heading-price {
    display:
      none;
  }
}


@media (
  max-width: 760px
) {

  .pd-container {
    width:
      calc(
        100% - 24px
      );
  }


  .pd-title {
    font-size:
      29px;
  }


  .pd-main-stats {
    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }


  .pd-stat:nth-child(2) {
    border-right:
      0;
  }


  .pd-stat:nth-child(-n + 2) {
    border-bottom:
      1px solid
      #eeeeee;
  }


  .pd-spec-grid {
    grid-template-columns:
      1fr;
  }


  .pd-amenity-list {
    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }


  .pd-experience {
    padding:
      21px;
  }


  .pd-experience-view-mark {
    display:
      none;
  }


  .pd-experience-view {
    grid-template-columns:
      46px
      minmax(
        0,
        1fr
      );
  }


  .pd-inquiry {
    padding:
      20px 17px;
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


  .pd-project-card {
    grid-template-columns:
      auto
      minmax(
        0,
        1fr
      );
  }


  .pd-project-card-action {
    grid-column:
      1 / -1;

    justify-content:
      flex-end;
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
      0;

    border-bottom:
      1px solid
      #eeeeee;
  }


  .pd-stat:last-child {
    border-bottom:
      0;
  }


  .pd-title {
    font-size:
      25px;
  }


  .pd-section,
  .pd-experience {
    padding:
      17px;
  }


  .pd-experience-heading {
    align-items:
      center;
  }


  .pd-experience-heading-icon {
    width:
      40px;

    height:
      40px;
  }


  .pd-experience-heading h2 {
    font-size:
      18px;
  }


  .pd-experience-view {
    grid-template-columns:
      1fr;

    gap:
      11px;

    padding:
      17px;
  }


  .pd-experience-view-icon {
    width:
      41px;

    height:
      41px;
  }


  .pd-experience-description {
    padding:
      17px;
  }


  .pd-experience-description-body {
    padding:
      15px;
  }


  .pd-amenity-list {
    grid-template-columns:
      1fr;
  }


  .pd-price-card {
    padding:
      19px;
  }


  .pd-price {
    font-size:
      24px;
  }
}


/* =====================================================
   SALE / RENT DETAILS
===================================================== */

.pd-deal-grid {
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
    10px;
}


.pd-deal-card {
  min-width:
    0;

  display:
    flex;

  align-items:
    center;

  gap:
    11px;

  padding:
    14px;

  border:
    1px solid
    #ececec;

  border-radius:
    12px;

  background:
    #fffdfd;
}


.pd-deal-card-icon {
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
    var(--pd-red-soft);

  color:
    var(--pd-red);
}


.pd-deal-card-icon svg {
  width:
    18px;

  height:
    18px;
}


.pd-deal-card-content {
  min-width:
    0;
}


.pd-deal-card-content span {
  display:
    block;

  color:
    #929292;

  font-size:
    8px;

  font-weight:
    700;
}


.pd-deal-card-content strong {
  display:
    block;

  margin-top:
    4px;

  color:
    #3f3f3f;

  font-size:
    12px;

  line-height:
    1.45;
}


.pd-text-detail-list {
  display:
    flex;

  flex-direction:
    column;

  gap:
    12px;
}


.pd-deal-grid
+
.pd-text-detail {
  margin-top:
    12px;
}


.pd-text-detail {
  overflow:
    hidden;

  border:
    1px solid
    #ececec;

  border-radius:
    13px;

  background:
    #fffdfd;
}


.pd-text-detail-heading {
  display:
    flex;

  align-items:
    center;

  gap:
    10px;

  padding:
    13px 15px;

  border-bottom:
    1px solid
    #f0e5e5;

  background:
    linear-gradient(
      135deg,
      #ffffff,
      var(--pd-red-softer)
    );
}


.pd-text-detail-icon {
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

  border-radius:
    9px;

  background:
    var(--pd-red-soft);

  color:
    var(--pd-red);
}


.pd-text-detail-icon svg {
  width:
    17px;

  height:
    17px;
}


.pd-text-detail-heading h3 {
  margin:
    0;

  color:
    #3d3d3d;

  font-size:
    13px;
}


.pd-text-detail > p {
  margin:
    0;

  padding:
    15px;

  color:
    #626262;

  font-size:
    10px;

  line-height:
    1.85;

  white-space:
    pre-line;

  overflow-wrap:
    anywhere;
}


@media (
  max-width: 620px
) {

  .pd-deal-grid {
    grid-template-columns:
      1fr;
  }
}

`;