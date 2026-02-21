import React, { useState, useEffect, useRef } from 'react';
import { Scan, X, Zap, ChevronRight } from 'lucide-react';
import { AR_ENABLED_POIS, AR_CONTENT } from './arContent';
import { POIS } from '../shared/poisData';

const AR_TRIGGER_DISTANCE = 300; // meters

function calcDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function ARProximityBanner({ onOpenAR }) {
  const [nearbyPoi, setNearbyPoi] = useState(null);
  const [distance, setDistance] = useState(null);
  const [dismissed, setDismissed] = useState(null); // poi id
  const [visible, setVisible] = useState(false);
  const watchId = useRef(null);

  useEffect(() => {
    if (!navigator.geolocation) return;
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let closest = null;
        let closestDist = Infinity;

        for (const poi of POIS) {
          if (!AR_ENABLED_POIS.has(poi.id)) continue;
          const d = calcDistance(latitude, longitude, poi.lat, poi.lng);
          if (d < AR_TRIGGER_DISTANCE && d < closestDist) {
            closestDist = d;
            closest = poi;
          }
        }

        if (closest && closest.id !== dismissed) {
          setNearbyPoi(closest);
          setDistance(Math.round(closestDist));
          setVisible(true);
        } else if (!closest) {
          setVisible(false);
          setTimeout(() => setNearbyPoi(null), 400);
        }
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId.current);
  }, [dismissed]);

  const handleDismiss = () => {
    setDismissed(nearbyPoi?.id);
    setVisible(false);
    setTimeout(() => setNearbyPoi(null), 400);
  };

  if (!nearbyPoi) return null;
  const content = AR_CONTENT[nearbyPoi.id];

  return (
    <div
      className={`fixed bottom-20 left-4 right-4 z-[80] transition-all duration-500 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      }`}
    >
      <div className="bg-gray-900/95 backdrop-blur-xl border border-amber-500/30 rounded-2xl p-4 shadow-2xl">
        <div className="flex items-center gap-3">
          {/* AR Icon pulsing */}
          <div className="relative flex-shrink-0">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-violet-600 flex items-center justify-center">
              <Scan className="w-6 h-6 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-gray-900 animate-pulse" />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-amber-400 text-xs font-black uppercase tracking-wider">✦ AR disponível</span>
              <span className="text-gray-600 text-xs">· {distance}m</span>
            </div>
            <p className="text-white font-bold text-sm truncate">{nearbyPoi.name}</p>
            <p className="text-gray-400 text-xs truncate">{content?.description || 'Experiência de realidade aumentada'}</p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => onOpenAR(nearbyPoi)}
              className="flex items-center gap-1 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs px-3 py-2 rounded-xl transition-all"
            >
              <Scan className="w-3.5 h-3.5" />
              Abrir AR
            </button>
            <button
              onClick={handleDismiss}
              className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white transition-all"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Token reward strip */}
        <div className="flex items-center gap-1.5 mt-2.5 pt-2.5 border-t border-white/5">
          <Zap className="w-3 h-3 text-amber-400" />
          <span className="text-amber-400 text-xs font-bold">+{nearbyPoi.tokens} tokens BSB</span>
          <span className="text-gray-600 text-xs">ao fazer check-in AR</span>
        </div>
      </div>
    </div>
  );
}