import React from 'react';
import { Zap, CheckCircle2, Clock } from 'lucide-react';

export default function ChallengeCard({ challenge, current, timeLeft }) {
  const pct = Math.min(100, Math.round((current / challenge.target) * 100));
  const done = current >= challenge.target;

  return (
    <div className={`card-glass rounded-2xl p-4 border transition-all ${
      done ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/8 hover:border-white/15'
    }`}>
      <div className="flex items-start gap-3">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${
          done ? 'bg-emerald-500/20' : 'bg-gray-800'
        }`}>
          {done ? '✅' : challenge.icon}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-bold text-sm ${done ? 'text-emerald-300' : 'text-white'}`}>
              {challenge.title}
            </h3>
            {done && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />}
          </div>
          <p className="text-gray-500 text-xs mt-0.5 leading-snug">{challenge.description}</p>

          {/* Progress bar */}
          {!done && (
            <div className="mt-2.5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-gray-500 text-xs">{current}/{challenge.target}</span>
                <span className="text-gray-500 text-xs">{pct}%</span>
              </div>
              <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-violet-500 transition-all duration-700"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" />
              <span className="text-amber-400 font-bold text-xs">+{challenge.reward} BSB bônus</span>
            </div>
            {!done && timeLeft && (
              <div className="flex items-center gap-1 text-gray-600">
                <Clock className="w-3 h-3" />
                <span className="text-xs">{timeLeft}</span>
              </div>
            )}
            {done && <span className="text-emerald-500 text-xs font-semibold">Completo! 🎉</span>}
          </div>
        </div>
      </div>
    </div>
  );
}