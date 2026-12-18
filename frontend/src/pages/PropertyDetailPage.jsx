
import { useEffect, useState } from "react";
import {
  ArrowRight, Bath, BedDouble, Building2, CheckCircle2, ChevronLeft,
  Compass, FileText, Home, Layers3, LoaderCircle, Mail, MapPin,
  Maximize2, MessageSquareText, Phone, Send, ShieldCheck, Sofa,
  Sparkles, UserRound, Wallet, CalendarDays, BadgeCheck,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import http from "../api/http";
import { propertyApi } from "../api/propertyApi";
import { imageApi } from "../api/imageApi";
import { useAuth } from "../context/AuthContext";
import ImageGallery from "../components/common/ImageGallery";
import FavoriteButton from "../components/property/FavoriteButton";
import PropertyGrid from "../components/property/PropertyGrid";
import ProjectCoverThumbnail from "../components/project/ProjectCoverThumbnail";

const EMPTY_INQUIRY = {
  fullName: "",
  phone: "",
  email: "",
  message: "",
};

// Đổi tên Studio thành Căn hộ khi hiển thị.
function displayPropertyTypeName(name) {
  if (
    String(name ?? "")
      .trim()
      .toLocaleLowerCase("vi-VN") === "studio"
  ) {
    return "Căn hộ";
  }

  return name || "Bất động sản";
}

export default function PropertyDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();

  const [property, setProperty] = useState(null);
  const [images, setImages] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [inquiryForm, setInquiryForm] =
    useState(EMPTY_INQUIRY);

  const [inquirySubmitting, setInquirySubmitting] =
    useState(false);

  const [inquiryError, setInquiryError] = useState("");
  const [inquirySuccess, setInquirySuccess] = useState("");

  useEffect(() => {
    if (!user) return;

    setInquiryForm((current) => ({
      ...current,
      fullName:
        current.fullName ||
        user.fullName ||
        user.name ||
        "",
      phone: current.phone || user.phone || "",
      email: user.email || current.email || "",
    }));
  }, [user]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError("");
        setInquiryError("");
        setInquirySuccess("");
        setProperty(null);
        setImages([]);
        setSimilar([]);

        const response = await propertyApi.getBySlug(slug);

        if (cancelled) return;

        const data = response.data;

        if (!data?.id) {
          throw new Error("Không tìm thấy bất động sản");
        }

        setProperty(data);

        const [imageResult, similarResult] =
          await Promise.allSettled([
            imageApi.getPropertyImages(data.id),
            propertyApi.getSimilar(slug, 4),
          ]);

        if (cancelled) return;

        if (imageResult.status === "fulfilled") {
          setImages(
            Array.isArray(imageResult.value.data)
              ? imageResult.value.data
              : []
          );
        } else {
          console.error(
            "Không tải được ảnh bất động sản:",
            imageResult.reason
          );
        }

        if (similarResult.status === "fulfilled") {
          setSimilar(
            Array.isArray(similarResult.value.data)
              ? similarResult.value.data
              : []
          );
        } else {
          console.error(
            "Không tải được BĐS tương tự:",
            similarResult.reason
          );
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Property Detail Error:", err);

          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Không tìm thấy bất động sản"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    window.scrollTo(0, 0);

    return () => {
      cancelled = true;
    };
  }, [slug]);

  function handleInquiryChange(event) {
    const { name, value } = event.target;

    setInquiryForm((current) => ({
      ...current,
      [name]: value,
    }));

    if (inquiryError) setInquiryError("");
    if (inquirySuccess) setInquirySuccess("");
  }

  async function handleInquirySubmit(event) {
    event.preventDefault();

    if (!property?.id) {
      setInquiryError(
        "Không xác định được bất động sản cần tư vấn."
      );
      return;
    }

    const fullName = inquiryForm.fullName.trim();
    const phone = inquiryForm.phone.trim();
    const email = inquiryForm.email.trim();
    const message = inquiryForm.message.trim();

    if (!fullName || !phone) {
      setInquiryError(
        "Vui lòng nhập họ tên và số điện thoại."
      );
      return;
    }

    try {
      setInquirySubmitting(true);
      setInquiryError("");
      setInquirySuccess("");

      const response = await http.post("/inquiries", {
        propertyId: property.id,
        fullName,
        phone,
        email: email || null,
        message: message || null,
      });

      const inquiryId = response.data?.id;

      setInquirySuccess(
        inquiryId
          ? `Yêu cầu tư vấn #${inquiryId} đã được gửi thành công. Nhân viên sẽ liên hệ với bạn sớm.`
          : "Yêu cầu tư vấn đã được gửi thành công. Nhân viên sẽ liên hệ với bạn sớm."
      );

      setInquiryForm((current) => ({
        ...current,
        message: "",
      }));
    } catch (err) {
      console.error(
        "Không gửi được yêu cầu tư vấn:",
        err
      );

      setInquiryError(getApiErrorMessage(err));
    } finally {
      setInquirySubmitting(false);
    }
  }

  if (loading) {
    return (
      <>
        <style>{DETAIL_STYLES}</style>

        <div className="vtd-loading">
          <LoaderCircle
            size={32}
            className="vtd-spin"
          />
          Đang tải bất động sản...
        </div>
      </>
    );
  }

  if (error || !property) {
    return (
      <>
        <style>{DETAIL_STYLES}</style>

        <div className="vtd-page">
          <div className="vtd-error">
            <Home size={36} />

            <h1>
              Không tìm thấy bất động sản
            </h1>

            <p>
              {error ||
                "Bất động sản không tồn tại hoặc không còn hiển thị."}
            </p>

            <Link to="/properties">
              <ChevronLeft size={18} />
              Quay lại danh sách
            </Link>
          </div>
        </div>
      </>
    );
  }

  const isSale = property.transactionType === "SALE";
  const isRent = property.transactionType === "RENT";

  const displayPrice = formatTransactionPrice(
    property.price,
    property.currency,
    property.transactionType
  );

  // QUAN TRỌNG:
  // Chỉ BĐS cho thuê mới sử dụng nội dung priceNoteText.
  // BĐS bán sẽ không hiển thị, kể cả khi dữ liệu có giá trị.
  const rentalContractNote =
    isRent &&
    typeof property.priceNoteText === "string"
      ? property.priceNoteText.trim()
      : "";

  const hasLifestyleDetails = Boolean(
    property.interiorDescription ||
    property.buildingAmenitiesText ||
    property.externalAmenitiesText
  );

  const projectUrl = property.project?.slug
    ? `/projects/${property.project.slug}`
    : null;

  return (
    <>
      <style>{DETAIL_STYLES}</style>

      <div className="vtd-page">
        <div className="vtd-container">

          {/* QUAY LẠI */}
          <Link
            to="/properties"
            className="vtd-back"
          >
            <ChevronLeft size={18} />
            Quay lại danh sách bất động sản
          </Link>

          {/* HÌNH ẢNH */}
          <div className="vtd-gallery">
            <ImageGallery
              images={images}
              title={property.title}
            />

            <div className="vtd-favorite">
              <FavoriteButton
                propertyId={property.id}
                size={24}
              />
            </div>
          </div>

          {/* TIÊU ĐỀ */}
          <header className="vtd-hero">
            <div className="vtd-tags">
              <span className="vtd-tag vtd-tag-main">
                {isSale
                  ? "Bất động sản bán"
                  : "Bất động sản cho thuê"}
              </span>

              {property.verified && (
                <span className="vtd-tag">
                  <BadgeCheck size={16} />
                  Đã xác minh
                </span>
              )}

              {property.featured && (
                <span className="vtd-tag">
                  <Sparkles size={16} />
                  Nổi bật
                </span>
              )}
            </div>

            <h1>{property.title}</h1>

            {/* KHÔNG HIỂN THỊ MÃ BĐS */}
            <div className="vtd-hero-meta">
              <span>
                <Home size={18} />
                {displayPropertyTypeName(
                  property.propertyType?.name
                )}
              </span>

              {property.project?.name && (
                <span>
                  <Building2 size={18} />
                  {property.project.name}
                </span>
              )}
            </div>
          </header>

          {/* THÔNG SỐ CƠ BẢN */}
          <div className="vtd-stats">
            <QuickStat
              icon={<Maximize2 />}
              label="Diện tích"
              value={
                property.area != null
                  ? `${formatNumber(property.area)} m²`
                  : "—"
              }
            />

            <QuickStat
              icon={<BedDouble />}
              label="Phòng ngủ"
              value={property.bedrooms ?? "—"}
            />

            <QuickStat
              icon={<Bath />}
              label="Phòng WC"
              value={property.bathrooms ?? "—"}
            />

            <QuickStat
              icon={<Compass />}
              label="Hướng"
              value={translateDirection(
                property.direction
              )}
            />
          </div>

          <div className="vtd-layout">
            <main className="vtd-content">

              {/* THÔNG TIN DỰ ÁN */}
              {property.project && (
                <ContentSection
                  title="Thông tin dự án"
                  subtitle="Dự án mà bất động sản này trực thuộc"
                  icon={<Building2 />}
                >
                  {projectUrl ? (
                    <Link
                      to={projectUrl}
                      className="vtd-project-card"
                    >
                      <div className="vtd-project-thumb">
                        <ProjectCoverThumbnail
                          projectId={property.project.id}
                          projectName={property.project.name}
                        />
                      </div>

                      <div className="vtd-project-details">
                        <span className="vtd-overline">
                          DỰ ÁN BẤT ĐỘNG SẢN
                        </span>

                        <h3>
                          {property.project.name}
                        </h3>

                        {property.project.projectCode && (
                          <p>
                            Mã dự án:{" "}
                            {property.project.projectCode}
                          </p>
                        )}

                        <strong>
                          Xem thông tin dự án
                          <ArrowRight size={18} />
                        </strong>
                      </div>
                    </Link>
                  ) : (
                    <div className="vtd-project-card">
                      <div className="vtd-project-thumb">
                        <ProjectCoverThumbnail
                          projectId={property.project.id}
                          projectName={property.project.name}
                        />
                      </div>

                      <div className="vtd-project-details">
                        <h3>
                          {property.project.name}
                        </h3>
                      </div>
                    </div>
                  )}
                </ContentSection>
              )}

              {/* THÔNG TIN BẤT ĐỘNG SẢN */}
              <ContentSection
                title="Thông tin bất động sản"
                subtitle="Thông số và đặc điểm cần biết"
                icon={<Home />}
              >
                <div className="vtd-spec-grid">
                  <Spec
                    icon={<Home />}
                    label="Loại bất động sản"
                    value={displayPropertyTypeName(
                      property.propertyType?.name
                    )}
                  />

                  <Spec
                    icon={<Layers3 />}
                    label="Tầng"
                    value={property.floor}
                  />

                  <Spec
                    icon={<Compass />}
                    label="Hướng"
                    value={translateDirection(
                      property.direction
                    )}
                  />

                  <Spec
                    icon={<Sofa />}
                    label="Nội thất"
                    value={translateFurniture(
                      property.furnitureStatus
                    )}
                  />

                  {isSale && (
                    <Spec
                      icon={<ShieldCheck />}
                      label="Pháp lý"
                      value={translateLegal(
                        property.legalStatus
                      )}
                    />
                  )}

                  <Spec
                    wide
                    icon={<CheckCircle2 />}
                    label="Tình trạng bất động sản"
                    value={property.propertyConditionText}
                  />
                </div>
              </ContentSection>

              {/* NỘI THẤT VÀ TIỆN ÍCH */}
              {hasLifestyleDetails && (
                <ContentSection
                  title="Nội thất & tiện ích"
                  subtitle="Thông tin bàn giao và tiện ích xung quanh"
                  icon={<Sofa />}
                >
                  <div className="vtd-lifestyle">
                    {property.interiorDescription && (
                      <TextCard
                        icon={<Sofa />}
                        title="Nội thất bàn giao"
                        text={property.interiorDescription}
                      />
                    )}

                    <div className="vtd-lifestyle-grid">
                      {property.buildingAmenitiesText && (
                        <TextCard
                          icon={<Building2 />}
                          title="Tiện ích nội khu"
                          text={property.buildingAmenitiesText}
                        />
                      )}

                      {property.externalAmenitiesText && (
                        <TextCard
                          icon={<MapPin />}
                          title="Tiện ích ngoại khu"
                          text={property.externalAmenitiesText}
                        />
                      )}
                    </div>
                  </div>
                </ContentSection>
              )}

              {/* FORM TƯ VẤN KHÁCH HÀNG */}
              <section
                id="inquiry"
                className="vtd-inquiry"
              >
                <div className="vtd-inquiry-head">
                  <span className="vtd-section-icon">
                    <MessageSquareText size={22} />
                  </span>

                  <div>
                    <span className="vtd-overline">
                      VẠN TÍNH LAND · HỖ TRỢ KHÁCH HÀNG
                    </span>

                    <h2>
                      Bạn quan tâm bất động sản này?
                    </h2>

                    <p>
                      Để lại thông tin để đội ngũ
                      VẠN TÍNH LAND liên hệ và
                      tư vấn chi tiết cho bạn.
                    </p>
                  </div>
                </div>

                {inquiryError && (
                  <div
                    role="alert"
                    className="vtd-alert vtd-alert-error"
                  >
                    {inquiryError}
                  </div>
                )}

                {inquirySuccess && (
                  <div
                    role="status"
                    className="vtd-alert vtd-alert-success"
                  >
                    <CheckCircle2 size={19} />
                    {inquirySuccess}
                  </div>
                )}

                <form
                  onSubmit={handleInquirySubmit}
                  className="vtd-inquiry-form"
                >
                  <div className="vtd-form-grid">
                    <FormField
                      icon={<UserRound />}
                      label="Họ và tên"
                      required
                    >
                      <input
                        name="fullName"
                        type="text"
                        value={inquiryForm.fullName}
                        onChange={handleInquiryChange}
                        placeholder="Nhập họ và tên"
                        maxLength={150}
                        autoComplete="name"
                        required
                      />
                    </FormField>

                    <FormField
                      icon={<Phone />}
                      label="Số điện thoại"
                      required
                    >
                      <input
                        name="phone"
                        type="tel"
                        value={inquiryForm.phone}
                        onChange={handleInquiryChange}
                        placeholder="Nhập số điện thoại"
                        maxLength={20}
                        autoComplete="tel"
                        required
                      />
                    </FormField>

                    <FormField
                      icon={<Mail />}
                      label="Email"
                    >
                      <input
                        name="email"
                        type="email"
                        value={inquiryForm.email}
                        onChange={handleInquiryChange}
                        placeholder="email@gmail.com"
                        maxLength={150}
                        autoComplete="email"
                        readOnly={Boolean(user?.email)}
                      />
                    </FormField>

                    {/* KHÔNG HIỂN THỊ MÃ BĐS */}
                    <FormField
                      icon={<Home />}
                      label="Bất động sản"
                    >
                      <input
                        value={property.title}
                        readOnly
                      />
                    </FormField>
                  </div>

                  <FormField
                    icon={<MessageSquareText />}
                    label="Lời nhắn"
                  >
                    <textarea
                      name="message"
                      value={inquiryForm.message}
                      onChange={handleInquiryChange}
                      placeholder="Tôi muốn được tư vấn thêm về bất động sản này..."
                      maxLength={2000}
                      rows={5}
                    />
                  </FormField>

                  <div className="vtd-form-footer">
                    <p>
                      Thông tin của bạn chỉ
                      được sử dụng để hỗ trợ
                      tư vấn bất động sản.
                    </p>

                    <button
                      type="submit"
                      disabled={inquirySubmitting}
                    >
                      {inquirySubmitting ? (
                        <LoaderCircle
                          size={19}
                          className="vtd-spin"
                        />
                      ) : (
                        <Send size={19} />
                      )}

                      {inquirySubmitting
                        ? "Đang gửi..."
                        : "Gửi yêu cầu tư vấn"}
                    </button>
                  </div>
                </form>
              </section>
            </main>

            {/* THANH BÊN GIÁ */}
            <aside
              className="vtd-sidebar"
              aria-label="Giá và thông tin giao dịch"
            >
              <div className="vtd-price-card">

<div className="vtd-price-top">
  <span className="vtd-price-eyebrow">
    <Wallet size={17} />
    {isRent ? "GIÁ CHO THUÊ" : "GIÁ BÁN"}
  </span>

  <div className="vtd-price-value">
    {displayPrice}
  </div>

  <a
    className="vtd-contact vtd-contact-top"
    href="#inquiry"
  >
    <MessageSquareText size={17} />
    Nhận tư vấn ngay
    <ArrowRight size={17} />
  </a>

  {isRent &&
    String(property.priceNoteText || "").trim() && (
      <div className="vtd-price-note">
        <strong>
          Điều kiện hợp đồng thuê
        </strong>

        <p>
          {String(property.priceNoteText).trim()}
        </p>
      </div>
    )}

  <span className="vtd-price-description">
    Thông tin giá do VẠN TÍNH LAND cập nhật
  </span>
</div>
{isSale && (
                  <div className="vtd-terms">
                    <h3>
                      <ShieldCheck size={20} />
                      Hình thức mua bán
                    </h3>

                    <div className="vtd-term-row">
                      <span>
                        Pháp lý sang nhượng
                      </span>

                      <strong>
                        {translateSaleTransferType(
                          property.saleTransferType
                        )}
                      </strong>
                    </div>

                    <SidebarText
                      icon={<FileText />}
                      title="Phí sang nhượng - Bên mua"
                      text={property.transferFeeBuyerText}
                    />

                    <SidebarText
                      icon={<FileText />}
                      title="Phí sang nhượng - Bên bán"
                      text={property.transferFeeSellerText}
                    />

                    {!property.transferFeeBuyerText &&
                      !property.transferFeeSellerText &&
                      property.transferFeeDescription && (
                        <SidebarText
                          icon={<FileText />}
                          title="Thông tin phí sang nhượng cũ"
                          text={
                            property.transferFeeDescription
                          }
                        />
                      )}
                  </div>
                )}

                {/* ĐIỀU KIỆN THUÊ */}
                {isRent && (
                  <div className="vtd-terms">
                    <h3>
                      <CalendarDays size={20} />
                      Điều kiện thuê
                    </h3>

                    <div className="vtd-term-row">
                      <span>
                        Tiền cọc
                      </span>

                      <strong>
                        {property.depositMonths != null
                          ? `${property.depositMonths} tháng`
                          : "—"}
                      </strong>
                    </div>

                    <div className="vtd-term-row">
                      <span>
                        Chu kỳ thanh toán
                      </span>

                      <strong>
                        {property.paymentCycleMonths != null
                          ? `${property.paymentCycleMonths} tháng/lần`
                          : "—"}
                      </strong>
                    </div>

                    {property.monthlyCostsText && (
                      <SidebarText
                        icon={<Wallet />}
                        title="Chi phí hàng tháng / phát sinh"
                        text={property.monthlyCostsText}
                      />
                    )}
                  </div>
                )}

                {/* THÔNG TIN BỔ SUNG - KHÔNG CÓ MÃ BĐS */}
                <div className="vtd-side-facts">
                  <div>
                    <span>
                      Loại bất động sản
                    </span>

                    <strong>
                      {displayPropertyTypeName(
                        property.propertyType?.name
                      )}
                    </strong>
                  </div>

                  {property.project?.name && (
                    <div>
                      <span>
                        Dự án
                      </span>

                      <strong>
                        {property.project.name}
                      </strong>
                    </div>
                  )}
                </div>

                <p className="vtd-assurance">
                  <ShieldCheck size={17} />
                  Thông tin được cung cấp bởi VẠN TÍNH LAND.
                </p>
              </div>
            </aside>
          </div>
        </div>

        {/* BẤT ĐỘNG SẢN TƯƠNG TỰ */}
        {similar.length > 0 && (
          <section className="vtd-similar">
            <div className="vtd-container">
              <span className="vtd-overline">
                KHÁM PHÁ THÊM
              </span>

              <h2>
                Bất động sản tương tự
              </h2>

              <p>
                Tham khảo thêm những bất động sản
                phù hợp với nhu cầu của bạn.
              </p>

              <PropertyGrid
                properties={similar}
              />
            </div>
          </section>
        )}
      </div>
    </>
  );
}

function QuickStat({ icon, label, value }) {
  return (
    <div className="vtd-stat">
      <span className="vtd-stat-icon">
        {icon}
      </span>

      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function ContentSection({
  icon,
  title,
  subtitle,
  children,
}) {
  return (
    <section className="vtd-section">
      <div className="vtd-section-head">
        <span className="vtd-section-icon">
          {icon}
        </span>

        <div>
          <h2>{title}</h2>

          {subtitle && (
            <p>{subtitle}</p>
          )}
        </div>
      </div>

      {children}
    </section>
  );
}

function Spec({
  icon,
  label,
  value,
  wide = false,
}) {
  return (
    <div className={`vtd-spec ${wide ? "vtd-spec-wide" : ""}`}>
      <span className="vtd-spec-icon">
        {icon}
      </span>

      <div>
        <span>{label}</span>

        <strong>
          {value !== null &&
          value !== undefined &&
          value !== ""
            ? value
            : "—"}
        </strong>
      </div>
    </div>
  );
}


// Chỉ đổi cách hiển thị, không đổi dữ liệu lưu.
function formatCommaSeparatedLines(value) {
  if (value == null) return "";

  return String(value)
    .split(/\r?\n|,(?!\d)/)
    .map((item) => item.trim())
    .filter(Boolean)
    .join("\n");
}


// VTD_INTERIOR_COSTS_V2
// Dữ liệu trong database được giữ nguyên.
// Chỉ tách dấu phẩy hoặc xuống dòng khi hiển thị.
function vtdSplitItems(value) {
  return String(value ?? "")
    .split(/\r?\n|,(?!\d)/)
    .map((item) => item.trim())
    .filter(Boolean);
}

// Nội thất bàn giao: tối đa 5 mục trong mỗi cột.
function TextCard({ icon, title, text }) {
  if (title === "Nội thất bàn giao") {
    const items = vtdSplitItems(text);
    const columns = [];

    for (let index = 0; index < items.length; index += 5) {
      columns.push(items.slice(index, index + 5));
    }

    return (
      <article className="vtd-text-card">
        <h3>
          <span>{icon}</span>
          {title}
        </h3>

        <div className="vtd-interior-columns">
          {columns.map((column, columnIndex) => (
            <ul
              className="vtd-interior-column"
              key={columnIndex}
            >
              {column.map((item, itemIndex) => (
                <li
                  className="vtd-interior-item"
                  key={itemIndex}
                >
                  {item}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </article>
    );
  }

  return (
    <article className="vtd-text-card">
      <h3>
        <span>{icon}</span>
        {title}
      </h3>

      <p>{vtdSplitItems(text).join("\n")}</p>
    </article>
  );
}

// Tách tên phí, giá trị và đơn vị.
// VD: "Phí vận hành: 9.900 đ/m²".
function vtdParseMonthlyCost(item) {
  const colonIndex = item.indexOf(":");

  if (colonIndex < 0) {
    return {
      label: item,
      number: "",
      unit: "",
    };
  }

  const label = item.slice(0, colonIndex).trim();
  const value = item.slice(colonIndex + 1).trim();

  const match = value.match(/^([+-]?[\d.,]+)\s*(.*)$/);

  return {
    label,
    number: match ? match[1] : value,
    unit: match ? match[2].trim() : "",
  };
}

// Bảng chi phí hàng tháng dành riêng cho BĐS thuê.
function MonthlyCostsTable({ text }) {
  const costs = vtdSplitItems(text).map(vtdParseMonthlyCost);

  return (
    <div className="vtd-monthly-costs">
      {costs.map((cost, index) => (
        <div className="vtd-monthly-cost-row" key={index}>
          <span className="vtd-monthly-cost-label">
            {cost.label}
          </span>

          {(cost.number || cost.unit) && (
            <span className="vtd-monthly-cost-value">
              <strong>{cost.number}</strong>

              {cost.unit && (
                <small>{cost.unit}</small>
              )}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

// Các khoản phí thông thường giữ nguyên.
// Riêng chi phí hàng tháng hiển thị thành bảng.
function SidebarText({ icon, title, text }) {
  const isMonthlyCosts =
    title === "Chi phí hàng tháng / phát sinh";

  return (
    <div className="vtd-side-text">
      <div>
        {icon}
        <span>{title}</span>
      </div>

      {isMonthlyCosts ? (
        <MonthlyCostsTable text={text} />
      ) : (
        <p>{vtdSplitItems(text).join("\n") || "Chưa cập nhật"}</p>
      )}
    </div>
  );
}

function FormField({
  icon,
  label,
  required = false,
  children,
}) {
  return (
    <label className="vtd-field">
      <span>
        {icon}
        {label}
        {required && <b>*</b>}
      </span>

      {children}
    </label>
  );
}

function formatTransactionPrice(
  value,
  currency = "VND",
  transactionType
) {
  if (value == null || value === "") {
    return "Liên hệ";
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "Liên hệ";
  }

  const unit = currency || "VND";

  if (transactionType === "RENT") {
    const formatted = new Intl.NumberFormat(
      "vi-VN"
    ).format(number);

    return `${formatted} ${
      unit === "VND" ? "đ" : unit
    } / tháng`;
  }

  if (
    unit === "VND" &&
    number >= 1_000_000_000
  ) {
    return `${
      new Intl.NumberFormat("vi-VN", {
        maximumFractionDigits: 2,
      }).format(number / 1_000_000_000)
    } tỷ`;
  }

  if (
    unit === "VND" &&
    number >= 1_000_000
  ) {
    return `${
      new Intl.NumberFormat("vi-VN", {
        maximumFractionDigits: 2,
      }).format(number / 1_000_000)
    } triệu`;
  }

  return `${
    new Intl.NumberFormat("vi-VN").format(number)
  } ${unit}`;
}

function formatNumber(value) {
  if (value == null || value === "") {
    return "—";
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? new Intl.NumberFormat("vi-VN", {
        maximumFractionDigits: 2,
      }).format(number)
    : value;
}

function translateDirection(value) {
  return {
    NORTH: "Bắc",
    SOUTH: "Nam",
    EAST: "Đông",
    WEST: "Tây",
    NORTHEAST: "Đông Bắc",
    NORTHWEST: "Tây Bắc",
    SOUTHEAST: "Đông Nam",
    SOUTHWEST: "Tây Nam",
  }[value] || "—";
}

function translateFurniture(value) {
  return {
    NONE: "Không nội thất",
    BASIC: "Nội thất cơ bản",
    FULL: "Full nội thất",
  }[value] || "—";
}

function translateLegal(value) {
  return {
    PINK_BOOK: "Sổ hồng",
    SALE_CONTRACT: "Hợp đồng mua bán",
    WAITING_BOOK: "Đang chờ sổ",
    OTHER: "Khác",
  }[value] || "—";
}

function translateSaleTransferType(value) {
  return {
    SALE_CONTRACT_TRANSFER: "Sang HĐMB",
    BOOK_TRANSFER: "Sang sổ",
    PINK_BOOK_TRANSFER: "Sang sổ hồng",
  }[value] || "—";
}

function getApiErrorMessage(err) {
  const data = err?.response?.data;

  if (
    typeof data === "string" &&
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
    Array.isArray(data?.errors) &&
    data.errors.length
  ) {
    const first = data.errors[0];

    if (typeof first === "string") {
      return first;
    }

    return (
      first?.defaultMessage ||
      first?.message ||
      "Không gửi được yêu cầu tư vấn."
    );
  }

  return (
    "Không gửi được yêu cầu tư vấn. " +
    "Vui lòng thử lại."
  );
}

const DETAIL_STYLES = `
.vtd-page {
  --vt-red: #c52031;
  --vt-dark: #253041;
  --vt-line: #e9e9ed;
  --vt-muted: #697587;
  box-sizing: border-box;
  min-height: 100vh;
  color: var(--vt-dark);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.55;
  background: linear-gradient(
    180deg,
    #fff 0,
    #fff7f7 420px,
    #f8f9fb 830px
  );
}

.vtd-page *,
.vtd-page *::before,
.vtd-page *::after {
  box-sizing: border-box;
}

.vtd-page svg {
  flex-shrink: 0;
}

.vtd-page a {
  text-decoration: none;
}

.vtd-container {
  width: min(1210px, calc(100% - 44px));
  margin: 0 auto;
}

.vtd-back {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 19px 0 15px;
  color: #546071;
  font-size: 13px;
  font-weight: 750;
}

.vtd-back:hover {
  color: var(--vt-red);
}

.vtd-gallery {
  position: relative;
  overflow: hidden;
  border: 1px solid #ececf0;
  border-radius: 19px;
  background: #edf0f3;
  box-shadow: 0 11px 30px rgba(23,35,53,.075);
}

.vtd-favorite {
  position: absolute;
  right: 14px;
  top: 14px;
  z-index: 4;
}

.vtd-hero {
  padding: 22px 0 19px;
}

.vtd-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.vtd-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border: 1px solid #eed8dc;
  border-radius: 999px;
  background: #fff;
  color: #9b2435;
  font-size: 11px;
  font-weight: 800;
}

.vtd-tag-main {
  background: var(--vt-red);
  border-color: var(--vt-red);
  color: #fff;
}

.vtd-hero h1 {
  max-width: 990px;
  margin: 14px 0 10px;
  color: #1e2733;
  font-size: clamp(26px,2.5vw,34px);
  line-height: 1.25;
  letter-spacing: -.025em;
  font-weight: 850;
}

.vtd-hero-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px 17px;
  color: #657080;
  font-size: 13px;
  font-weight: 650;
}

.vtd-hero-meta span {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  overflow-wrap: anywhere;
}

.vtd-hero-meta svg {
  color: var(--vt-red);
}

.vtd-stats {
  display: grid;
  grid-template-columns: repeat(4,minmax(0,1fr));
  gap: 10px;
  margin-bottom: 21px;
}

.vtd-stat {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 12px;
  border: 1px solid var(--vt-line);
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 6px 19px rgba(22,34,51,.045);
}

.vtd-stat-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 43px;
  height: 43px;
  border-radius: 11px;
  background: #fff0f1;
  color: var(--vt-red);
}

.vtd-stat-icon svg {
  width: 21px;
  height: 21px;
  stroke-width: 2.1;
}

.vtd-stat div > span {
  display: block;
  color: var(--vt-muted);
  font-size: 12px;
  font-weight: 600;
}

.vtd-stat strong {
  display: block;
  color: var(--vt-dark);
  font-size: 16px;
  line-height: 1.35;
  font-weight: 850;
  overflow-wrap: anywhere;
}

.vtd-layout {
  display: grid;
  grid-template-columns: minmax(0,1fr) 330px;
  align-items: start;
  gap: 20px;
  padding-bottom: 54px;
}

.vtd-content {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
}

.vtd-section,
.vtd-inquiry {
  padding: 21px;
  border: 1px solid var(--vt-line);
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 7px 24px rgba(27,40,58,.045);
}

.vtd-section-head,
.vtd-inquiry-head {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 18px;
}

.vtd-section-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 43px;
  height: 43px;
  border-radius: 12px;
  background: #fff0f2;
  color: var(--vt-red);
}

.vtd-section-icon svg {
  width: 21px;
  height: 21px;
}

.vtd-section-head h2,
.vtd-inquiry-head h2 {
  margin: 0;
  color: #1f2a38;
  font-size: 21px;
  font-weight: 850;
  line-height: 1.32;
}

.vtd-section-head p,
.vtd-inquiry-head p {
  margin: 4px 0 0;
  color: var(--vt-muted);
  font-size: 13px;
}

.vtd-project-card {
  display: flex;
  align-items: stretch;
  gap: 15px;
  padding: 13px;
  border: 1px solid #f0d7dd;
  border-radius: 14px;
  background: linear-gradient(135deg,#fffafa,#fff);
  color: inherit;
  transition: box-shadow .2s, transform .2s;
}

.vtd-project-card:hover {
  box-shadow: 0 9px 22px rgba(197,32,49,.085);
  transform: translateY(-2px);
}

.vtd-project-thumb {
  width: 165px;
  min-height: 120px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 11px;
  background: #f2f2f2;
}

.vtd-project-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.vtd-project-details {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.vtd-overline {
  color: var(--vt-red);
  font-size: 11px;
  letter-spacing: .06em;
  font-weight: 850;
}

.vtd-project-details h3 {
  margin: 5px 0;
  color: #222d3a;
  font-size: 19px;
  line-height: 1.32;
}

.vtd-project-details p {
  margin: 3px 0 8px;
  color: var(--vt-muted);
  font-size: 13px;
}

.vtd-project-details strong {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--vt-red);
  font-size: 13px;
}

.vtd-spec-grid {
  display: grid;
  grid-template-columns: repeat(2,minmax(0,1fr));
  gap: 11px;
}

.vtd-spec {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
  padding: 14px;
  border: 1px solid #e9eaf0;
  border-radius: 13px;
  background: #fbfcfd;
}

.vtd-spec-wide {
  grid-column: 1/-1;
}

.vtd-spec-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background: #fff0f2;
  color: var(--vt-red);
}

.vtd-spec-icon svg {
  width: 20px;
  height: 20px;
}

.vtd-spec span:not(.vtd-spec-icon) {
  display: block;
  color: var(--vt-muted);
  font-size: 12px;
  font-weight: 650;
}

.vtd-spec strong {
  display: block;
  margin-top: 3px;
  color: #263244;
  font-size: 15px;
  line-height: 1.55;
  font-weight: 800;
  overflow-wrap: anywhere;
  white-space: pre-line;
}

.vtd-lifestyle {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.vtd-lifestyle-grid {
  display: grid;
  grid-template-columns: repeat(2,minmax(0,1fr));
  gap: 12px;
}

.vtd-lifestyle-grid:empty {
  display: none;
}

.vtd-text-card {
  min-width: 0;
  overflow: hidden;
  border: 1px solid #e7e9ef;
  border-radius: 14px;
  background: #fcfcfe;
}

.vtd-text-card h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 12px 13px;
  border-bottom: 1px solid #f0dfe2;
  background: #fff7f8;
  color: #24303e;
  font-size: 15px;
  font-weight: 800;
}

.vtd-text-card h3 span {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: #fff;
  color: var(--vt-red);
}

.vtd-text-card h3 svg {
  width: 19px;
  height: 19px;
}

.vtd-text-card p {
  margin: 0;
  padding: 13px;
  color: #4b5765;
  font-size: 14px;
  line-height: 1.75;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.vtd-inquiry {
  scroll-margin-top: 95px;
}

.vtd-inquiry-head {
  align-items: flex-start;
}

.vtd-inquiry-head .vtd-overline {
  display: block;
  margin-bottom: 5px;
}

.vtd-alert {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  padding: 11px 13px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 650;
}

.vtd-alert-error {
  background: #fff0f0;
  border: 1px solid #f7caca;
  color: #a62630;
}

.vtd-alert-success {
  background: #effbf3;
  border: 1px solid #c5e8cf;
  color: #22643b;
}

.vtd-inquiry-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.vtd-form-grid {
  display: grid;
  grid-template-columns: repeat(2,minmax(0,1fr));
  gap: 13px;
}

.vtd-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.vtd-field > span {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #344255;
  font-size: 13px;
  font-weight: 800;
}

.vtd-field > span svg {
  width: 18px;
  height: 18px;
  color: var(--vt-red);
}

.vtd-field b {
  color: var(--vt-red);
}

.vtd-field input,
.vtd-field textarea {
  width: 100%;
  min-height: 44px;
  padding: 10px 12px;
  outline: none;
  border: 1px solid #dce0e8;
  border-radius: 10px;
  background: #fff;
  color: #273140;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
  transition: border-color .2s, box-shadow .2s;
}

.vtd-field textarea {
  resize: vertical;
  min-height: 115px;
}

.vtd-field input:focus,
.vtd-field textarea:focus {
  border-color: var(--vt-red);
  box-shadow: 0 0 0 3px rgba(197,32,49,.095);
}

.vtd-field input[readonly] {
  background: #f5f6f8;
  color: #657081;
}

.vtd-form-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 13px;
  margin-top: 2px;
}

.vtd-form-footer p {
  max-width: 310px;
  margin: 0;
  color: var(--vt-muted);
  font-size: 12px;
}

.vtd-form-footer button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-shrink: 0;
  min-height: 46px;
  padding: 0 16px;
  border: 0;
  border-radius: 11px;
  background: var(--vt-red);
  color: #fff;
  font-size: 14px;
  font-weight: 850;
  cursor: pointer;
  transition: background .2s, transform .2s;
}

.vtd-form-footer button:hover:not(:disabled) {
  background: #a91626;
  transform: translateY(-1px);
}

.vtd-form-footer button:disabled {
  opacity: .7;
  cursor: not-allowed;
}

.vtd-sidebar {
  position: sticky;
  top: 84px;
  align-self: start;
  min-width: 0;
  max-height: calc(100dvh - 99px);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #e1b4bc transparent;
}

.vtd-price-card {
  overflow: hidden;
  border: 1px solid #edd5da;
  border-radius: 17px;
  background: #fff;
  box-shadow: 0 10px 29px rgba(55,23,29,.10);
}

.vtd-price-top {
  padding: 20px 18px;
  background: linear-gradient(135deg,#c51d31,#9e1829);
  color: #fff;
}

.vtd-price-eyebrow {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #ffe8ec;
  font-size: 12px;
  letter-spacing: .06em;
  font-weight: 850;
}

/* ĐIỀU KIỆN HỢP ĐỒNG THUÊ */
.vtd-price-note {
  margin: 12px 0 7px;
  padding: 10px 12px;
  border: 1px solid rgba(255,255,255,.4);
  border-radius: 10px;
  background: rgba(255,255,255,.12);
  color: #fff;
  font-size: 13px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.vtd-price-note-label {
  display: block;
  margin-bottom: 4px;
  color: #ffe8ec;
  font-size: 11px;
  font-weight: 850;
  text-transform: uppercase;
  letter-spacing: .035em;
}

.vtd-price-note p {
  margin: 0;
  color: #fff;
  white-space: pre-wrap;
}

/* NÚT TƯ VẤN PHÍA TRÊN GIÁ */
.vtd-price-top .vtd-contact-top {
  width: 100%;
  margin: 0 0 18px;
  min-height: 44px;
  border: 1px solid rgba(255,255,255,.75);
  background: #fff;
  color: #a31629;
}

.vtd-price-top .vtd-contact-top:hover {
  background: #fff0f2;
  color: #8f1120;
}

.vtd-price-value {
  margin: 8px 0 4px;
  color: #fff;
  font-size: clamp(24px,2vw,28px);
  line-height: 1.3;
  letter-spacing: -.025em;
  font-weight: 900;
  overflow-wrap: anywhere;
}

.vtd-price-description {
  color: #ffe3e7;
  font-size: 11px;
}

.vtd-terms {
  padding: 17px 16px 8px;
  border-bottom: 1px solid #edf0f2;
}

.vtd-terms h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 12px;
  color: #26303d;
  font-size: 17px;
  line-height: 1.35;
  font-weight: 850;
}

.vtd-terms h3 svg {
  color: var(--vt-red);
}

.vtd-term-row {
  margin-bottom: 9px;
  padding: 11px 12px;
  border: 1px solid #f3e1e5;
  border-radius: 11px;
  background: #fff7f8;
}

.vtd-term-row span {
  display: block;
  margin-bottom: 4px;
  color: #6b7381;
  font-size: 12px;
  font-weight: 650;
}

.vtd-term-row strong {
  display: block;
  color: #222e3c;
  font-size: 15px;
  font-weight: 850;
  overflow-wrap: anywhere;
}

.vtd-side-text {
  overflow: hidden;
  margin-bottom: 9px;
  border: 1px solid #e8eaf0;
  border-radius: 11px;
  background: #fcfcfd;
}

.vtd-side-text > div {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 11px;
  background: #f8f9fb;
  color: #334052;
  font-size: 13px;
  font-weight: 800;
}

.vtd-side-text > div svg {
  width: 18px;
  height: 18px;
  color: var(--vt-red);
}

.vtd-side-text p {
  margin: 0;
  padding: 11px;
  color: #475363;
  font-size: 13px;
  line-height: 1.65;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.vtd-side-facts {
  padding: 9px 16px 4px;
}

.vtd-side-facts > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 9px 0;
  border-bottom: 1px solid #eef0f4;
}

.vtd-side-facts > div:last-child {
  border-bottom: 0;
}

.vtd-side-facts span {
  color: #727c89;
  font-size: 11px;
  font-weight: 650;
}

.vtd-side-facts strong {
  color: #293444;
  font-size: 14px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.vtd-contact {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 48px;
  margin: 11px 16px 0;
  padding: 10px;
  border-radius: 11px;
  background: var(--vt-red);
  color: #fff;
  font-size: 14px;
  font-weight: 850;
  transition: background .2s, transform .2s;
}

.vtd-contact:hover {
  background: #a91525;
  color: #fff;
  transform: translateY(-1px);
}

.vtd-contact svg:last-child {
  margin-left: auto;
}

.vtd-assurance {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 6px;
  margin: 11px 0 15px;
  padding: 0 16px;
  color: #7b8490;
  font-size: 11px;
  line-height: 1.5;
}

.vtd-assurance svg {
  color: #428064;
}

.vtd-similar {
  padding: 40px 0 58px;
  border-top: 1px solid #eaecef;
  background: #fff;
}

.vtd-similar h2 {
  margin: 5px 0 4px;
  color: #202b39;
  font-size: 26px;
}

.vtd-similar p {
  margin: 0 0 22px;
  color: #6f7985;
  font-size: 14px;
}

.vtd-loading {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 11px;
  min-height: 65vh;
  color: #b51c2e;
  font-size: 16px;
  font-weight: 800;
}

.vtd-spin {
  animation: vtd-spin 1s linear infinite;
}

@keyframes vtd-spin {
  to {
    transform: rotate(360deg);
  }
}

.vtd-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 11px;
  max-width: 600px;
  margin: 9vh auto;
  padding: 42px 25px;
  border: 1px solid #ead9dc;
  border-radius: 18px;
  background: #fff;
  text-align: center;
}

.vtd-error > svg {
  color: var(--vt-red);
}

.vtd-error h1 {
  margin: 0;
  font-size: 22px;
}

.vtd-error p {
  margin: 0;
  color: #6f7985;
  font-size: 14px;
}

.vtd-error a {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 7px;
  padding: 10px 16px;
  border-radius: 10px;
  background: var(--vt-red);
  color: #fff;
  font-size: 13px;
  font-weight: 800;
}

@media (max-width: 1100px) {
  .vtd-layout {
    grid-template-columns: minmax(0,1fr) 305px;
    gap: 16px;
  }

  .vtd-container {
    width: calc(100% - 36px);
  }

  .vtd-stat {
    padding: 10px;
    gap: 8px;
  }

  .vtd-stat-icon {
    width: 39px;
    height: 39px;
  }

  .vtd-stat strong {
    font-size: 15px;
  }
}

@media (max-width: 900px) {
  .vtd-layout {
    display: flex;
    flex-direction: column;
  }

  .vtd-content,
  .vtd-sidebar {
    width: 100%;
  }

  .vtd-sidebar {
    position: static;
    order: -1;
    max-height: none;
    overflow: visible;
  }

  .vtd-price-card {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }

  .vtd-price-top {
    height: 100%;
  }

  .vtd-terms {
    border-bottom: 0;
  }

  .vtd-side-facts,
  .vtd-assurance {
    grid-column: 1/-1;
  }

  .vtd-side-facts {
    display: grid;
    grid-template-columns: repeat(2,1fr);
    gap: 0 18px;
  }

  .vtd-stats {
    grid-template-columns: repeat(2,minmax(0,1fr));
  }
}

@media (max-width: 600px) {
  .vtd-container {
    width: calc(100% - 26px);
  }

  .vtd-back {
    padding: 15px 0 12px;
    font-size: 12px;
  }

  .vtd-gallery {
    border-radius: 14px;
  }

  .vtd-hero {
    padding: 18px 2px;
  }

  .vtd-hero h1 {
    font-size: 26px;
    margin: 12px 0;
  }

  .vtd-hero-meta {
    gap: 8px;
    font-size: 12px;
  }

  .vtd-tag {
    padding: 5px 9px;
    font-size: 11px;
  }

  .vtd-stats {
    gap: 8px;
    margin-bottom: 16px;
  }

  .vtd-stat {
    padding: 10px;
    border-radius: 12px;
  }

  .vtd-stat-icon {
    width: 37px;
    height: 37px;
    border-radius: 9px;
  }

  .vtd-stat-icon svg {
    width: 19px;
    height: 19px;
  }

  .vtd-stat div > span {
    font-size: 11px;
  }

  .vtd-stat strong {
    font-size: 14px;
  }

  .vtd-section,
  .vtd-inquiry {
    padding: 16px;
    border-radius: 15px;
  }

  .vtd-section-head,
  .vtd-inquiry-head {
    gap: 9px;
    margin-bottom: 14px;
  }

  .vtd-section-icon {
    width: 39px;
    height: 39px;
    border-radius: 10px;
  }

  .vtd-section-icon svg {
    width: 19px;
    height: 19px;
  }

  .vtd-section-head h2,
  .vtd-inquiry-head h2 {
    font-size: 19px;
  }

  .vtd-section-head p,
  .vtd-inquiry-head p {
    font-size: 12px;
  }

  .vtd-project-card {
    flex-direction: column;
    padding: 10px;
  }

  .vtd-project-thumb {
    width: 100%;
    height: 165px;
  }

  .vtd-project-details {
    padding: 3px 5px 8px;
  }

  .vtd-project-details h3 {
    font-size: 18px;
  }

  .vtd-spec-grid,
  .vtd-lifestyle-grid,
  .vtd-form-grid {
    grid-template-columns: 1fr;
  }

  .vtd-spec-wide {
    grid-column: auto;
  }

  .vtd-spec {
    padding: 12px;
  }

  .vtd-text-card h3 {
    font-size: 14px;
  }

  .vtd-text-card p {
    font-size: 13px;
  }

  .vtd-price-card {
    display: block;
    border-radius: 15px;
  }

  .vtd-price-top {
    padding: 19px;
  }

  .vtd-price-value {
    font-size: 27px;
  }

  .vtd-terms {
    padding: 16px 15px 7px;
    border-bottom: 1px solid #eee;
  }

  .vtd-side-facts {
    display: block;
    padding: 7px 15px 3px;
  }

  .vtd-assurance {
    padding: 0 15px;
  }

  .vtd-form-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .vtd-form-footer button {
    width: 100%;
  }

  .vtd-similar {
    padding: 33px 0;
  }

  .vtd-similar h2 {
    font-size: 23px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .vtd-page * {
    scroll-behavior: auto !important;
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
  }
}

/* COMPACT PRICE SIDEBAR - SALE AND RENT */

.vtd-layout {
  grid-template-columns: minmax(0, 1fr) 278px;
  gap: 18px;
}

.vtd-price-card {
  border-radius: 13px;
  box-shadow: 0 6px 19px rgba(55,23,29,.07);
}

.vtd-price-top {
  padding: 14px 13px;
}

.vtd-price-eyebrow {
  font-size: 10px;
}

.vtd-price-value {
  font-size: 22px;
  margin: 7px 0 9px;
  line-height: 1.3;
}

.vtd-price-top .vtd-contact-top {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  min-height: 39px;
  margin: 0 0 12px;
  padding: 8px;
  border-radius: 8px;
  border: 1px solid #fff;
  background: #fff;
  color: #a81d2b;
  font-size: 12px;
  font-weight: 850;
}

.vtd-price-top .vtd-contact-top:hover {
  background: #fff2f4;
  color: #941423;
}

.vtd-price-note {
  margin: 0 0 10px;
  padding: 9px 10px;
  border: 1px solid rgba(255,255,255,.28);
  border-radius: 8px;
  background: rgba(255,255,255,.12);
}

.vtd-price-note strong {
  display: block;
  font-size: 11px;
  margin-bottom: 4px;
}

.vtd-price-note p {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.vtd-price-description {
  font-size: 10px;
}

.vtd-terms {
  padding: 12px 11px 4px;
}

.vtd-terms h3 {
  font-size: 14px;
  gap: 6px;
}

.vtd-term-row {
  padding: 8px 9px;
  margin-bottom: 7px;
}

.vtd-term-row strong {
  font-size: 13px;
}

.vtd-side-text > div {
  font-size: 11px;
  padding: 7px 9px;
}

.vtd-side-text p {
  font-size: 12px;
  padding: 9px;
}

.vtd-side-facts {
  padding: 6px 12px 2px;
}

.vtd-side-facts strong {
  font-size: 12px;
}

.vtd-assurance {
  font-size: 10px;
  margin: 9px 0 12px;
}

@media (max-width: 1100px) and (min-width: 901px) {
  .vtd-layout {
    grid-template-columns: minmax(0, 1fr) 265px;
    gap: 14px;
  }
}

@media (max-width: 900px) {
  .vtd-layout {
    display: flex;
    flex-direction: column;
  }

  .vtd-sidebar {
    width: 100%;
  }

  .vtd-price-card {
    display: block;
  }

  .vtd-price-top {
    height: auto;
  }
}

@media (max-width: 600px) {
  .vtd-price-top {
    padding: 14px;
  }

  .vtd-price-value {
    font-size: 22px;
  }
}

/* VTD_INTERIOR_COSTS_V2 */

/* Nội thất bàn giao: cột 5 mục */
.vtd-interior-columns {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  padding: 16px 15px;
  overflow-x: auto;
  scrollbar-width: thin;
}

.vtd-interior-column {
  display: flex;
  flex: 1 0 145px;
  flex-direction: column;
  gap: 11px;

  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.vtd-interior-item {
  position: relative;
  min-width: 0;
  padding-left: 14px;

  color: #364152;
  font-size: 13px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.vtd-interior-item::before {
  content: "";
  position: absolute;
  left: 1px;
  top: .65em;

  width: 6px;
  height: 6px;
  border-radius: 50%;

  background: #303947;
}

/* Chi phí hàng tháng / phát sinh */
.vtd-monthly-costs {
  padding: 0 11px 4px;
}

.vtd-monthly-cost-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;

  min-width: 0;
  padding: 11px 0;
  border-bottom: 1px solid #edf0f3;
}

.vtd-monthly-cost-row:last-child {
  border-bottom: 0;
}

.vtd-monthly-cost-label {
  flex: 1 1 auto;
  min-width: 0;
  color: #465160;
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.vtd-monthly-cost-value {
  display: inline-flex;
  flex: 0 0 auto;
  justify-content: flex-end;
  align-items: baseline;
  gap: 4px;

  max-width: 57%;
  text-align: right;
}

.vtd-monthly-cost-value strong {
  color: #222b37;
  font-size: 13px;
  font-weight: 850;
  white-space: nowrap;
}

.vtd-monthly-cost-value small {
  color: #929aa6;
  font-size: 10px;
  line-height: 1.5;
  font-weight: 500;
  overflow-wrap: anywhere;
}

/* Nới nhẹ sidebar giá trên desktop */
@media (min-width: 1101px) {
  .vtd-page .vtd-layout {
    grid-template-columns: minmax(0, 1fr) 316px;
    gap: 18px;
  }
}

@media (min-width: 901px) and (max-width: 1100px) {
  .vtd-page .vtd-layout {
    grid-template-columns: minmax(0, 1fr) 294px;
    gap: 15px;
  }
}

/* Mobile giữ sidebar toàn chiều ngang */
@media (max-width: 900px) {
  .vtd-page .vtd-layout {
    display: flex;
    flex-direction: column;
  }

  .vtd-page .vtd-sidebar {
    width: 100%;
  }
}

@media (max-width: 600px) {
  .vtd-interior-columns {
    gap: 15px;
    padding: 13px;
  }

  .vtd-interior-column {
    flex-basis: 140px;
  }

  .vtd-monthly-cost-row {
    gap: 8px;
  }

  .vtd-monthly-cost-value {
    max-width: 60%;
  }
}

/* FIX_MONTHLY_COSTS_LAYOUT_V3 */

/*
 * Khắc phục selector cũ:
 * .vtd-side-text > div
 * đang làm bảng chi phí trở thành flex.
 */

.vtd-page .vtd-side-text > .vtd-monthly-costs {
  display: block;
  width: 100%;
  min-width: 0;
  padding: 0 12px 4px;
  background: #ffffff;
  color: #465160;
  font-weight: 400;
}

/* Mỗi khoản phí nằm trên một hàng riêng */
.vtd-page .vtd-side-text .vtd-monthly-cost-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) max-content;
  align-items: baseline;
  column-gap: 12px;

  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 12px 0;

  border-bottom: 1px solid #e9edf1;
  background: transparent;
}

.vtd-page .vtd-side-text
.vtd-monthly-cost-row:last-child {
  border-bottom: 0;
}

/* Tên phí nằm bên trái, chữ bình thường */
.vtd-page .vtd-side-text .vtd-monthly-cost-label {
  display: block;
  min-width: 0;
  color: #485361;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

/* Số tiền và đơn vị nằm bên phải */
.vtd-page .vtd-side-text .vtd-monthly-cost-value {
  display: inline-flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 5px;

  min-width: 0;
  max-width: none;
  margin-left: auto;

  text-align: right;
  white-space: nowrap;
}

/* Số tiền in đậm */
.vtd-page .vtd-side-text
.vtd-monthly-cost-value strong {
  color: #202936;
  font-size: 13px;
  font-weight: 850;
  line-height: 1.4;
}

/* Đơn vị màu xám */
.vtd-page .vtd-side-text
.vtd-monthly-cost-value small {
  color: #929aa6;
  font-size: 10px;
  font-weight: 400;
  line-height: 1.5;
}

/* Màn hình nhỏ */
@media (max-width: 390px) {
  .vtd-page .vtd-side-text > .vtd-monthly-costs {
    padding: 0 9px 3px;
  }

  .vtd-page .vtd-side-text .vtd-monthly-cost-row {
    column-gap: 7px;
  }

  .vtd-page .vtd-side-text .vtd-monthly-cost-label {
    font-size: 11px;
  }

  .vtd-page .vtd-side-text
  .vtd-monthly-cost-value strong {
    font-size: 12px;
  }

  .vtd-page .vtd-side-text
  .vtd-monthly-cost-value small {
    font-size: 9px;
  }
}
`;
