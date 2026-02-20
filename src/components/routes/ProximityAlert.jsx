import React, { useEffect, useState } from 'react';
import { MapPin, Zap, X, Navigation } from 'lucide-react';
import { AXES } from '../shared/poisData';

export default function ProximityAlert({ alert, onDismiss, onCheckIn }) {
  const [visible, setVisible] = useState(false);
  const axis = AXES[alert?.poi?.axis] || {};

  useEffect(() => {
    if (alert) setTimeout(() => setVisible(true), 50);
    else setVisible(false);
  }, [alert?.poi?.id]);

  if (!alert) return null;

  return (
    <div className={`fixed top-16 left-4 right-4 z-[300] max-w-md mx-auto transition-all duration-500 ${visible ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'}`}>
      <div className="card-glass border border-emerald-500/40 rounded-2xl overflow-hidden shadow-2xl">
        <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-400" />
        <div className="p-4">
          <div className="flex items-start gap-3">
            {/* Pulsing pin */}
            <div className="relative flex-shrink-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xl">
                {axis.icon || '📍'}
              </div>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full animate-ping" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <Navigation className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400 text-xs font-bold">Você está a {alert.distance}m!</span>
              </div>
              <p className="text-white font-black text-sm leading-tight">{alert.poi.name}</p>
              <p className="text-gray-400 text-xs mt-0.5">Faça check-in agora e ganhe tokens BSB</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-400" />
                  <span className="text-amber-400 text-xs font-bold">+{alert.poi.tokens} BSB</span>
                </div>
                <button
                  onClick={() => onCheckIn(alert.poi)}
                  className="text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-white px-3 py-1 rounded-full transition-all"
                >
                  Check-in agora!
                </button>
              </div>
            </div>
            <button onClick={onDismiss} className="text-gray-500 hover:text-white flex-shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}