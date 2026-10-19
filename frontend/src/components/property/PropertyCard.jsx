
import {
  ArrowUpRight,
  BedDouble,
  Building2,
  CheckCircle2,
  MapPin,
  Maximize2,
} from "lucide-react";

import { Link } from "react-router-dom";

import FavoriteButton from "./FavoriteButton";
import EntityCoverImage from "../common/EntityCoverImage";

export default function PropertyCard({ property }) {
  const isSale = property.transactionType === "SALE";

  return (
    <>
      <style>{PROPERTY_CARD_STYLES}</style>

      <Link
        to={`/properties/${property.slug}`}
        className="property-card property-card-full"
      >
        {/* HÌNH ẢNH */}
        <div className="property-card-media">
          <EntityCoverImage
            type="property"
            entityId={property.id}
            alt={property.title}
            fallbackText={
              property.project?.name ||
              property.propertyType?.name ||
              "Bất động sản"
            }
          />

          <div className="property-card-image-overlay" />

          {/* TRẠNG THÁI */}
          <div className="property-card-badges">
            <span
              className={
                isSale
                  ? "property-badge sale"
                  : "property-badge rent"
              }
            >
              {isSale ? "Đang bán" : "Cho thuê"}
            </span>

            {property.verified && (
              <span className="property-badge verified">
                <CheckCircle2 size={12} />
                Đã xác minh
              </span>
            )}

            {property.featured && (
              <span className="property-badge featured">
                Nổi bật
              </span>
            )}
          </div>

          {/* YÊU THÍCH */}
          <div className="property-card-favorite">
            <FavoriteButton propertyId={property.id} />
          </div>

          {/* MÃ BĐS CHỈ GIỮ TRÊN ẢNH */}
          {property.code && (
            <span className="property-image-code">
              #{property.code}
            </span>
          )}
        </div>

        {/* NỘI DUNG THẺ */}
        <div className="property-card-content">
          {/* GIÁ */}
          <div className="property-card-price-row">
            <div className="property-card-price-wrap">
              <span className="property-card-price-label">
                {isSale ? "GIÁ BÁN" : "GIÁ THUÊ"}
              </span>

              <div className="property-card-price">
                {formatCardPrice(
                  property.price,
                  property.currency,
                  property.transactionType
                )}
              </div>

              {property.priceNegotiable && (
                <span className="property-negotiable">
                  Có thương lượng
                </span>
              )}
            </div>

            {property.propertyType?.name && (
              <span className="property-type-chip">
                {property.propertyType.name}
              </span>
            )}
          </div>

          {/* TIÊU ĐỀ */}
          <h3 className="property-card-title">
            {property.title}
          </h3>

          {/* DỰ ÁN - LUÔN HIỂN THỊ */}
          <div className="property-project-row">
            <span className="property-project-icon">
              <Building2 size={15} />
            </span>

            <div>
              <span>Dự án</span>

              <strong>
                {property.project?.name?.trim()
                  ? property.project.name
                  : "Không thuộc dự án"}
              </strong>
            </div>
          </div>

          {/* ĐỊA CHỈ */}
          <div className="property-address-row">
            <MapPin size={15} />
            <span>{getAddress(property)}</span>
          </div>

          {/* CHỈ HIỂN THỊ:
              DIỆN TÍCH - PHÒNG NGỦ - MŨI TÊN
          */}
          <div className="property-spec-grid">
            <PropertySpec
              icon={<Maximize2 />}
              value={
                property.area != null
                  ? `${formatNumber(property.area)} m²`
                  : "—"
              }
              label="Diện tích"
            />

            <PropertySpec
              icon={<BedDouble />}
              value={
                property.bedrooms != null
                  ? property.bedrooms
                  : "—"
              }
              label="Phòng ngủ"
            />

            {/* MŨI TÊN NGAY SÁT PHÒNG NGỦ */}
            <span
              className="property-card-arrow"
              aria-hidden="true"
            >
              <ArrowUpRight size={18} />
            </span>
          </div>
        </div>
      </Link>
    </>
  );
}

/* =====================================================
   THÔNG SỐ BẤT ĐỘNG SẢN
===================================================== */

function PropertySpec({ icon, value, label }) {
  return (
    <div className="property-spec-item">
      <div className="property-spec-icon">
        {icon}
      </div>

      <div className="property-spec-text">
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

/* =====================================================
   ĐỊA CHỈ
===================================================== */

function getAddress(property) {
  return (
    property.address ||
    property.project?.address ||
    property.project?.location ||
    "Đang cập nhật vị trí"
  );
}

/* =====================================================
   ĐỊNH DẠNG GIÁ
===================================================== */

function formatCardPrice(
  value,
  currency = "VND",
  transactionType
) {
  const formattedPrice = formatPrice(value, currency);

  if (formattedPrice === "Liên hệ") {
    return formattedPrice;
  }

  if (transactionType === "RENT") {
    return `${formattedPrice} / tháng`;
  }

  return formattedPrice;
}

function formatPrice(value, currency = "VND") {
  if (value === null || value === undefined) {
    return "Liên hệ";
  }

  const price = Number(value);

  if (!Number.isFinite(price)) {
    return "Liên hệ";
  }

  if (currency === "VND" && price >= 1_000_000_000) {
    return `${new Intl.NumberFormat("vi-VN", {
      maximumFractionDigits: 2,
    }).format(price / 1_000_000_000)} tỷ`;
  }

  if (currency === "VND" && price >= 1_000_000) {
    return `${new Intl.NumberFormat("vi-VN", {
      maximumFractionDigits: 2,
    }).format(price / 1_000_000)} triệu`;
  }

  return `${new Intl.NumberFormat("vi-VN").format(price)} ${currency}`;
}

/* =====================================================
   ĐỊNH DẠNG DIỆN TÍCH
===================================================== */

function formatNumber(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return value;
  }

  return new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 2,
  }).format(number);
}

/* =====================================================
   CSS PROPERTY CARD
===================================================== */

const PROPERTY_CARD_STYLES = `
.property-card.property-card-full {
  --card-red: #d71920;
  --card-red-dark: #af1016;
  --card-red-soft: #fff0f1;
  --card-red-softer: #fff8f8;
  --card-dark: #262626;
  --card-border: #e9e9e9;

  position: relative;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  border: 1px solid var(--card-border);
  border-radius: 18px;

  background: #ffffff;
  color: var(--card-dark);
  text-decoration: none;

  box-shadow: 0 6px 22px rgba(25, 25, 25, .055);

  transition:
    transform .25s ease,
    border-color .25s ease,
    box-shadow .25s ease;
}

.property-card.property-card-full::after {
  content: "";
  position: absolute;
  z-index: 5;

  left: 22px;
  right: 22px;
  bottom: 0;
  height: 3px;

  border-radius: 999px 999px 0 0;
  background: var(--card-red);

  transform: scaleX(0);
  transform-origin: center;
  transition: transform .25s ease;
}

.property-card.property-card-full:hover {
  transform: translateY(-5px);
  border-color: rgba(215, 25, 32, .24);
  box-shadow: 0 18px 42px rgba(80, 20, 22, .12);
}

.property-card.property-card-full:hover::after {
  transform: scaleX(1);
}

/* HÌNH ẢNH */

.property-card-media {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #f2f2f2;
}

.property-card-media > img,
.property-card-media picture,
.property-card-media picture img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.property-card-media img {
  transition:
    transform .5s cubic-bezier(.2, .7, .2, 1);
}

.property-card-full:hover .property-card-media img {
  transform: scale(1.045);
}

.property-card-image-overlay {
  position: absolute;
  z-index: 2;
  inset: 0;
  pointer-events: none;

  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, .13) 0%,
    transparent 38%,
    transparent 68%,
    rgba(0, 0, 0, .26) 100%
  );
}

/* TRẠNG THÁI */

.property-card-badges {
  position: absolute;
  z-index: 6;
  top: 12px;
  left: 12px;

  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;

  max-width: calc(100% - 72px);
}

.property-badge {
  min-height: 27px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;

  padding: 0 9px;
  border: 1px solid transparent;
  border-radius: 7px;

  font-size: 8.5px;
  font-weight: 850;
  line-height: 1;
  white-space: nowrap;

  box-shadow: 0 5px 15px rgba(0, 0, 0, .09);
}

.property-badge.sale {
  border-color: var(--card-red);
  background: var(--card-red);
  color: #ffffff;
}

.property-badge.rent,
.property-badge.verified {
  border-color: rgba(215, 25, 32, .25);
  background: rgba(255, 255, 255, .96);
  color: var(--card-red);
}

.property-badge.featured {
  border-color: var(--card-red-dark);
  background: var(--card-red-dark);
  color: #ffffff;
}

/* YÊU THÍCH */

.property-card-favorite {
  position: absolute;
  z-index: 8;
  top: 11px;
  right: 11px;
}

.property-card-favorite button {
  box-shadow: 0 7px 18px rgba(0, 0, 0, .13);
}

/* MÃ BĐS TRÊN ẢNH */

.property-image-code {
  position: absolute;
  z-index: 6;
  left: 12px;
  bottom: 11px;

  min-height: 25px;
  display: inline-flex;
  align-items: center;

  padding: 0 9px;
  border: 1px solid rgba(255, 255, 255, .35);
  border-radius: 7px;

  background: rgba(30, 30, 30, .68);
  color: #ffffff;

  font-size: 8px;
  font-weight: 750;
  letter-spacing: .04em;
  backdrop-filter: blur(7px);
}

/* NỘI DUNG */

.property-card-content {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 17px;
}

/* GIÁ */

.property-card-price-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.property-card-price-wrap {
  min-width: 0;
}

.property-card-price-label {
  display: block;
  margin-bottom: 4px;

  color: #a0a0a0;
  font-size: 7px;
  font-weight: 850;
  letter-spacing: .12em;
}

.property-card-price {
  color: var(--card-red);
  font-size: 20px;
  font-weight: 900;
  line-height: 1.15;
  letter-spacing: -.025em;
  overflow-wrap: anywhere;
}

.property-negotiable {
  display: block;
  margin-top: 4px;

  color: #8b8b8b;
  font-size: 8.5px;
  font-weight: 650;
}

/* LOẠI BĐS */

.property-type-chip {
  flex-shrink: 0;
  max-width: 120px;
  overflow: hidden;

  display: inline-flex;
  align-items: center;
  min-height: 29px;

  padding: 0 9px;
  border: 1px solid #f2cfd1;
  border-radius: 8px;

  background: var(--card-red-soft);
  color: var(--card-red);

  font-size: 8px;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* TÊN BĐS */

.property-card-title {
  display: -webkit-box;
  overflow: hidden;
  min-height: 45px;

  margin: 12px 0;

  color: #292929;
  font-size: 15px;
  font-weight: 850;
  line-height: 1.48;
  letter-spacing: -.012em;

  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;

  transition: color .2s ease;
}

.property-card-full:hover .property-card-title {
  color: var(--card-red);
}

/* DỰ ÁN */

.property-project-row {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 47px;
  margin-bottom: 10px;

  padding: 8px 10px;
  border: 1px solid #f3dfe0;
  border-radius: 10px;
  background: var(--card-red-softer);
}

.property-project-icon {
  width: 30px;
  height: 30px;
  flex-shrink: 0;

  display: grid;
  place-items: center;

  border-radius: 8px;
  background: #ffffff;
  color: var(--card-red);

  box-shadow: 0 3px 10px rgba(215, 25, 32, .07);
}

.property-project-row > div:last-child {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.property-project-row span {
  color: #9b8586;
  font-size: 7.5px;
}

.property-project-row strong {
  overflow: hidden;
  margin-top: 2px;

  color: #4b3637;
  font-size: 9.5px;
  font-weight: 800;

  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ĐỊA CHỈ */

.property-address-row {
  min-height: 34px;
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-bottom: 13px;
  color: #7a7a7a;
}

.property-address-row svg {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--card-red);
}

.property-address-row span {
  display: -webkit-box;
  overflow: hidden;

  font-size: 9.5px;
  line-height: 1.55;

  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

/* =========================================
   THÔNG SỐ MỚI:
   DIỆN TÍCH | PHÒNG NGỦ | MŨI TÊN
========================================= */

.property-card-full .property-spec-grid {
  display: grid;

  grid-template-columns:
    minmax(0, 1fr)
    minmax(0, 1fr)
    40px;

  align-items: stretch;

  min-width: 0;
  margin-top: auto;

  border: 1px solid #eeeeee;
  border-radius: 11px;

  background: #fffafa;
  overflow: hidden;
}

/* CHỈ HAI THÔNG SỐ */

.property-card-full .property-spec-item {
  min-width: 0;

  display: flex;
  align-items: center;
  gap: 7px;

  padding: 10px 8px;
  border-right: 1px solid #eeeeee;
}

.property-card-full .property-spec-item:nth-child(2) {
  border-right: 0;
}

/* ICON THÔNG SỐ */

.property-card-full .property-spec-icon {
  width: 27px;
  height: 27px;

  flex: 0 0 27px;

  display: grid;
  place-items: center;

  border-radius: 7px;
  background: #ffffff;
  color: var(--card-red);
}

.property-card-full .property-spec-icon svg {
  width: 14px;
  height: 14px;
}

/* GIÁ TRỊ VÀ NHÃN */

.property-card-full .property-spec-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.property-card-full .property-spec-text strong {
  overflow: hidden;

  color: #353535;
  font-size: 9.5px;
  font-weight: 850;

  text-overflow: ellipsis;
  white-space: nowrap;
}

.property-card-full .property-spec-text span {
  overflow: hidden;
  margin-top: 2px;

  color: #9b9b9b;
  font-size: 7px;

  text-overflow: ellipsis;
  white-space: nowrap;
}

/* MŨI TÊN NẰM NGAY BÊN PHẢI PHÒNG NGỦ */

.property-card-full .property-card-arrow {
  display: grid;
  place-items: center;

  min-width: 0;
  padding: 0 8px;

  background: var(--card-red);
  color: #ffffff;

  transition:
    background .2s ease,
    color .2s ease;
}

.property-card-full .property-card-arrow svg {
  width: 18px;
  height: 18px;
  transition: transform .2s ease;
}

.property-card-full:hover .property-card-arrow {
  background: var(--card-red-dark);
}

.property-card-full:hover .property-card-arrow svg {
  transform: translate(2px, -2px);
}

/* RESPONSIVE */

@media (max-width: 1200px) {
  .property-card-content {
    padding: 15px;
  }

  .property-card-full .property-spec-item {
    gap: 5px;
    padding: 9px 6px;
  }

  .property-card-full .property-spec-icon {
    width: 25px;
    height: 25px;
    flex-basis: 25px;
  }

  .property-card-full .property-spec-grid {
    grid-template-columns:
      minmax(0, 1fr)
      minmax(0, 1fr)
      36px;
  }
}

@media (max-width: 600px) {
  .property-card.property-card-full {
    border-radius: 15px;
  }

  .property-card-content {
    padding: 14px;
  }

  .property-card-price {
    font-size: 19px;
  }

  .property-card-title {
    font-size: 14px;
  }

  .property-card-full .property-spec-grid {
    grid-template-columns:
      minmax(0, 1fr)
      minmax(0, 1fr)
      38px;
  }
}

@media (max-width: 390px) {
  .property-card-full .property-spec-grid {
    grid-template-columns:
      minmax(0, 1fr)
      minmax(0, 1fr)
      34px;
  }

  .property-card-full .property-spec-item {
    padding: 8px 5px;
    gap: 4px;
  }

  .property-card-full .property-spec-icon {
    width: 23px;
    height: 23px;
    flex-basis: 23px;
  }

  .property-card-full .property-spec-icon svg {
    width: 13px;
    height: 13px;
  }

  .property-card-full .property-spec-text strong {
    font-size: 9px;
  }

  .property-card-full .property-spec-text span {
    font-size: 7px;
  }
}
`;
