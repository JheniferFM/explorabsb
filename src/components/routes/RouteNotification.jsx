import React, { useEffect, useState } from 'react';
import { Zap, ChevronRight, X, MapPin, Navigation } from 'lucide-react';
import { AXES } from '../shared/poisData';

export default function RouteNotification({ poi, poiIdx, total, onDismiss, onViewDetails, visible }) {
  const [show, setShow] = useState(false);
  const axis = AXES[poi?.axis] || {};

  useEffect(() => {
    if (visible) {
      setTimeout(() => setShow(true), 50);
    } else {
      setShow(false);
    }
  }, [visible, poi?.id]);

  if (!poi || !visible) return null;

  return (
    <div
      className={`fixed bottom-20 left-4 right-4 z-[200] max-w-md mx-auto transition-all duration-500 ${
        show ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      }`}
    >
      <div className="card-glass border border-amber-500/30 rounded-2xl overflow-hidden shadow-2xl">
        {/* Top accent */}
        <div className="h-1 bg-gradient-to-r from-amber-500 to-amber-300" />

        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-xl flex-shrink-0">
              {axis.icon || '📍'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <Navigation className="w-3 h-3 text-amber-400" />
                <span className="text-amber-400 text-xs font-bold uppercase tracking-wide">
                  Ponto {poiIdx + 1} de {total}
                </span>
              </div>
              <p className="text-white font-black text-sm leading-tight">{poi.name}</p>
              <p className="text-gray-400 text-xs mt-0.5 line-clamp-2">{poi.mission}</p>
              <div className="flex items-center gap-3 mt-2">
                <div className="flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-400" />
                  <span className="text-amber-400 text-xs font-bold">+{poi.tokens} BSB</span>
                </div>
                <button
                  onClick={onViewDetails}
                  className="flex items-center gap-1 text-white text-xs font-bold bg-amber-500 hover:bg-amber-400 px-3 py-1 rounded-full transition-all"
                >
                  Ver detalhes <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
            <button onClick={onDismiss} className="text-gray-500 hover:text-white transition-colors flex-shrink-0 mt-0.5">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}