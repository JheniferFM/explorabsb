import React from 'react';
import { Clock, Route, Zap, ChevronRight, CheckCircle2 } from 'lucide-react';

const DIFFICULTY_LABEL = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };

export default function RouteCard({ route, completedCount, onStart }) {
  const totalTokens = route.pois.reduce((s, p) => s + (p.tokens || 0), 0);
  const pct = route.pois.length ? Math.round((completedCount / route.pois.length) * 100) : 0;
  const isComplete = completedCount === route.pois.length;

  return (
    <div className={`card-glass rounded-2xl border ${route.borderColor} overflow-hidden`}>
      {/* Gradient header */}
      <div className={`bg-gradient-to-r ${route.gradient} p-4 relative`}>
        <div className="absolute top-3 right-3 text-3xl opacity-30">{route.emoji}</div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">{route.emoji}</span>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-black/20 text-white`}>
            {DIFFICULTY_LABEL[route.difficulty]}
          </span>
          {isComplete && (
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/40 text-emerald-200 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Completa
            </span>
          )}
        </div>
        <h3 className="text-white font-black text-lg leading-tight">{route.name}</h3>
        <p className="text-white/70 text-xs mt-1 leading-relaxed">{route.description}</p>
      </div>

      {/* Stats */}
      <div className="px-4 py-3 flex items-center gap-4 border-b border-white/5">
        <div className="flex items-center gap-1.5 text-gray-400">
          <Route className="w-3.5 h-3.5" />
          <span className="text-xs font-semibold">{route.pois.length} pontos</span>
        </div>
        <div className="flex items-center gap-1.5 text-gray-400">
          <Clock className="w-3.5 h-3.5" />
          <span className="text-xs font-semibold">{route.duration}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-amber-400 text-xs font-black">{totalTokens} BSB</span>
        </div>
      </div>

      {/* Progress */}
      {completedCount > 0 && (
        <div className="px-4 pt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-500">{completedCount}/{route.pois.length} visitados</span>
            <span className={`font-bold ${route.textColor}`}>{pct}%</span>
          </div>
          <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${route.gradient} transition-all duration-700`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      {/* POI preview */}
      <div className="px-4 py-3 flex gap-1 overflow-x-auto scrollbar-hide">
        {route.pois.slice(0, 5).map((poi, i) => (
          <div key={poi.id} className="flex-shrink-0 flex items-center gap-1">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black border ${route.borderColor} ${route.bgColor} ${route.textColor}`}>
              {i + 1}
            </div>
            {i < route.pois.length - 1 && <div className="w-3 h-px bg-gray-700" />}
          </div>
        ))}
        {route.pois.length > 5 && (
          <span className="text-gray-600 text-xs self-center ml-1">+{route.pois.length - 5}</span>
        )}
      </div>

      {/* CTA */}
      <div className="px-4 pb-4">
        <button
          onClick={() => onStart(route)}
          className={`w-full py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all hover:brightness-110
            ${isComplete
              ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400'
              : `bg-gradient-to-r ${route.gradient} text-white`
            }`}
        >
          {isComplete ? <><CheckCircle2 className="w-4 h-4" /> Refazer Rota</> : <>{route.emoji} {completedCount > 0 ? 'Continuar Rota' : 'Iniciar Rota'} <ChevronRight className="w-4 h-4" /></>}
        </button>
      </div>
    </div>
  );
}