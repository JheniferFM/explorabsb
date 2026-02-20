import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { AXES } from '../shared/poisData';
import { calcETA } from './useRouteGeo';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

function createRouteIcon(idx, isVisited, isCurrent, color) {
  const bg = isVisited ? color : isCurrent ? '#fff' : '#1F2937';
  const border = isVisited ? '#fff' : color;
  const textColor = isVisited ? '#fff' : isCurrent ? color : color;
  const scale = isCurrent ? 1.3 : 1;
  const size = Math.round(34 * scale);

  return L.divIcon({
    className: '',
    html: `<div style="
      width:${size}px; height:${size}px; border-radius:50%;
      background:${bg};
      border:2.5px solid ${border};
      box-shadow:0 2px 12px rgba(0,0,0,0.6)${isCurrent ? `,0 0 16px ${color}88` : ''};
      display:flex; align-items:center; justify-content:center;
      font-weight:900; font-size:${isCurrent ? 14 : 11}px;
      color:${textColor};
      transition: all 0.3s;
    ">${isVisited ? '✓' : idx + 1}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2 - 4],
  });
}

function FitRouteBounds({ pois }) {
  const map = useMap();
  useEffect(() => {
    if (!pois.length) return;
    const bounds = L.latLngBounds(pois.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [60, 60], maxZoom: 14 });
  }, [pois.map((p) => p.id).join(',')]);
  return null;
}

function UserMarker({ pos }) {
  const map = useMap();
  const userIcon = L.divIcon({
    className: '',
    html: `<div style="width:16px;height:16px;background:#3B82F6;border:3px solid #fff;border-radius:50%;box-shadow:0 0 12px #3B82F680;"></div>`,
    iconSize: [16, 16], iconAnchor: [8, 8],
  });
  if (!pos) return null;
  return <Marker position={[pos.lat, pos.lng]} icon={userIcon} />;
}

export default function ActiveRouteMap({ route, visitedIds, currentPoiIdx, onPoiClick, userPos, travelMode }) {
  const color = '#F59E0B';

  return (
    <MapContainer
      center={[-15.7998, -47.8646]}
      zoom={12}
      style={{ height: '100%', width: '100%' }}
      className="z-0"
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; CARTO'
      />
      <FitRouteBounds pois={route.pois} />

      {/* Route polyline */}
      <Polyline
        positions={route.pois.map((p) => [p.lat, p.lng])}
        pathOptions={{ color, weight: 3, dashArray: '10 6', opacity: 0.85 }}
      />

      {route.pois.map((poi, idx) => {
        const isVisited = visitedIds.has(poi.id);
        const isCurrent = idx === currentPoiIdx;
        const axis = AXES[poi.axis] || {};
        const eta = userPos ? calcETA(
          Math.sqrt((poi.lat - userPos.lat) ** 2 + (poi.lng - userPos.lng) ** 2) * 111320,
          travelMode || 'walking'
        ) : null;
        return (
          <Marker
            key={poi.id}
            position={[poi.lat, poi.lng]}
            icon={createRouteIcon(idx, isVisited, isCurrent, color)}
            eventHandlers={{ click: () => onPoiClick(poi, idx) }}
          >
            <Popup>
              <div style={{ background: '#111827', color: '#fff', borderRadius: 10, padding: '10px 14px', minWidth: 190 }}>
                <div style={{ fontSize: 16, marginBottom: 2 }}>{axis.icon || '📍'}</div>
                <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 2 }}>{poi.name}</div>
                <div style={{ color: '#9CA3AF', fontSize: 11, marginBottom: 4 }}>{axis.name}</div>
                {eta && !isVisited && (
                  <div style={{ fontSize: 11, color: '#60A5FA', fontWeight: 700, marginBottom: 4 }}>
                    ⏱ {eta} de distância
                  </div>
                )}
                {isCurrent && (
                  <div style={{ fontSize: 11, color: '#F59E0B', fontWeight: 700, marginBottom: 6 }}>
                    📍 Próximo destino
                  </div>
                )}
                <button
                  onClick={() => onPoiClick(poi, idx)}
                  style={{
                    background: isVisited ? '#065F46' : '#D97706',
                    color: '#fff', border: 'none', borderRadius: 8,
                    padding: '5px 12px', fontSize: 11, fontWeight: 700,
                    cursor: 'pointer', width: '100%'
                  }}
                >
                  {isVisited ? '✓ Visitado' : '📍 Ver detalhes'}
                </button>
              </div>
            </Popup>
          </Marker>
        );
      })}

      <UserMarker pos={userPos} />
    </MapContainer>
  );
}