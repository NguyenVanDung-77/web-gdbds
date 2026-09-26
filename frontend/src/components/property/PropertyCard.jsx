import {
  Bath,
  BedDouble,
  Building2,
  CheckCircle2,
  Compass,
  MapPin,
  Maximize2,
  Sofa,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

import FavoriteButton
  from "./FavoriteButton";

import EntityCoverImage
  from "../common/EntityCoverImage";

export default function PropertyCard({
  property,
}) {

  return (

    <Link
      to={`/properties/${property.slug}`}
      className="property-card property-card-full"
    >

      {/* =========================
          IMAGE
      ========================= */}

      <div className="property-card-media">

        <EntityCoverImage
          type="property"
          entityId={property.id}
          alt={property.title}
          fallbackText={
            property.project?.name
            ||
            property.propertyType?.name
            ||
            "Bất động sản"
          }
        />

        {/* LEFT BADGES */}

        <div className="property-card-badges">

          <span
            className={
              property.transactionType === "SALE"
                ? "property-badge sale"
                : "property-badge rent"
            }
          >
            {property.transactionType === "SALE"
              ? "Đang bán"
              : "Cho thuê"
            }
          </span>

          {property.verified && (

            <span className="property-badge verified">

              <CheckCircle2 size={13} />

              Đã xác minh

            </span>
          )}

          {property.featured && (

            <span className="property-badge featured">
              Nổi bật
            </span>
          )}

        </div>

        {/* FAVORITE */}

        <FavoriteButton
          propertyId={property.id}
        />

        {/* CODE */}

        {property.code && (

          <span className="property-image-code">
            {property.code}
          </span>
        )}

      </div>

      {/* =========================
          CONTENT
      ========================= */}

      <div className="property-card-content">

        {/* PRICE */}

        <div className="property-card-price-row">

          <div>

            <div className="property-card-price">

              {formatPrice(
                property.price,
                property.currency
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

        {/* TITLE */}

        <h3 className="property-card-title">
          {property.title}
        </h3>

        {/* PROJECT */}

        {property.project && (

          <div className="property-project-row">

            <Building2 size={16} />

            <div>

              <span>
                Dự án
              </span>

              <strong>
                {property.project.name}
              </strong>

            </div>

          </div>
        )}

        {/* LOCATION */}

        <div className="property-address-row">

          <MapPin size={16} />

          <span>
            {getAddress(property)}
          </span>

        </div>

        {/* MAIN SPECS */}

        <div className="property-spec-grid">

          <PropertySpec
            icon={<Maximize2 />}
            value={
              property.area != null
                ? `${property.area} m²`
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

          <PropertySpec
            icon={<Bath />}
            value={
              property.bathrooms != null
                ? property.bathrooms
                : "—"
            }
            label="Phòng tắm"
          />

        </div>

        {/* EXTRA INFO */}

        <div className="property-extra-info">

          {property.direction && (

            <div>

              <Compass size={15} />

              <span>
                Hướng
              </span>

              <strong>
                {translateDirection(
                  property.direction
                )}
              </strong>

            </div>
          )}

          {property.furnitureStatus && (

            <div>

              <Sofa size={15} />

              <span>
                Nội thất
              </span>

              <strong>
                {translateFurniture(
                  property.furnitureStatus
                )}
              </strong>

            </div>
          )}

        </div>

        {/* FOOTER */}

        <div className="property-card-bottom">

          <div>

            <span>
              Mã BĐS
            </span>

            <strong>
              {property.code || "—"}
            </strong>

          </div>

          <span className="property-view-detail">
            Xem chi tiết
            <b>→</b>
          </span>

        </div>

      </div>

    </Link>
  );
}


/* =========================================
   CHILD
========================================= */

function PropertySpec({
  icon,
  value,
  label,
}) {

  return (

    <div className="property-spec-item">

      <div className="property-spec-icon">
        {icon}
      </div>

      <div>

        <strong>
          {value}
        </strong>

        <span>
          {label}
        </span>

      </div>

    </div>
  );
}


/* =========================================
   ADDRESS
========================================= */

function getAddress(property) {

  return (
    property.address
    ||
    property.project?.address
    ||
    property.project?.location
    ||
    "Đang cập nhật vị trí"
  );
}


/* =========================================
   PRICE
========================================= */

function formatPrice(
  value,
  currency = "VND"
) {

  if (
    value === null
    ||
    value === undefined
  ) {
    return "Liên hệ";
  }

  const price =
    Number(value);

  if (
    currency === "VND"
    &&
    price >= 1_000_000_000
  ) {

    return (
      new Intl.NumberFormat(
        "vi-VN",
        {
          maximumFractionDigits: 2,
        }
      ).format(
        price / 1_000_000_000
      )
      + " tỷ"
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
          maximumFractionDigits: 2,
        }
      ).format(
        price / 1_000_000
      )
      + " triệu"
    );
  }

  return (
    new Intl.NumberFormat(
      "vi-VN"
    ).format(price)
    +
    " "
    +
    currency
  );
}


/* =========================================
   DIRECTION
========================================= */

function translateDirection(value) {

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

  return map[value] || value;
}


/* =========================================
   FURNITURE
========================================= */

function translateFurniture(value) {

  const map = {

    NONE:
      "Không nội thất",

    BASIC:
      "Cơ bản",

    FULL:
      "Đầy đủ",
  };

  return map[value] || value;
}