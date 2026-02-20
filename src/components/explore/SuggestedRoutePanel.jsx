import React from 'react';
import { Route, X, Zap, ChevronRight } from 'lucide-react';
import { AXES } from '../shared/poisData';

export default function SuggestedRoutePanel({ route, axisId, onClose, onPoiClick }) {
  if (!route || route.length === 0) return null;
  const axis = AXES[axisId] || {};
  const totalTokens = route.reduce((s, p) => s + (p.tokens || 0), 0);

  return (
    <div className="card-glass rounded-2xl border border-amber-500/30 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-amber-500/10 border-b border-amber-500/20">
        <div className="flex items-center gap-2">
          <Route className="w-4 h-4 text-amber-400" />
          <span className="text-white font-bold text-sm">Rota Sugerida</span>
          {axis.icon && <span className="text-base">{axis.icon}</span>}
          <span className="text-amber-500 text-xs font-semibold">{axis.name || 'Todos os Eixos'}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-amber-400" />
            <span className="text-amber-400 font-bold text-xs">{totalTokens}</span>
          </div>
          <button onClick={onClose}>
            <X className="w-4 h-4 text-gray-500 hover:text-white" />
          </button>
        </div>
      </div>
      <div className="p-3 space-y-1.5">
        {route.map((poi, idx) => {
          const a = AXES[poi.axis] || {};
          return (
            <button
              key={poi.id}
              onClick={() => onPoiClick(poi)}
              className="w-full flex items-center gap-3 text-left hover:bg-white/5 rounded-xl px-2 py-2 transition-all"
            >
              <div className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-black text-xs flex-shrink-0">
                {idx + 1}
              </div>
              <span className="text-base flex-shrink-0">{a.icon || '📍'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-semibold truncate">{poi.name}</p>
                <p className="text-gray-500 text-xs">{a.name}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <Zap className="w-3 h-3 text-amber-500" />
                <span className="text-amber-500 text-xs font-bold">{poi.tokens}</span>
              </div>
              {idx < route.length - 1 && (
                <ChevronRight className="w-3 h-3 text-gray-700 flex-shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}