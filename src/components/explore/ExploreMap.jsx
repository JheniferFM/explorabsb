import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { AXES } from '../shared/poisData';

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const AXIS_COLORS = {
  monumental: '#F59E0B',
  cultural: '#8B5CF6',
  natural: '#10B981',
  inovacao: '#3B82F6',
  sustentavel: '#14B8A6',
};

function createPoiIcon(poi, isVisited) {
  const axis = AXES[poi.axis] || {};
  const color = AXIS_COLORS[poi.axis] || '#9CA3AF';
  const bgColor = isVisited ? color : '#1F2937';
  const border = color;
  const icon = axis.icon || '📍';
  return L.divIcon({
    className: '',
    html: `<div style="
      width:36px; height:36px; border-radius:50%;
      background:${bgColor};
      border:2.5px solid ${border};
      box-shadow:0 2px 10px rgba(0,0,0,0.6);
      display:flex; align-items:center; justify-content:center;
      font-size:16px; line-height:1;
    ">${isVisited ? '<span style="color:#fff;font-size:14px;font-weight:bold;">✓</span>' : icon}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -22],
  });
}

function FitBounds({ pois }) {
  const map = useMap();
  useEffect(() => {
    if (pois.length === 0) return;
    const bounds = L.latLngBounds(pois.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }, [pois.map(p => p.id).join(',')]);
  return null;
}

export default function ExploreMap({ pois, visitedIds, onPoiClick, suggestedRoute }) {
  return (
    <div style={{ height: '100%', width: '100%', borderRadius: '16px', overflow: 'hidden' }}>
      <MapContainer
        center={[-15.7998, -47.8646]}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
        />
        <FitBounds pois={pois} />
        {suggestedRoute && suggestedRoute.length >= 2 && (
          <Polyline
            positions={suggestedRoute.map((p) => [p.lat, p.lng])}
            pathOptions={{ color: '#F59E0B', weight: 3, dashArray: '8 6', opacity: 0.8 }}
          />
        )}
        {pois.map((poi) => {
          const isVisited = visitedIds.has(poi.id);
          const axis = AXES[poi.axis] || {};
          return (
            <Marker
              key={poi.id}
              position={[poi.lat, poi.lng]}
              icon={createPoiIcon(poi, isVisited)}
              eventHandlers={{ click: () => onPoiClick(poi) }}
            >
              <Popup className="dark-popup">
                <div style={{ background: '#111827', color: '#fff', borderRadius: 10, padding: '10px 14px', minWidth: 180 }}>
                  <div style={{ fontSize: 18, marginBottom: 2 }}>{axis.icon || '📍'}</div>
                  <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 2 }}>{poi.name}</div>
                  <div style={{ color: '#9CA3AF', fontSize: 11, marginBottom: 6 }}>{axis.name}</div>
                  <button
                    onClick={() => onPoiClick(poi)}
                    style={{
                      background: isVisited ? '#065F46' : '#D97706',
                      color: '#fff', border: 'none', borderRadius: 8,
                      padding: '5px 12px', fontSize: 11, fontWeight: 700, cursor: 'pointer', width: '100%',
                    }}
                  >
                    {isVisited ? '✓ Visitado' : '📍 Ver detalhes'}
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}