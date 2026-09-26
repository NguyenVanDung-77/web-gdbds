import {
  ExternalLink,
  MapPin,
} from "lucide-react";


export default function PropertyGoogleMap({

  address,

  latitude,

  longitude,

}) {

  const lat =
    Number(
      latitude
    );


  const lng =
    Number(
      longitude
    );


  const hasLocation =
    latitude !== null
    &&
    latitude !== undefined
    &&
    latitude !== ""
    &&
    longitude !== null
    &&
    longitude !== undefined
    &&
    longitude !== ""
    &&
    Number.isFinite(
      lat
    )
    &&
    Number.isFinite(
      lng
    )
    &&
    lat >= -90
    &&
    lat <= 90
    &&
    lng >= -180
    &&
    lng <= 180;


  // =====================================================
  // HỒ SƠ CŨ CHƯA CÓ TỌA ĐỘ
  // =====================================================

  if (!hasLocation) {

    return (

      <div
        style={{
          padding: "18px",

          border:
            "1px dashed #cbd5e1",

          borderRadius:
            "14px",

          background:
            "#f8fafc",

          color:
            "#64748b",
        }}
      >

        <div
          style={{
            display:
              "flex",

            alignItems:
              "center",

            gap:
              "8px",

            fontWeight:
              "700",

            marginBottom:
              "6px",
          }}
        >

          <MapPin
            size={18}
          />

          Chưa có tọa độ vị trí

        </div>


        <div
          style={{
            fontSize:
              "14px",

            lineHeight:
              "1.6",
          }}
        >

          Hồ sơ này chưa có dữ liệu
          vĩ độ và kinh độ.

        </div>

      </div>
    );
  }


  // =====================================================
  // GOOGLE MAPS URL
  // =====================================================

  const googleMapsUrl =
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${lat},${lng}`
    )}`;


  /*
   * Khung Google Maps xem trực tiếp.
   *
   * Nếu Google thay đổi chính sách iframe,
   * nút "Mở trên Google Maps" bên dưới
   * vẫn hoạt động độc lập.
   */
  const googleMapsEmbedUrl =
    `https://maps.google.com/maps?q=${encodeURIComponent(
      `${lat},${lng}`
    )}&z=17&output=embed`;


  return (

    <div>

      {/* ===============================================
          THÔNG TIN VỊ TRÍ
      =============================================== */}

      <div
        style={{
          display:
            "grid",

          gridTemplateColumns:
            "repeat(auto-fit, minmax(200px, 1fr))",

          gap:
            "12px",

          marginBottom:
            "16px",
        }}
      >

        <LocationInfo
          label="Địa chỉ"
          value={
            address
            ||
            "Chưa cập nhật địa chỉ"
          }
        />


        <LocationInfo
          label="Vĩ độ (Latitude)"
          value={
            lat.toFixed(
              7
            )
          }
        />


        <LocationInfo
          label="Kinh độ (Longitude)"
          value={
            lng.toFixed(
              7
            )
          }
        />

      </div>


      {/* ===============================================
          GOOGLE MAPS
      =============================================== */}

      <div
        style={{
          overflow:
            "hidden",

          width:
            "100%",

          height:
            "380px",

          border:
            "1px solid #e2e8f0",

          borderRadius:
            "16px",

          background:
            "#f8fafc",
        }}
      >

        <iframe
          title="Vị trí bất động sản trên Google Maps"
          src={
            googleMapsEmbedUrl
          }
          width="100%"
          height="100%"
          style={{
            border:
              "0",
          }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />

      </div>


      {/* ===============================================
          GOOGLE MAPS BUTTON
      =============================================== */}

      <div
        style={{
          display:
            "flex",

          alignItems:
            "center",

          justifyContent:
            "space-between",

          flexWrap:
            "wrap",

          gap:
            "12px",

          marginTop:
            "14px",
        }}
      >

        <div
          style={{
            display:
              "flex",

            alignItems:
              "center",

            gap:
              "7px",

            color:
              "#64748b",

            fontSize:
              "13px",
          }}
        >

          <MapPin
            size={16}
          />

          Ghim được tạo từ tọa độ
          khách hàng cung cấp.

        </div>


        <a
          href={
            googleMapsUrl
          }
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display:
              "inline-flex",

            alignItems:
              "center",

            justifyContent:
              "center",

            gap:
              "8px",

            minHeight:
              "42px",

            padding:
              "0 16px",

            borderRadius:
              "10px",

            background:
              "#2563eb",

            color:
              "#ffffff",

            fontWeight:
              "700",

            fontSize:
              "14px",

            textDecoration:
              "none",
          }}
        >

          <ExternalLink
            size={17}
          />

          Mở trên Google Maps

        </a>

      </div>

    </div>
  );
}


/* =====================================================
   LOCATION INFO
===================================================== */

function LocationInfo({
  label,
  value,
}) {

  return (

    <div
      style={{
        padding:
          "14px",

        border:
          "1px solid #e2e8f0",

        borderRadius:
          "12px",

        background:
          "#f8fafc",
      }}
    >

      <div
        style={{
          marginBottom:
            "5px",

          color:
            "#64748b",

          fontSize:
            "12px",

          fontWeight:
            "700",

          textTransform:
            "uppercase",

          letterSpacing:
            "0.03em",
        }}
      >

        {label}

      </div>


      <div
        style={{
          color:
            "#0f172a",

          fontSize:
            "14px",

          fontWeight:
            "700",

          lineHeight:
            "1.5",

          wordBreak:
            "break-word",
        }}
      >

        {value}

      </div>

    </div>
  );
}