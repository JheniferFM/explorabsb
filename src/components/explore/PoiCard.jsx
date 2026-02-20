import React from 'react';
import { Star, Zap, CheckCircle2, ChevronRight, Scan, Instagram } from 'lucide-react';
import { AXES, SDG_INFO } from '../shared/poisData';
import { AR_ENABLED_POIS } from '../ar/arContent';

const DIFFICULTY_LABEL = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };
const DIFFICULTY_COLOR = {
  easy: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  hard: 'text-red-400 bg-red-500/10 border-red-500/20',
};

export default function PoiCard({ poi, isVisited, isShared, onClick }) {
  const axis = AXES[poi.axis] || {};

  return (
    <button
      onClick={() => onClick(poi)}
      className="w-full text-left card-glass rounded-2xl p-4 border border-white/5 hover:border-white/15 transition-all group"
    >
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${axis.bgLight || 'bg-gray-800'} ${axis.borderLight || 'border-gray-700'} border`}>
          {isVisited ? '✅' : axis.icon || '📍'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-white font-bold text-sm leading-snug">{poi.name}</h3>
            <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 mt-0.5 flex-shrink-0 transition-colors" />
          </div>
          <p className={`text-xs font-medium mt-0.5 ${axis.textColor || 'text-gray-500'}`}>{axis.name}</p>
          <p className="text-gray-500 text-xs mt-1.5 line-clamp-2">{poi.description}</p>
          <div className="flex items-center gap-2 mt-2.5 flex-wrap">
            <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 rounded-full px-2 py-0.5">
              <Zap className="w-2.5 h-2.5 text-amber-400" />
              <span className="text-amber-400 text-xs font-bold">{poi.tokens} BSB</span>
            </div>
            {poi.difficulty && (
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${DIFFICULTY_COLOR[poi.difficulty]}`}>
                {DIFFICULTY_LABEL[poi.difficulty]}
              </span>
            )}
            {poi.sdg && (
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${SDG_INFO[poi.sdg]?.bgClass} ${SDG_INFO[poi.sdg]?.borderClass} ${SDG_INFO[poi.sdg]?.textClass}`}>
                ODS {poi.sdg}
              </span>
            )}
            {AR_ENABLED_POIS.has(poi.id) && (
              <div className="flex items-center gap-1 bg-violet-500/10 border border-violet-500/30 rounded-full px-2 py-0.5">
                <Scan className="w-2.5 h-2.5 text-violet-400" />
                <span className="text-violet-400 text-xs font-bold">AR</span>
              </div>
            )}
            {isVisited && (
              <div className="flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span className="text-xs font-semibold">Visitado</span>
              </div>
            )}
            {isShared && (
              <div className="flex items-center gap-1 text-pink-400">
                <Instagram className="w-3 h-3" />
                <span className="text-xs font-semibold">Compartilhado</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}