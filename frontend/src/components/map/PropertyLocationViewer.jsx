import {
  useEffect,
  useRef,
} from "react";

import L from "leaflet";

import {
  ExternalLink,
  MapPin,
} from "lucide-react";

import "leaflet/dist/leaflet.css";

import "./PropertyMap.css";


export default function PropertyLocationViewer({
  latitude,
  longitude,
  address,
}) {

  const mapElementRef =
    useRef(null);

  const mapRef =
    useRef(null);


  const lat =
    Number(latitude);

  const lng =
    Number(longitude);


  const hasLocation =
    Number.isFinite(lat)
    &&
    Number.isFinite(lng);


  // =====================================================
  // TẠO BẢN ĐỒ CHỈ XEM
  // =====================================================

  useEffect(() => {

    if (
      !hasLocation
      ||
      !mapElementRef.current
      ||
      mapRef.current
    ) {
      return;
    }


    const map =
      L.map(
        mapElementRef.current,
        {
          scrollWheelZoom: false,
        }
      ).setView(
        [lat, lng],
        17
      );


    L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,

        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }
    ).addTo(map);


    L.circleMarker(
      [lat, lng],
      {
        radius: 10,
        weight: 3,
        fillOpacity: 0.9,
      }
    )
      .addTo(map)
      .bindPopup(
        address
        ||
        "Vị trí bất động sản"
      )
      .openPopup();


    mapRef.current =
      map;


    setTimeout(
      () => {
        map.invalidateSize();
      },
      150
    );


    return () => {

      map.remove();

      mapRef.current =
        null;
    };

  }, [
    hasLocation,
    lat,
    lng,
    address,
  ]);


  // =====================================================
  // CHƯA CÓ TỌA ĐỘ
  // =====================================================

  if (!hasLocation) {

    return (

      <div className="property-map-empty">

        <MapPin size={20} />

        <span>
          Hồ sơ chưa có vị trí bản đồ.
        </span>

      </div>
    );
  }


  // =====================================================
  // GOOGLE MAPS URL
  // KHÔNG CẦN API KEY
  // =====================================================

  const googleMapsUrl =
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${lat},${lng}`
    )}`;


  return (

    <div className="property-map-block">

      <div className="property-map-viewer-header">

        <div>

          <div className="property-map-title">
            Vị trí bất động sản
          </div>


          {address && (

            <div className="property-map-address">

              <MapPin size={17} />

              <span>
                {address}
              </span>

            </div>
          )}

        </div>


        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="property-map-google-button"
        >

          <ExternalLink size={17} />

          Mở trên Google Maps

        </a>

      </div>


      <div
        ref={mapElementRef}
        className="property-map"
      />

    </div>
  );
}