"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix para el icono de Leaflet en Next.js
const customIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface Props {
  lat?: number;
  lng?: number;
  onChange: (lat: number, lng: number) => void;
}

// Subcomponente para manejar clicks en el mapa
const LocationMarker = ({
  position,
  setPosition,
}: {
  position: L.LatLng | null;
  setPosition: (pos: L.LatLng) => void;
}) => {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  return position === null ? null : (
    <Marker position={position} icon={customIcon} />
  );
};

export const MapLocationPicker = ({ lat, lng, onChange }: Props) => {
  const [position, setPosition] = useState<L.LatLng | null>(
    lat && lng ? new L.LatLng(lat, lng) : null,
  );
  const [map, setMap] = useState<L.Map | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  // Default to Caracas or the provided lat/lng
  const defaultCenter =
    lat && lng
      ? ([lat, lng] as [number, number])
      : ([10.4806, -66.9036] as [number, number]);

  // Notificar al padre cuando cambie
  useEffect(() => {
    if (position) {
      onChange(position.lat, position.lng);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position]);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Tu navegador no soporta geolocalización.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const newPos = new L.LatLng(latitude, longitude);
        setPosition(newPos);
        if (map) {
          map.flyTo(newPos, 16);
        }
        setIsLocating(false);
      },
      (err) => {
        console.error(err);
        if (err.code === err.TIMEOUT) {
          alert(
            "Tiempo de espera agotado al intentar obtener tu ubicación. Verifica que tu dispositivo tenga activada la ubicación.",
          );
        } else {
          alert(
            "No se pudo obtener la ubicación. Asegúrate de haber dado los permisos en tu navegador.",
          );
        }
        setIsLocating(false);
      },
      // Usar enableHighAccuracy: false y maximumAge: Infinity suele ayudar si el OS está lento
      { enableHighAccuracy: false, timeout: 20000, maximumAge: Infinity },
    );
  };

  return (
    <div className="w-full flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleGetLocation}
          disabled={isLocating}
          className="w-fit flex items-center gap-2 px-4 py-2 text-sm font-bold text-primary-700 bg-primary-50 rounded-md hover:bg-primary-100 transition-colors border border-primary-200 disabled:opacity-50"
        >
          {isLocating ? (
            <>
              <span className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
              Ubicando...
            </>
          ) : (
            <>📍 Usar mi ubicación actual</>
          )}
        </button>

        {position && (
          <a
            href={`https://www.google.com/maps?q=${position.lat},${position.lng}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md hover:bg-emerald-100 transition-colors truncate max-w-full"
            title="Ver en Google Maps"
          >
            <span>🔗 URL a enviar:</span>
            <span className="font-mono bg-white px-1.5 py-0.5 rounded shadow-sm opacity-80 truncate max-w-[150px] sm:max-w-xs">
              google.com/maps?q={position.lat.toFixed(5)},
              {position.lng.toFixed(5)}
            </span>
          </a>
        )}
      </div>

      <div className="w-full h-[300px] rounded-md overflow-hidden border border-slate-200 z-0 relative shadow-inner">
        <MapContainer
          center={defaultCenter}
          zoom={13}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%", zIndex: 0 }}
          ref={setMap}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={position} setPosition={setPosition} />
        </MapContainer>

        {/* Banner Instruccional */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900/80 backdrop-blur-sm px-4 py-2 rounded-full text-xs font-semibold text-white shadow-lg pointer-events-none z-[400] whitespace-nowrap">
          Mueve el mapa y toca para fijar el pin exacto
        </div>
      </div>
    </div>
  );
};
