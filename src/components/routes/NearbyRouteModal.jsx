import React, { useState, useEffect } from 'react';
import { X, MapPin, Loader2, Zap, Route, Navigation, AlertCircle } from 'lucide-react';
import { POIS, AXES } from '../shared/poisData';
import { ROUTES } from './routesData';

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

function formatDist(m) {
  return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`;
}

const RADIUS_OPTIONS = [
  { label: '1 km', value: 1000 },
  { label: '3 km', value: 3000 },
  { label: '5 km', value: 5000 },
  { label: '10 km', value: 10000 },
];

export default function NearbyRouteModal({ onClose, onStart }) {
  const [locState, setLocState] = useState('requesting'); // requesting | success | error
  const [userPos, setUserPos] = useState(null);
  const [radius, setRadius] = useState(3000);
  const [nearbyPois, setNearbyPois] = useState([]);
  const [selectedAxis, setSelectedAxis] = useState('all');
  const [routeName, setRouteName] = useState('Minha rota próxima');

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocState('success');
      },
      () => setLocState('error'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  useEffect(() => {
    if (!userPos) return;
    const filtered = POIS
      .map((poi) => ({
        ...poi,
        distance: calcDistance(userPos.lat, userPos.lng, poi.lat, poi.lng),
      }))
      .filter((poi) => poi.distance <= radius)
      .filter((poi) => selectedAxis === 'all' || poi.axis === selectedAxis)
      .sort((a, b) => a.distance - b.distance);
    setNearbyPois(filtered);
  }, [userPos, radius, selectedAxis]);

  const totalTokens = nearbyPois.reduce((s, p) => s + p.tokens, 0);

  const handleStart = () => {
    if (nearbyPois.length === 0) return;
    const syntheticRoute = {
      id: `nearby-${Date.now()}`,
      name: routeName,
      emoji: '📍',
      description: `Rota gerada com ${nearbyPois.length} pontos próximos de você`,
      axis: selectedAxis !== 'all' ? selectedAxis : 'monumental',
      difficulty: 'easy',
      duration: `~${Math.round(nearbyPois.length * 15)} min`,
      distance: formatDist(nearbyPois[nearbyPois.length - 1]?.distance || 0),
      gradient: 'from-amber-500 to-violet-600',
      textColor: 'text-amber-400',
      pois: nearbyPois,
    };
    onStart(syntheticRoute);
  };

  const axisKeys = ['all', ...Object.keys(AXES)];

  return (
    <div className="fixed inset-0 z-[95] bg-black/70 backdrop-blur-sm flex items-end justify-center" onClick={onClose}>
      <div
        className="w-full max-w-md card-glass rounded-t-3xl border-t border-white/10 overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-white/5 flex-shrink-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-violet-600 flex items-center justify-center">
                <Navigation className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-white font-black text-base">Rota pela localização</h2>
                <p className="text-gray-500 text-xs">POIs próximos a você agora</p>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-gray-400">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Location state */}
          {locState === 'requesting' && (
            <div className="flex flex-col items-center gap-3 py-6">
              <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
              <p className="text-gray-400 text-sm">Obtendo sua localização...</p>
            </div>
          )}

          {locState === 'error' && (
            <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div>
                <p className="text-red-300 font-bold text-sm">Localização indisponível</p>
                <p className="text-red-400/70 text-xs mt-0.5">Ative o GPS e permita o acesso no navegador.</p>
              </div>
            </div>
          )}

          {locState === 'success' && (
            <>
              {/* Route name */}
              <div>
                <label className="text-gray-400 text-xs font-bold uppercase tracking-wider block mb-1.5">Nome da rota</label>
                <input
                  value={routeName}
                  onChange={(e) => setRouteName(e.target.value)}
                  className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500/40"
                />
              </div>

              {/* Radius */}
              <div>
                <label className="text-gray-400 text-xs font-bold uppercase tracking-wider block mb-1.5">Raio de busca</label>
                <div className="flex gap-2">
                  {RADIUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setRadius(opt.value)}
                      className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all ${
                        radius === opt.value
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                          : 'bg-gray-900 border-white/10 text-gray-500 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Axis filter */}
              <div>
                <label className="text-gray-400 text-xs font-bold uppercase tracking-wider block mb-1.5">Eixo temático</label>
                <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-1">
                  {axisKeys.map((key) => {
                    const axis = AXES[key];
                    return (
                      <button
                        key={key}
                        onClick={() => setSelectedAxis(key)}
                        className={`flex-shrink-0 text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${
                          selectedAxis === key
                            ? axis
                              ? `${axis.bgLight} ${axis.borderLight} ${axis.textColor}`
                              : 'bg-white/10 border-white/20 text-white'
                            : 'border-white/5 text-gray-500 hover:text-white'
                        }`}
                      >
                        {axis ? `${axis.icon} ${axis.name.replace('Eixo ', '')}` : 'Todos'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Stats */}
              <div className="flex gap-3">
                <div className="flex-1 card-glass rounded-xl p-3 border border-white/5 text-center">
                  <p className="text-amber-400 font-black text-xl">{nearbyPois.length}</p>
                  <p className="text-gray-500 text-xs">POIs encontrados</p>
                </div>
                <div className="flex-1 card-glass rounded-xl p-3 border border-white/5 text-center">
                  <p className="text-emerald-400 font-black text-xl">{totalTokens}</p>
                  <p className="text-gray-500 text-xs">Tokens disp.</p>
                </div>
                <div className="flex-1 card-glass rounded-xl p-3 border border-white/5 text-center">
                  <p className="text-violet-400 font-black text-xl">
                    {nearbyPois[0] ? formatDist(nearbyPois[0].distance) : '-'}
                  </p>
                  <p className="text-gray-500 text-xs">Mais próximo</p>
                </div>
              </div>

              {/* POI list preview */}
              {nearbyPois.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Pontos da rota</p>
                  {nearbyPois.slice(0, 6).map((poi, i) => {
                    const axis = AXES[poi.axis];
                    return (
                      <div key={poi.id} className="flex items-center gap-3 bg-gray-900/50 rounded-xl px-3 py-2.5 border border-white/5">
                        <span className="text-gray-600 text-xs font-black w-4 text-center">{i + 1}</span>
                        <span className="text-base">{axis?.icon || '📍'}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm font-semibold truncate">{poi.name}</p>
                          <p className="text-gray-500 text-xs">{formatDist(poi.distance)}</p>
                        </div>
                        <div className="flex items-center gap-0.5 text-amber-400">
                          <Zap className="w-3 h-3" />
                          <span className="text-xs font-bold">{poi.tokens}</span>
                        </div>
                      </div>
                    );
                  })}
                  {nearbyPois.length > 6 && (
                    <p className="text-gray-600 text-xs text-center">+{nearbyPois.length - 6} outros pontos</p>
                  )}
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-3xl mb-2">🗺️</p>
                  <p className="text-gray-500 text-sm">Nenhum POI encontrado neste raio.</p>
                  <p className="text-gray-600 text-xs mt-1">Tente aumentar o raio de busca.</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* CTA */}
        <div className="p-5 border-t border-white/5 flex-shrink-0">
          <button
            onClick={handleStart}
            disabled={locState !== 'success' || nearbyPois.length === 0}
            className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed glow-gold"
          >
            <Route className="w-4 h-4" />
            Iniciar rota com {nearbyPois.length} ponto{nearbyPois.length !== 1 ? 's' : ''}
          </button>
        </div>
      </div>
    </div>
  );
}