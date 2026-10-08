import {
  ArrowUpRight,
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

import FavoriteButton from "./FavoriteButton";
import EntityCoverImage from "../common/EntityCoverImage";


export default function PropertyCard({
  property,
}) {
  const isSale =
    property.transactionType === "SALE";


  return (
    <>
      <style>
        {PROPERTY_CARD_STYLES}
      </style>


      <Link
        to={`/properties/${property.slug}`}
        className="property-card property-card-full"
      >
        {/* =================================================
            IMAGE
        ================================================= */}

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


          <div className="property-card-image-overlay" />


          {/* =================================================
              BADGES
          ================================================= */}

          <div className="property-card-badges">
            <span
              className={
                isSale
                  ? "property-badge sale"
                  : "property-badge rent"
              }
            >
              {
                isSale
                  ? "Đang bán"
                  : "Cho thuê"
              }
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


          {/* =================================================
              FAVORITE
          ================================================= */}

          <div className="property-card-favorite">
            <FavoriteButton
              propertyId={property.id}
            />
          </div>


          {/* =================================================
              CODE
          ================================================= */}

          {property.code && (
            <span className="property-image-code">
              #{property.code}
            </span>
          )}
        </div>


        {/* =================================================
            CONTENT
        ================================================= */}

        <div className="property-card-content">

          {/* =================================================
              PRICE
          ================================================= */}

          <div className="property-card-price-row">
            <div className="property-card-price-wrap">
              <span className="property-card-price-label">
                {
                  isSale
                    ? "GIÁ BÁN"
                    : "GIÁ THUÊ"
                }
              </span>


              <div className="property-card-price">
                {
                  formatCardPrice(
                    property.price,
                    property.currency,
                    property.transactionType
                  )
                }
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


          {/* =================================================
              TITLE
          ================================================= */}

          <h3 className="property-card-title">
            {property.title}
          </h3>


          {/* =================================================
              PROJECT

              SALE và RENT đều có thể thuộc dự án.
          ================================================= */}

          {property.project && (
            <div className="property-project-row">
              <span className="property-project-icon">
                <Building2 size={15} />
              </span>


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


          {/* =================================================
              LOCATION
          ================================================= */}

          <div className="property-address-row">
            <MapPin size={15} />

            <span>
              {
                getAddress(
                  property
                )
              }
            </span>
          </div>


          {/* =================================================
              MAIN SPECS

              SALE:
              Diện tích + Phòng ngủ + Phòng tắm

              RENT:
              Diện tích + Phòng ngủ + Phòng tắm
          ================================================= */}

          <div className="property-spec-grid">
            <PropertySpec
              icon={
                <Maximize2 />
              }
              value={
                property.area != null
                  ? `${formatNumber(property.area)} m²`
                  : "—"
              }
              label="Diện tích"
            />


            <PropertySpec
              icon={
                <BedDouble />
              }
              value={
                property.bedrooms != null
                  ? property.bedrooms
                  : "—"
              }
              label="Phòng ngủ"
            />


            <PropertySpec
              icon={
                <Bath />
              }
              value={
                property.bathrooms != null
                  ? property.bathrooms
                  : "—"
              }
              label="Phòng tắm"
            />
          </div>


          {/* =================================================
              EXTRA INFO

              Giữ lại thông tin cũ:
              - Hướng
              - Nội thất
          ================================================= */}

          {(
            property.direction
            ||
            property.furnitureStatus
          ) && (
            <div className="property-extra-info">

              {property.direction && (
                <div className="property-extra-item">
                  <span className="property-extra-icon">
                    <Compass size={14} />
                  </span>

                  <div>
                    <span>
                      Hướng
                    </span>

                    <strong>
                      {
                        translateDirection(
                          property.direction
                        )
                      }
                    </strong>
                  </div>
                </div>
              )}


              {property.furnitureStatus && (
                <div className="property-extra-item">
                  <span className="property-extra-icon">
                    <Sofa size={14} />
                  </span>

                  <div>
                    <span>
                      Nội thất
                    </span>

                    <strong>
                      {
                        translateFurniture(
                          property.furnitureStatus
                        )
                      }
                    </strong>
                  </div>
                </div>
              )}

            </div>
          )}


          {/* =================================================
              BOTTOM
          ================================================= */}

          <div className="property-card-bottom">
            <div className="property-card-code">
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


            <span className="property-view-detail">
              <span>
                Xem chi tiết
              </span>

              <span className="property-view-detail-icon">
                <ArrowUpRight size={15} />
              </span>
            </span>
          </div>

        </div>
      </Link>
    </>
  );
}


/* =====================================================
   PROPERTY SPEC
===================================================== */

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

      <div className="property-spec-text">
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


/* =====================================================
   ADDRESS
===================================================== */

function getAddress(
  property
) {
  /*
   * SALE và RENT đều có thể thuộc Project.
   *
   * Ưu tiên địa chỉ riêng của BĐS.
   * Nếu Property chưa có địa chỉ riêng
   * thì fallback sang địa chỉ Project.
   */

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


/* =====================================================
   PRICE THEO LOẠI GIAO DỊCH
===================================================== */

function formatCardPrice(
  value,
  currency = "VND",
  transactionType
) {
  /*
   * RENT:
   *
   * Ví dụ:
   * 12.000.000đ / tháng
   */

  if (
    transactionType === "RENT"
  ) {
    if (
      value === null
      ||
      value === undefined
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


    const formatted =
      new Intl.NumberFormat(
        "vi-VN"
      ).format(
        price
      );


    return (
      currency === "VND"
        ? `${formatted}đ / tháng`
        : `${formatted} ${currency} / tháng`
    );
  }


  /*
   * SALE:
   *
   * Ví dụ:
   * 3,5 tỷ
   * 850 triệu
   */

  return formatPrice(
    value,
    currency
  );
}


/* =====================================================
   SALE PRICE
===================================================== */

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
      `${new Intl.NumberFormat(
        "vi-VN",
        {
          maximumFractionDigits: 2,
        }
      ).format(
        price / 1_000_000_000
      )} tỷ`
    );
  }


  if (
    currency === "VND"
    &&
    price >= 1_000_000
  ) {
    return (
      `${new Intl.NumberFormat(
        "vi-VN",
        {
          maximumFractionDigits: 2,
        }
      ).format(
        price / 1_000_000
      )} triệu`
    );
  }


  return (
    `${new Intl.NumberFormat(
      "vi-VN"
    ).format(
      price
    )} ${currency}`
  );
}


/* =====================================================
   NUMBER
===================================================== */

function formatNumber(
  value
) {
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
      maximumFractionDigits: 2,
    }
  ).format(
    number
  );
}


/* =====================================================
   DIRECTION
===================================================== */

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
    value
  );
}


/* =====================================================
   FURNITURE
===================================================== */

function translateFurniture(
  value
) {
  const map = {
    NONE: "Không nội thất",
    BASIC: "Cơ bản",
    FULL: "Đầy đủ",
  };


  return (
    map[value]
    ||
    value
  );
}


/* =====================================================
   CARD STYLES
===================================================== */

const PROPERTY_CARD_STYLES = `

.property-card.property-card-full {

  --card-red:
    #d71920;

  --card-red-dark:
    #af1016;

  --card-red-soft:
    #fff0f1;

  --card-red-softer:
    #fff8f8;

  --card-dark:
    #262626;

  --card-border:
    #e9e9e9;


  position:
    relative;

  min-width:
    0;

  display:
    flex;

  flex-direction:
    column;

  overflow:
    hidden;


  border:
    1px solid
    var(--card-border);

  border-radius:
    18px;


  background:
    #ffffff;

  color:
    var(--card-dark);

  text-decoration:
    none;


  box-shadow:
    0 6px 22px
    rgba(
      25,
      25,
      25,
      .055
    );


  transition:
    transform .25s ease,
    border-color .25s ease,
    box-shadow .25s ease;
}


.property-card.property-card-full::after {

  content:
    "";

  position:
    absolute;

  z-index:
    5;

  left:
    22px;

  right:
    22px;

  bottom:
    0;

  height:
    3px;

  border-radius:
    999px
    999px
    0
    0;

  background:
    var(--card-red);

  transform:
    scaleX(0);

  transform-origin:
    center;

  transition:
    transform .25s ease;
}


.property-card.property-card-full:hover {

  transform:
    translateY(-5px);

  border-color:
    rgba(
      215,
      25,
      32,
      .24
    );

  box-shadow:
    0 18px 42px
    rgba(
      80,
      20,
      22,
      .12
    );
}


.property-card.property-card-full:hover::after {

  transform:
    scaleX(1);
}


/* =====================================================
   MEDIA
===================================================== */

.property-card-media {

  position:
    relative;

  width:
    100%;

  aspect-ratio:
    16 / 10;

  overflow:
    hidden;

  background:
    #f2f2f2;
}


.property-card-media > img,
.property-card-media picture,
.property-card-media picture img {

  width:
    100%;

  height:
    100%;

  object-fit:
    cover;
}


.property-card-media img {

  transition:
    transform .5s
    cubic-bezier(
      .2,
      .7,
      .2,
      1
    );
}


.property-card-full:hover
.property-card-media
img {

  transform:
    scale(1.045);
}


.property-card-image-overlay {

  position:
    absolute;

  z-index:
    2;

  inset:
    0;

  pointer-events:
    none;


  background:
    linear-gradient(
      180deg,

      rgba(
        0,
        0,
        0,
        .13
      )
      0%,

      transparent
      38%,

      transparent
      68%,

      rgba(
        0,
        0,
        0,
        .26
      )
      100%
    );
}


/* =====================================================
   BADGES
===================================================== */

.property-card-badges {

  position:
    absolute;

  z-index:
    6;

  top:
    12px;

  left:
    12px;


  display:
    flex;

  align-items:
    center;

  flex-wrap:
    wrap;

  gap:
    6px;


  max-width:
    calc(
      100% - 72px
    );
}


.property-badge {

  min-height:
    27px;


  display:
    inline-flex;

  align-items:
    center;

  justify-content:
    center;

  gap:
    5px;


  padding:
    0 9px;


  border:
    1px solid
    transparent;

  border-radius:
    7px;


  font-size:
    8.5px;

  font-weight:
    850;

  line-height:
    1;

  white-space:
    nowrap;


  box-shadow:
    0 5px 15px
    rgba(
      0,
      0,
      0,
      .09
    );
}


.property-badge.sale {

  border-color:
    var(--card-red);

  background:
    var(--card-red);

  color:
    #ffffff;
}


.property-badge.rent,
.property-badge.verified {

  border-color:
    rgba(
      215,
      25,
      32,
      .25
    );

  background:
    rgba(
      255,
      255,
      255,
      .96
    );

  color:
    var(--card-red);
}


.property-badge.featured {

  border-color:
    var(--card-red-dark);

  background:
    var(--card-red-dark);

  color:
    #ffffff;
}


/* =====================================================
   FAVORITE
===================================================== */

.property-card-favorite {

  position:
    absolute;

  z-index:
    8;

  top:
    11px;

  right:
    11px;
}


.property-card-favorite button {

  box-shadow:
    0 7px 18px
    rgba(
      0,
      0,
      0,
      .13
    );
}


/* =====================================================
   IMAGE CODE
===================================================== */

.property-image-code {

  position:
    absolute;

  z-index:
    6;

  left:
    12px;

  bottom:
    11px;


  min-height:
    25px;


  display:
    inline-flex;

  align-items:
    center;


  padding:
    0 9px;


  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .35
    );

  border-radius:
    7px;


  background:
    rgba(
      30,
      30,
      30,
      .68
    );


  color:
    #ffffff;


  font-size:
    8px;

  font-weight:
    750;

  letter-spacing:
    .04em;


  backdrop-filter:
    blur(7px);
}


/* =====================================================
   CONTENT
===================================================== */

.property-card-content {

  min-width:
    0;

  flex:
    1;


  display:
    flex;

  flex-direction:
    column;


  padding:
    17px;
}


/* =====================================================
   PRICE
===================================================== */

.property-card-price-row {

  display:
    flex;

  align-items:
    flex-start;

  justify-content:
    space-between;

  gap:
    12px;
}


.property-card-price-wrap {

  min-width:
    0;
}


.property-card-price-label {

  display:
    block;

  margin-bottom:
    4px;


  color:
    #a0a0a0;


  font-size:
    7px;

  font-weight:
    850;

  letter-spacing:
    .12em;
}


.property-card-price {

  color:
    var(--card-red);


  font-size:
    20px;

  font-weight:
    900;

  line-height:
    1.15;

  letter-spacing:
    -.025em;
}


.property-negotiable {

  display:
    block;

  margin-top:
    4px;


  color:
    #8b8b8b;


  font-size:
    8.5px;

  font-weight:
    650;
}


/* =====================================================
   TYPE
===================================================== */

.property-type-chip {

  flex-shrink:
    0;


  max-width:
    120px;


  overflow:
    hidden;


  display:
    inline-flex;

  align-items:
    center;


  min-height:
    29px;


  padding:
    0 9px;


  border:
    1px solid
    #f2cfd1;

  border-radius:
    8px;


  background:
    var(--card-red-soft);


  color:
    var(--card-red);


  font-size:
    8px;

  font-weight:
    800;


  text-overflow:
    ellipsis;

  white-space:
    nowrap;
}


/* =====================================================
   TITLE
===================================================== */

.property-card-title {

  display:
    -webkit-box;


  overflow:
    hidden;


  min-height:
    45px;


  margin:
    12px
    0;


  color:
    #292929;


  font-size:
    15px;

  font-weight:
    850;

  line-height:
    1.48;

  letter-spacing:
    -.012em;


  -webkit-box-orient:
    vertical;

  -webkit-line-clamp:
    2;


  transition:
    color .2s ease;
}


.property-card-full:hover
.property-card-title {

  color:
    var(--card-red);
}


/* =====================================================
   PROJECT
===================================================== */

.property-project-row {

  display:
    flex;

  align-items:
    center;


  gap:
    9px;


  min-height:
    47px;


  margin-bottom:
    10px;


  padding:
    8px
    10px;


  border:
    1px solid
    #f3dfe0;

  border-radius:
    10px;


  background:
    var(--card-red-softer);
}


.property-project-icon {

  width:
    30px;

  height:
    30px;


  flex-shrink:
    0;


  display:
    grid;

  place-items:
    center;


  border-radius:
    8px;


  background:
    #ffffff;


  color:
    var(--card-red);


  box-shadow:
    0 3px 10px
    rgba(
      215,
      25,
      32,
      .07
    );
}


.property-project-row
> div:last-child {

  min-width:
    0;


  display:
    flex;

  flex-direction:
    column;
}


.property-project-row span {

  color:
    #9b8586;


  font-size:
    7.5px;
}


.property-project-row strong {

  overflow:
    hidden;


  margin-top:
    2px;


  color:
    #4b3637;


  font-size:
    9.5px;

  font-weight:
    800;


  text-overflow:
    ellipsis;

  white-space:
    nowrap;
}


/* =====================================================
   ADDRESS
===================================================== */

.property-address-row {

  min-height:
    34px;


  display:
    flex;

  align-items:
    flex-start;


  gap:
    7px;


  margin-bottom:
    13px;


  color:
    #7a7a7a;
}


.property-address-row svg {

  flex-shrink:
    0;


  margin-top:
    2px;


  color:
    var(--card-red);
}


.property-address-row span {

  display:
    -webkit-box;


  overflow:
    hidden;


  font-size:
    9.5px;

  line-height:
    1.55;


  -webkit-box-orient:
    vertical;

  -webkit-line-clamp:
    2;
}


/* =====================================================
   MAIN SPEC
===================================================== */

.property-spec-grid {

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


  overflow:
    hidden;


  margin-bottom:
    12px;


  border:
    1px solid
    #eeeeee;

  border-radius:
    11px;


  background:
    #fffafa;
}


.property-spec-item {

  min-width:
    0;


  display:
    flex;

  align-items:
    center;


  gap:
    7px;


  padding:
    10px 8px;


  border-right:
    1px solid
    #eeeeee;
}


.property-spec-item:last-child {

  border-right:
    0;
}


.property-spec-icon {

  width:
    27px;

  height:
    27px;


  flex-shrink:
    0;


  display:
    grid;

  place-items:
    center;


  border-radius:
    7px;


  background:
    #ffffff;


  color:
    var(--card-red);
}


.property-spec-icon svg {

  width:
    14px;

  height:
    14px;
}


.property-spec-text {

  min-width:
    0;


  display:
    flex;

  flex-direction:
    column;
}


.property-spec-text strong {

  overflow:
    hidden;


  color:
    #353535;


  font-size:
    9.5px;

  font-weight:
    850;


  text-overflow:
    ellipsis;

  white-space:
    nowrap;
}


.property-spec-text span {

  overflow:
    hidden;


  margin-top:
    2px;


  color:
    #9b9b9b;


  font-size:
    7px;


  text-overflow:
    ellipsis;

  white-space:
    nowrap;
}


/* =====================================================
   EXTRA
===================================================== */

.property-extra-info {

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


  margin-bottom:
    13px;
}


.property-extra-item {

  min-width:
    0;


  display:
    flex;

  align-items:
    center;


  gap:
    8px;


  padding:
    8px;


  border:
    1px solid
    #eeeeee;

  border-radius:
    9px;


  background:
    #ffffff;
}


.property-extra-icon {

  width:
    27px;

  height:
    27px;


  flex-shrink:
    0;


  display:
    grid;

  place-items:
    center;


  border-radius:
    7px;


  background:
    var(--card-red-soft);


  color:
    var(--card-red);
}


.property-extra-item
> div {

  min-width:
    0;


  display:
    flex;

  flex-direction:
    column;
}


.property-extra-item span {

  color:
    #9a9a9a;


  font-size:
    7px;
}


.property-extra-item strong {

  overflow:
    hidden;


  margin-top:
    2px;


  color:
    #4d4d4d;


  font-size:
    8.5px;

  font-weight:
    800;


  text-overflow:
    ellipsis;

  white-space:
    nowrap;
}


/* =====================================================
   BOTTOM
===================================================== */

.property-card-bottom {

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
    13px;


  border-top:
    1px solid
    #ededed;
}


.property-card-code {

  min-width:
    0;


  display:
    flex;

  flex-direction:
    column;
}


.property-card-code span {

  color:
    #a0a0a0;


  font-size:
    7px;

  font-weight:
    700;
}


.property-card-code strong {

  overflow:
    hidden;


  max-width:
    110px;


  margin-top:
    2px;


  color:
    #535353;


  font-size:
    8.5px;

  font-weight:
    800;


  text-overflow:
    ellipsis;

  white-space:
    nowrap;
}


/* =====================================================
   VIEW DETAIL
===================================================== */

.property-view-detail {

  min-height:
    34px;


  display:
    inline-flex;

  align-items:
    center;

  justify-content:
    center;


  gap:
    7px;


  padding:
    0
    5px
    0
    11px;


  border:
    1px solid
    var(--card-red);

  border-radius:
    9px;


  background:
    var(--card-red);


  color:
    #ffffff;


  font-size:
    8.5px;

  font-weight:
    850;

  white-space:
    nowrap;


  box-shadow:
    0 6px 15px
    rgba(
      215,
      25,
      32,
      .15
    );


  transition:
    background .2s ease,
    transform .2s ease,
    box-shadow .2s ease;
}


.property-view-detail-icon {

  width:
    25px;

  height:
    25px;


  display:
    grid;

  place-items:
    center;


  border-radius:
    7px;


  background:
    rgba(
      255,
      255,
      255,
      .16
    );
}


.property-card-full:hover
.property-view-detail {

  background:
    var(--card-red-dark);


  transform:
    translateX(2px);


  box-shadow:
    0 8px 19px
    rgba(
      215,
      25,
      32,
      .22
    );
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width:
    1200px
) {

  .property-card-content {

    padding:
      15px;
  }


  .property-spec-item {

    gap:
      5px;

    padding:
      9px 6px;
  }


  .property-spec-icon {

    width:
      25px;

    height:
      25px;
  }
}


@media (
  max-width:
    600px
) {

  .property-card.property-card-full {

    border-radius:
      15px;
  }


  .property-card-content {

    padding:
      14px;
  }


  .property-card-price {

    font-size:
      19px;
  }


  .property-card-title {

    font-size:
      14px;
  }
}


@media (
  max-width:
    390px
) {

  .property-spec-grid {

    grid-template-columns:
      1fr;
  }


  .property-spec-item {

    border-right:
      0;

    border-bottom:
      1px solid
      #eeeeee;
  }


  .property-spec-item:last-child {

    border-bottom:
      0;
  }


  .property-extra-info {

    grid-template-columns:
      1fr;
  }
}

`;