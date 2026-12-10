
import { useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Polyline,
  Popup,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

const PAGADIAN_CENTER = [7.8257, 123.4370];

function isValidCoordinate(latitude, longitude) {
  const lat = Number(latitude);
  const lng = Number(longitude);

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function MapResizeHandler() {
  const map = useMap();

  // Helps the map render correctly when its container changes size.
  useMemo(() => {
    map.invalidateSize();
  }, [map]);

  return null;
}

export default function PagadianMap({
  locations = [],
  routes = [],
  height = "450px",
  zoom = 12,
}) {
  const mappedLocations = useMemo(() => {
    const locationMarkers = locations
      .filter((location) =>
        isValidCoordinate(
          location.latitude ?? location.lat,
          location.longitude ?? location.lng
        )
      )
      .map((location, index) => ({
        id: location._id ?? location.id ?? `location-${index}`,
        name: location.name || "Unnamed location",
        description: location.description || "",
        type: location.type || "location",
        position: [
          Number(location.latitude ?? location.lat),
          Number(location.longitude ?? location.lng),
        ],
      }));

    const routeMarkers = [];

    routes.forEach((route, index) => {
      const routeId = route._id ?? route.id ?? index;

      const endpoints = [
        {
          name: route.origin_barangay || "Route origin",
          latitude: route.origin_latitude,
          longitude: route.origin_longitude,
          type: "origin",
        },
        {
          name: route.destination_barangay || "Route destination",
          latitude: route.destination_latitude,
          longitude: route.destination_longitude,
          type: "destination",
        },
      ];

      endpoints.forEach((endpoint, endpointIndex) => {
        if (
          isValidCoordinate(
            endpoint.latitude,
            endpoint.longitude
          )
        ) {
          routeMarkers.push({
            id: `${routeId}-${endpointIndex}`,
            name: endpoint.name,
            description: `Route: ${
              route.origin_barangay || "Unknown"
            } → ${route.destination_barangay || "Unknown"}`,
            type: endpoint.type,
            position: [
              Number(endpoint.latitude),
              Number(endpoint.longitude),
            ],
          });
        }
      });
    });

    return [...locationMarkers, ...routeMarkers];
  }, [locations, routes]);

  const routeLines = useMemo(() => {
    return routes
      .filter(
        (route) =>
          isValidCoordinate(
            route.origin_latitude,
            route.origin_longitude
          ) &&
          isValidCoordinate(
            route.destination_latitude,
            route.destination_longitude
          )
      )
      .map((route, index) => ({
        id: route._id ?? route.id ?? `route-${index}`,
        name: `${route.origin_barangay || "Origin"} → ${
          route.destination_barangay || "Destination"
        }`,
        positions: [
          [
            Number(route.origin_latitude),
            Number(route.origin_longitude),
          ],
          [
            Number(route.destination_latitude),
            Number(route.destination_longitude),
          ],
        ],
      }));
  }, [routes]);

  const hasMapData =
    mappedLocations.length > 0 || routeLines.length > 0;

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-col gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-text-dark">
            Pagadian City Map
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            View mapped terminals and transportation route locations.
          </p>
        </div>

        <span className="w-fit rounded-full bg-mint-fresh/40 px-3 py-1 text-xs font-semibold text-text-dark">
          OpenStreetMap
        </span>
      </div>

      {/* Map */}
      <div className="relative w-full" style={{ height }}>
        <MapContainer
          center={PAGADIAN_CENTER}
          zoom={zoom}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <MapResizeHandler />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Route lines */}
          {routeLines.map((route) => (
            <Polyline
              key={route.id}
              positions={route.positions}
              pathOptions={{
                color: "#6256a8",
                weight: 4,
                opacity: 0.8,
              }}
            >
              <Popup>
                <strong>{route.name}</strong>
              </Popup>
            </Polyline>
          ))}

          {/* Location markers */}
          {mappedLocations.map((location) => {
            const markerColor =
              location.type === "origin"
                ? "#16a34a"
                : location.type === "destination"
                  ? "#dc2626"
                  : "#6256a8";

            return (
              <CircleMarker
                key={location.id}
                center={location.position}
                radius={8}
                pathOptions={{
                  color: markerColor,
                  fillColor: markerColor,
                  fillOpacity: 0.85,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="min-w-36">
                    <strong>{location.name}</strong>

                    {location.description && (
                      <p className="mt-1 text-sm">
                        {location.description}
                      </p>
                    )}

                    <p className="mt-1 text-xs capitalize text-gray-500">
                      {location.type}
                    </p>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>

        {!hasMapData && (
          <div className="pointer-events-none absolute left-1/2 top-4 z-[500] w-[90%] max-w-sm -translate-x-1/2 rounded-xl border border-gray-200 bg-white/95 p-3 text-center shadow-md">
            <p className="text-sm font-semibold text-gray-700">
              No mapped locations yet
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Add latitude and longitude coordinates to your terminal
              or route records to display markers.
            </p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-5 gap-y-3 border-t border-gray-100 px-5 py-4">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <span className="h-3 w-3 rounded-full bg-green-600" />
          Route Origin
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-600">
          <span className="h-3 w-3 rounded-full bg-red-600" />
          Route Destination
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-600">
          <span className="h-3 w-3 rounded-full bg-[#6256a8]" />
          Other Locations
        </div>
      </div>
    </section>
  );
}
