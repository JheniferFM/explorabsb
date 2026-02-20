import React from 'react';
import { getUserLevel, getLevelProgress, getNextLevel } from './levelsData';
import { Zap } from 'lucide-react';

export default function LevelBadge({ tokens, showProgress = false, compact = false }) {
  const level = getUserLevel(tokens);
  const progress = getLevelProgress(tokens);
  const next = getNextLevel(tokens);

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-1.5 ${level.bg} ${level.border} border rounded-full px-3 py-1`}>
        <span className="text-sm">{level.icon}</span>
        <span className={`text-xs font-black ${level.color}`}>Nv.{level.level}</span>
        <span className={`text-xs font-bold ${level.color}`}>{level.title}</span>
      </div>
    );
  }

  return (
    <div className={`card-glass rounded-2xl p-4 border ${level.border}`}>
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-12 h-12 rounded-2xl ${level.bg} border ${level.border} flex items-center justify-center text-2xl`}>
          {level.icon}
        </div>
        <div>
          <p className="text-gray-400 text-xs font-medium">Nível {level.level}</p>
          <p className={`font-black text-lg ${level.color}`}>{level.title}</p>
        </div>
        <div className="ml-auto text-right">
          <div className="flex items-center gap-1 justify-end">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-amber-400 font-black text-sm">{tokens}</span>
          </div>
          <p className="text-gray-600 text-xs">tokens</p>
        </div>
      </div>

      {showProgress && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-gray-500 text-xs">{progress}% para o próximo nível</span>
            {next && (
              <span className="text-xs text-gray-500">
                {next.icon} {next.title}
              </span>
            )}
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${level.gradient} transition-all duration-700`}
              style={{ width: `${progress}%` }}
            />
          </div>
          {next && (
            <p className="text-gray-600 text-xs mt-1">
              {next.minTokens - tokens > 0 ? `${next.minTokens - tokens} tokens para ${next.title}` : 'Nível máximo!'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}