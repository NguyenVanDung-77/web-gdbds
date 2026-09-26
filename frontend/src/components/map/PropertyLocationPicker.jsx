import {
  useEffect,
  useRef,
} from "react";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import "./PropertyMap.css";


const DEFAULT_CENTER = [
  16.0,
  106.0,
];


export default function PropertyLocationPicker({
  latitude,
  longitude,
  onChange,
}) {

  const mapElementRef =
    useRef(null);

  const mapRef =
    useRef(null);

  const markerRef =
    useRef(null);


  // =====================================================
  // TẠO BẢN ĐỒ
  // =====================================================

  useEffect(() => {

    if (
      !mapElementRef.current
      ||
      mapRef.current
    ) {
      return;
    }


    const lat =
      Number(latitude);

    const lng =
      Number(longitude);


    const hasLocation =
      Number.isFinite(lat)
      &&
      Number.isFinite(lng);


    const initialCenter =
      hasLocation
        ? [lat, lng]
        : DEFAULT_CENTER;


    const map =
      L.map(
        mapElementRef.current
      ).setView(
        initialCenter,
        hasLocation
          ? 17
          : 5
      );


    // ===================================================
    // OPENSTREETMAP
    // KHÔNG CẦN API KEY
    // ===================================================

    L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,

        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }
    ).addTo(map);


    // ===================================================
    // NẾU ĐÃ CÓ TỌA ĐỘ THÌ HIỆN GHIM
    // ===================================================

    if (hasLocation) {

      markerRef.current =
        L.circleMarker(
          [lat, lng],
          {
            radius: 9,
            weight: 3,
            fillOpacity: 0.9,
          }
        ).addTo(map);
    }


    // ===================================================
    // USER CLICK VÀO MAP
    // ===================================================

    map.on(
      "click",
      (event) => {

        const selectedLatitude =
          event.latlng.lat;

        const selectedLongitude =
          event.latlng.lng;


        if (markerRef.current) {

          markerRef.current.setLatLng([
            selectedLatitude,
            selectedLongitude,
          ]);

        } else {

          markerRef.current =
            L.circleMarker(
              [
                selectedLatitude,
                selectedLongitude,
              ],
              {
                radius: 9,
                weight: 3,
                fillOpacity: 0.9,
              }
            ).addTo(map);
        }


        if (
          typeof onChange
          ===
          "function"
        ) {

          onChange({
            latitude:
              selectedLatitude,

            longitude:
              selectedLongitude,
          });
        }
      }
    );


    mapRef.current =
      map;


    // Tránh map bị sai kích thước khi vừa render
    setTimeout(
      () => {
        map.invalidateSize();
      },
      100
    );


    // ===================================================
    // CLEANUP
    // ===================================================

    return () => {

      map.remove();

      mapRef.current =
        null;

      markerRef.current =
        null;
    };

  }, []);


  // =====================================================
  // KHI TỌA ĐỘ THAY ĐỔI TỪ FORM
  // =====================================================

  useEffect(() => {

    if (!mapRef.current) {
      return;
    }


    const lat =
      Number(latitude);

    const lng =
      Number(longitude);


    if (
      !Number.isFinite(lat)
      ||
      !Number.isFinite(lng)
    ) {
      return;
    }


    if (markerRef.current) {

      markerRef.current.setLatLng([
        lat,
        lng,
      ]);

    } else {

      markerRef.current =
        L.circleMarker(
          [lat, lng],
          {
            radius: 9,
            weight: 3,
            fillOpacity: 0.9,
          }
        ).addTo(
          mapRef.current
        );
    }


    mapRef.current.setView(
      [lat, lng],
      17
    );

  }, [
    latitude,
    longitude,
  ]);


  return (

    <div className="property-map-block">

      <div className="property-map-title">
        Chọn vị trí bất động sản
      </div>


      <div className="property-map-description">
        Phóng to bản đồ rồi nhấp vào đúng vị trí
        của bất động sản để đặt ghim.
      </div>


      <div
        ref={mapElementRef}
        className="property-map"
      />


      {latitude && longitude && (

        <div className="property-map-coordinates">

          <span>
            Vĩ độ:{" "}
            {Number(latitude).toFixed(6)}
          </span>

          <span>
            Kinh độ:{" "}
            {Number(longitude).toFixed(6)}
          </span>

        </div>
      )}

    </div>
  );
}