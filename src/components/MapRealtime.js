"use client";

import { useEffect, useState } from "react";

import L from "leaflet";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

// =========================
// FIX MARKER ICON
// =========================

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({

  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// =========================
// REFRESH MAP
// =========================

function ResizeMap() {

  const map = useMap();

  useEffect(() => {

    setTimeout(() => {

      map.invalidateSize();

    }, 200);

  }, [map]);

  return null;
}

// =========================
// AUTO CENTER MAP
// =========================

function ChangeMapView({
  latitude,
  longitude,
}) {

  const map = useMap();

  useEffect(() => {

    map.setView(
      [latitude, longitude],
      16
    );

  }, [latitude, longitude]);

  return null;
}

// =========================
// MAP REALTIME
// =========================

export default function MapRealtime({
  latitude,
  longitude,
  tujuan,
}) {

  const [routeCoords, setRouteCoords] =
    useState([]);

  // =========================
  // KOORDINAT TUJUAN
  // =========================

const tujuanCoords = {

  "masjid al muttaqin": [
    -6.40048,
    106.86051
  ],

  "warung mbak pur": [
    -6.39949,
    106.85942
  ],

  "rumah": [
    -6.400407,
    106.858223
  ],
};

  // =========================
  // AMBIL ROUTE ORS
  // =========================

  useEffect(() => {

    async function ambilRoute() {

      console.log("Tujuan:", tujuan);

      // TUJUAN TIDAK ADA
      const tujuanFix =
tujuan?.toLowerCase();

if (!tujuanFix ||
    !tujuanCoords[tujuanFix]) {

        console.log(
          "Tujuan tidak ditemukan"
        );

        setRouteCoords([]);

        return;
      }

      try {

        const end =
          tujuanCoords[tujuanFix];

        console.log(
          "Mengambil route ORS..."
        );

        const response =
          await fetch(

            "https://api.openrouteservice.org/v2/directions/foot-walking/geojson",

            {

              method: "POST",

              headers: {

                "Authorization":
                  "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjgzMjE2MDFhZjE5OTRjOTJhYzg5OTc0YTc2YmFlYjk5IiwiaCI6Im11cm11cjY0In0=",

                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({

                coordinates: [

                  [longitude, latitude],

                  [end[1], end[0]],
                ],
              }),
            }
          );

        // RESPONSE ERROR
        if (!response.ok) {

          console.log(
            "ORS ERROR:",
            response.status
          );

          setRouteCoords([]);

          return;
        }

        const data =
          await response.json();

        console.log(
          "DATA ORS:",
          data
        );

        // VALIDASI ROUTE
        if (
            !data.features ||
            data.features.length === 0
           ) {

          console.log(
            "Route tidak ditemukan"
          );

          setRouteCoords([]);

          return;
        }

        const coords =
          data.features[0]
          .geometry.coordinates;

        // FORMAT LEAFLET
        const leafletCoords =
          coords.map((c) => [

            c[1],
            c[0],
          ]);

        setRouteCoords(
          leafletCoords
        );

        console.log(
          "Route berhasil dibuat"
        );

      } catch (error) {

        console.log(
          "ERROR ORS:",
          error
        );

        setRouteCoords([]);
      }
    }

    ambilRoute();

  }, [latitude, longitude, tujuan]);

  return (

    <div
      style={{
        width: "100%",
        height: "500px",
      }}
    >

      <MapContainer
        center={[latitude, longitude]}
        zoom={16}
        scrollWheelZoom={true}
        style={{
          width: "100%",
          height: "100%",
          borderRadius: "20px",
        }}
      >

        <ResizeMap />

        <ChangeMapView
          latitude={latitude}
          longitude={longitude}
        />

        {/* TILE */}

        <TileLayer
          attribution='&copy; CARTO'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        {/* MARKER USER */}

        <Marker
          position={[
            latitude,
            longitude,
          ]}
        >

          <Popup>
            Lokasi Tongkat Tunanetra
          </Popup>

        </Marker>

        {/* MARKER TUJUAN */}

        {tujuanCoords[tujuan?.toLowerCase()] && (

          <Marker
            position={
  tujuanCoords[
    tujuan?.toLowerCase()
  ]
}
          >

            <Popup>
              {tujuan}
            </Popup>

          </Marker>

        )}

        {/* GARIS ROUTE */}

        {routeCoords.length > 0 && (

          <Polyline
            positions={routeCoords}

            pathOptions={{
              color: "blue",
              weight: 6,
            }}
          />

        )}

      </MapContainer>

    </div>
  );
}