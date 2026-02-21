import React, { useState, useEffect, useRef } from 'react';
import { Navigation, Zap } from 'lucide-react';

function calcBearing(lat1, lon1, lat2, lon2) {
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const y = Math.sin(dLon) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function calcDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDist(m) {
  return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`;
}

export default function ARCompass({ nextPoi }) {
  const [userPos, setUserPos] = useState(null);
  const [heading, setHeading] = useState(null); // device compass heading
  const [arrowAngle, setArrowAngle] = useState(0);
  const [distance, setDistance] = useState(null);
  const watchId = useRef(null);

  useEffect(() => {
    if (!nextPoi) return;
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserPos({ lat: latitude, lng: longitude });
        const d = calcDistance(latitude, longitude, nextPoi.lat, nextPoi.lng);
        setDistance(d);
        const bearing = calcBearing(latitude, longitude, nextPoi.lat, nextPoi.lng);
        setArrowAngle(bearing - (heading || 0));
      },
      () => {},
      { enableHighAccuracy: true }
    );
    return () => navigator.geolocation.clearWatch(watchId.current);
  }, [nextPoi, heading]);

  // Device orientation for compass
  useEffect(() => {
    const handler = (e) => {
      if (e.alpha !== null) setHeading(e.alpha);
    };
    if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) {
      DeviceOrientationEvent.requestPermission().then(() => window.addEventListener('deviceorientation', handler)).catch(() => {});
    } else {
      window.addEventListener('deviceorientation', handler);
    }
    return () => window.removeEventListener('deviceorientation', handler);
  }, []);

  if (!nextPoi) return null;

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Compass ring */}
      <div className="relative w-20 h-20">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-2 border-amber-500/40 bg-black/50 backdrop-blur" />
        {/* Cardinal marks */}
        {['N', 'S', 'L', 'O'].map((label, i) => (
          <div key={label} className="absolute inset-0 flex items-start justify-center" style={{ transform: `rotate(${i * 90}deg)` }}>
            <span className="text-amber-500/60 text-xs font-black mt-1">{label}</span>
          </div>
        ))}
        {/* Arrow pointing to next POI */}
        <div
          className="absolute inset-0 flex items-start justify-center transition-transform duration-500"
          style={{ transform: `rotate(${arrowAngle}deg)` }}
        >
          <div className="flex flex-col items-center mt-1">
            <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-b-[18px] border-l-transparent border-r-transparent border-b-amber-400" />
            <div className="w-1.5 h-6 bg-amber-400/50 rounded-b" />
          </div>
        </div>
        {/* Center dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-amber-400 shadow-lg" style={{ boxShadow: '0 0 8px #F59E0B' }} />
        </div>
      </div>

      {/* Info */}
      <div className="text-center">
        <p className="text-amber-400 font-black text-xs">{nextPoi.name}</p>
        {distance !== null && (
          <p className="text-gray-400 text-xs">{formatDist(distance)}</p>
        )}
        <div className="flex items-center justify-center gap-0.5 mt-0.5">
          <Zap className="w-3 h-3 text-amber-400" />
          <span className="text-amber-400 text-xs font-bold">+{nextPoi.tokens}</span>
        </div>
      </div>
    </div>
  );
}