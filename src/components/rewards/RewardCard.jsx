import React from 'react';
import { Zap, CheckCircle2, Lock, Tag, Star } from 'lucide-react';

const CATEGORY_LABELS = {
  badge: 'Badge',
  border: 'Borda de Perfil',
  discount: 'Desconto',
  event: 'Evento',
  product: 'Produto',
};

export default function RewardCard({ reward, userTokens, isClaimed, onRedeem }) {
  const canAfford = userTokens >= reward.cost;
  const isLocked = !canAfford && !isClaimed;

  return (
    <div className={`card-glass rounded-2xl border overflow-hidden transition-all ${
      isClaimed
        ? 'border-emerald-500/30 bg-emerald-500/5'
        : isLocked
        ? 'border-white/5 opacity-75'
        : 'border-white/10 hover:border-white/20'
    }`}>
      {/* Top gradient bar */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${reward.gradient}`} />

      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 bg-gradient-to-br ${reward.gradient} shadow-lg`}>
            {isClaimed ? '✅' : reward.icon}
          </div>

          <div className="flex-1 min-w-0">
            {/* Badges row */}
            <div className="flex items-center gap-1.5 flex-wrap mb-1">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                reward.type === 'virtual'
                  ? 'bg-violet-500/10 border-violet-500/30 text-violet-400'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              }`}>
                {reward.type === 'virtual' ? '✦ Virtual' : '🏪 Real'}
              </span>
              <span className="text-xs text-gray-600">{CATEGORY_LABELS[reward.category]}</span>
              {reward.sdg && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400">
                  ODS {reward.sdg}
                </span>
              )}
            </div>

            <h3 className="text-white font-bold text-sm leading-snug">{reward.title}</h3>
            <p className="text-gray-500 text-xs mt-1 leading-snug">{reward.description}</p>

            {reward.partner_name && (
              <p className="text-xs text-gray-600 mt-1 flex items-center gap-1">
                <Tag className="w-3 h-3" /> {reward.partner_name}
              </p>
            )}

            {reward.stock !== undefined && reward.stock !== -1 && (
              <p className="text-xs text-orange-400 mt-1 font-semibold">
                {reward.stock} disponíveis
              </p>
            )}
          </div>
        </div>

        {/* Cost + Action */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-amber-400 font-black text-base">{reward.cost}</span>
            <span className="text-amber-600 text-xs font-medium">BSB</span>
          </div>

          {isClaimed ? (
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4" />
              Resgatado
            </div>
          ) : isLocked ? (
            <div className="flex items-center gap-1.5 text-gray-600 text-xs font-semibold">
              <Lock className="w-3.5 h-3.5" />
              Faltam {reward.cost - userTokens} BSB
            </div>
          ) : (
            <button
              onClick={() => onRedeem(reward)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-sm transition-all bg-gradient-to-r ${reward.gradient} text-white hover:brightness-110 shadow-lg`}
            >
              <Star className="w-3.5 h-3.5" />
              Resgatar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}