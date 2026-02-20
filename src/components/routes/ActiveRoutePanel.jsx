import React from 'react';
import { X, Zap, CheckCircle2, ChevronRight, Navigation, Route, Clock } from 'lucide-react';
import { AXES } from '../shared/poisData';
import { haversine, calcETA } from './useRouteGeo';

export default function ActiveRoutePanel({ route, visitedIds, currentPoiIdx, onPoiClick, onExit, userPos, travelMode }) {
  const totalTokens = route.pois.reduce((s, p) => s + (p.tokens || 0), 0);
  const earnedTokens = route.pois
    .filter((p) => visitedIds.has(p.id))
    .reduce((s, p) => s + (p.tokens || 0), 0);
  const completedCount = route.pois.filter((p) => visitedIds.has(p.id)).length;
  const pct = route.pois.length ? Math.round((completedCount / route.pois.length) * 100) : 0;
  const currentPoi = route.pois[currentPoiIdx];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`bg-gradient-to-r ${route.gradient} px-4 py-3 flex-shrink-0`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Route className="w-4 h-4 text-white/80" />
            <span className="text-white font-black text-sm truncate max-w-[200px]">{route.name}</span>
          </div>
          <button
            onClick={onExit}
            className="flex items-center gap-1 bg-black/30 hover:bg-black/50 text-white text-xs font-bold px-3 py-1.5 rounded-full transition-all"
          >
            <X className="w-3 h-3" /> Sair da Rota
          </button>
        </div>
        {/* Progress bar */}
        <div className="mt-2">
          <div className="flex justify-between text-xs text-white/70 mb-1">
            <span>{completedCount}/{route.pois.length} pontos</span>
            <div className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-yellow-200" />
              <span className="text-yellow-200 font-bold">{earnedTokens}/{totalTokens} BSB</span>
            </div>
          </div>
          <div className="h-1.5 bg-black/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white/80 rounded-full transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Next stop banner */}
      {currentPoi && (() => {
        const dist = userPos ? haversine(userPos.lat, userPos.lng, currentPoi.lat, currentPoi.lng) : null;
        const eta = dist !== null ? calcETA(dist, travelMode || 'walking') : null;
        const distLabel = dist !== null ? (dist < 1000 ? `${Math.round(dist)}m` : `${(dist / 1000).toFixed(1)}km`) : null;
        return (
          <div
            className="mx-3 mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-center gap-3 cursor-pointer hover:bg-amber-500/20 transition-all flex-shrink-0"
            onClick={() => onPoiClick(currentPoi, currentPoiIdx)}
          >
            <Navigation className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-amber-400 text-xs font-bold uppercase tracking-wide">Próximo destino</p>
              <p className="text-white font-black text-sm truncate">{currentPoi.name}</p>
              {eta && (
                <div className="flex items-center gap-2 mt-0.5">
                  <Clock className="w-3 h-3 text-blue-400" />
                  <span className="text-blue-400 text-xs font-semibold">{eta}</span>
                  {distLabel && <span className="text-gray-600 text-xs">· {distLabel}</span>}
                </div>
              )}
            </div>
            <ChevronRight className="w-4 h-4 text-amber-500 flex-shrink-0" />
          </div>
        );
      })()}

      {/* POI list */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1.5">
        {route.pois.map((poi, idx) => {
          const axis = AXES[poi.axis] || {};
          const isVisited = visitedIds.has(poi.id);
          const isCurrent = idx === currentPoiIdx;
          return (
            <button
              key={poi.id}
              onClick={() => onPoiClick(poi, idx)}
              className={`w-full flex items-center gap-3 text-left rounded-xl px-3 py-2.5 transition-all border ${
                isCurrent
                  ? `${route.bgColor} ${route.borderColor}`
                  : isVisited
                  ? 'bg-emerald-500/5 border-emerald-500/10'
                  : 'bg-white/3 border-white/5 hover:bg-white/8'
              }`}
            >
              {/* Number / check */}
              <div className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs flex-shrink-0 border ${
                isVisited
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                  : isCurrent
                  ? `${route.bgColor} ${route.borderColor} ${route.textColor}`
                  : 'bg-gray-800 border-gray-700 text-gray-500'
              }`}>
                {isVisited ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
              </div>

              <span className="text-base flex-shrink-0">{axis.icon || '📍'}</span>

              <div className="flex-1 min-w-0">
                <p className={`text-xs font-bold truncate ${
                  isVisited ? 'text-gray-400 line-through' : isCurrent ? 'text-white' : 'text-gray-300'
                }`}>{poi.name}</p>
                <p className="text-gray-600 text-xs truncate">{axis.name}</p>
              </div>

              <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
                {!isVisited && userPos && (() => {
                  const d = haversine(userPos.lat, userPos.lng, poi.lat, poi.lng);
                  const e = calcETA(d, travelMode || 'walking');
                  return <span className="text-blue-400 text-xs font-semibold">{e}</span>;
                })()}
                <div className="flex items-center gap-1">
                  <Zap className={`w-3 h-3 ${isVisited ? 'text-emerald-400' : 'text-amber-500'}`} />
                  <span className={`text-xs font-bold ${isVisited ? 'text-emerald-400' : 'text-amber-500'}`}>
                    {poi.tokens}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}