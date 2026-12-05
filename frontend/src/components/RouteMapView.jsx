import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";

const busPinIcon = L.divIcon({
  className: "bus-marker-icon",
  html: `<div style="width:32px;height:32px;border-radius:9999px;background:#0b1f4d;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(11,31,77,0.45);display:flex;align-items:center;justify-content:center;color:#d7b354;font-weight:800;font-size:12px;">B</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const stopPinIcon = L.divIcon({
  className: "stop-marker-icon",
  html: `<div style="width:14px;height:14px;border-radius:9999px;background:#ffffff;border:3px solid #4a78d8;box-shadow:0 2px 6px rgba(0,0,0,0.25);"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export default function RouteMapView({
  busPos,
  mapCoords,
  routeStops,
  activeBusLabel,
  currentSpeed,
}) {
  return (
    <div className="h-[340px] sm:h-[420px] w-full">
      <MapContainer
        center={busPos}
        zoom={11}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {mapCoords.length > 1 && (
          <Polyline positions={mapCoords} color="#4a78d8" weight={4} opacity={0.8} />
        )}
        {routeStops.map(
          (s, i) =>
            typeof s.lat === "number" &&
            typeof s.lng === "number" && (
              <Marker key={s.id || i} position={[s.lat, s.lng]} icon={stopPinIcon}>
                <Popup>
                  <strong>{s.name}</strong>
                  <br />
                  {s.scheduled}
                </Popup>
              </Marker>
            )
        )}
        <Marker position={busPos} icon={busPinIcon}>
          <Popup>
            <strong>{activeBusLabel}</strong>
            <br />
            {currentSpeed} km/h
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
