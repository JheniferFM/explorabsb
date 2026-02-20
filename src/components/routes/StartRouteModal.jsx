import React, { useState, useEffect } from 'react';
import { X, Navigation, MapPin, Zap, Clock, Car, Bike, PersonStanding, Loader2, LocateFixed } from 'lucide-react';
import { haversine, calcETA, sortPoisByProximity } from './useRouteGeo';
import { AXES } from '../shared/poisData';

const TRAVEL_MODES = [
  { id: 'walking', label: 'A pé', icon: PersonStanding, speed: '~5 km/h' },
  { id: 'cycling', label: 'Bike', icon: Bike, speed: '~15 km/h' },
  { id: 'driving', label: 'Carro', icon: Car, speed: '~30 km/h' },
];

export default function StartRouteModal({ route, onClose, onStart }) {
  const [userPos, setUserPos] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState(null);
  const [travelMode, setTravelMode] = useState('walking');
  const [optimized, setOptimized] = useState(false);
  const [sortedPois, setSortedPois] = useState(route.pois);

  const locateUser = () => {
    if (!navigator.geolocation) { setGeoError('Geolocalização não disponível.'); return; }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => { setGeoLoading(false); setGeoError('Não foi possível obter sua localização.'); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => { locateUser(); }, []);

  useEffect(() => {
    if (!userPos || !optimized) { setSortedPois(route.pois); return; }
    setSortedPois(sortPoisByProximity(route.pois, userPos.lat, userPos.lng));
  }, [userPos, optimized, route.id]);

  const firstPoi = sortedPois[0];
  const distToFirst = userPos && firstPoi ? haversine(userPos.lat, userPos.lng, firstPoi.lat, firstPoi.lng) : null;
  const etaToFirst = distToFirst !== null ? calcETA(distToFirst, travelMode) : null;
  const totalTokens = route.pois.reduce((s, p) => s + p.tokens, 0);

  const handleStart = () => {
    onStart(route, { sortedPois, travelMode, userPos });
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/70 backdrop-blur-sm flex items-end justify-center" onClick={onClose}>
      <div className="w-full max-w-md card-glass rounded-t-3xl border-t border-white/10 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {/* Gradient header */}
        <div className={`bg-gradient-to-r ${route.gradient} p-5`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">Iniciar Rota</p>
              <h2 className="text-white font-black text-xl mt-0.5">{route.emoji} {route.name}</h2>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-white/70 text-xs">{route.pois.length} pontos</span>
                <span className="text-white/70 text-xs">·</span>
                <span className="text-white/70 text-xs">{route.duration}</span>
                <span className="text-white/70 text-xs">·</span>
                <div className="flex items-center gap-1">
                  <Zap className="w-3 h-3 text-yellow-200" />
                  <span className="text-yellow-200 text-xs font-bold">{totalTokens} BSB</span>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 bg-black/30 rounded-full flex items-center justify-center">
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4 max-h-[65vh] overflow-y-auto">
          {/* Geolocation status */}
          <div className={`rounded-xl border p-3 flex items-center gap-3 ${
            userPos ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-gray-800 border-white/10'
          }`}>
            {geoLoading ? (
              <Loader2 className="w-5 h-5 text-amber-400 animate-spin flex-shrink-0" />
            ) : userPos ? (
              <LocateFixed className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            ) : (
              <MapPin className="w-5 h-5 text-gray-500 flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              {geoLoading && <p className="text-gray-300 text-xs font-semibold">Obtendo sua localização...</p>}
              {userPos && !geoLoading && <p className="text-emerald-400 text-xs font-semibold">Localização obtida ✓</p>}
              {geoError && <p className="text-red-400 text-xs font-semibold">{geoError}</p>}
              {!geoLoading && !userPos && !geoError && <p className="text-gray-400 text-xs">Localizando...</p>}
            </div>
            {(!userPos || geoError) && !geoLoading && (
              <button onClick={locateUser} className="text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors">
                Tentar novamente
              </button>
            )}
          </div>

          {/* Travel mode */}
          <div>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Modo de transporte</p>
            <div className="flex gap-2">
              {TRAVEL_MODES.map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    onClick={() => setTravelMode(m.id)}
                    className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border transition-all ${
                      travelMode === m.id
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                        : 'bg-gray-800 border-white/5 text-gray-500 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs font-bold">{m.label}</span>
                    <span className="text-xs opacity-60">{m.speed}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ETA to first POI */}
          {etaToFirst && (
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 flex items-center gap-3">
              <Clock className="w-5 h-5 text-blue-400 flex-shrink-0" />
              <div>
                <p className="text-blue-400 text-xs font-bold uppercase tracking-wide">Tempo até o 1º ponto</p>
                <p className="text-white font-black text-lg leading-none mt-0.5">{etaToFirst}</p>
                <p className="text-gray-500 text-xs mt-0.5">
                  {distToFirst !== null ? `${distToFirst < 1000 ? Math.round(distToFirst) + 'm' : (distToFirst / 1000).toFixed(1) + 'km'} de distância` : ''}
                  {' · '}{firstPoi?.name}
                </p>
              </div>
            </div>
          )}

          {/* Optimize order toggle */}
          {userPos && (
            <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl p-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-violet-300 text-xs font-bold">Rota otimizada pela distância</p>
                <p className="text-gray-500 text-xs mt-0.5">Reordena os pontos do mais próximo ao mais distante</p>
              </div>
              <button
                onClick={() => setOptimized((v) => !v)}
                className={`relative w-12 h-6 rounded-full transition-all flex-shrink-0 ${optimized ? 'bg-violet-500' : 'bg-gray-700'}`}
              >
                <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${optimized ? 'left-6' : 'left-0.5'}`} />
              </button>
            </div>
          )}

          {/* POI preview with ETAs */}
          <div>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">
              Pontos da rota {optimized ? '(ordem otimizada)' : '(ordem original)'}
            </p>
            <div className="space-y-1.5">
              {sortedPois.map((poi, idx) => {
                const axis = AXES[poi.axis] || {};
                const dist = userPos ? haversine(userPos.lat, userPos.lng, poi.lat, poi.lng) : null;
                const eta = dist !== null ? calcETA(dist, travelMode) : null;
                return (
                  <div key={poi.id} className="flex items-center gap-2.5 bg-white/3 rounded-xl px-3 py-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 border ${route.borderColor} ${route.bgColor} ${route.textColor}`}>
                      {idx + 1}
                    </div>
                    <span className="text-sm flex-shrink-0">{axis.icon || '📍'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-semibold truncate">{poi.name}</p>
                    </div>
                    {eta && (
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Clock className="w-3 h-3 text-gray-500" />
                        <span className="text-gray-400 text-xs">{eta}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Zap className="w-3 h-3 text-amber-500" />
                      <span className="text-amber-500 text-xs font-bold">{poi.tokens}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="px-5 pb-6 pt-1">
          <button
            onClick={handleStart}
            className={`w-full py-4 font-black text-sm rounded-2xl flex items-center justify-center gap-2 bg-gradient-to-r ${route.gradient} text-white hover:brightness-110 transition-all`}
          >
            <Navigation className="w-4 h-4" />
            Começar Agora · {etaToFirst || route.duration}
          </button>
        </div>
      </div>
    </div>
  );
}