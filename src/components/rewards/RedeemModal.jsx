import React, { useState } from 'react';
import { X, Zap, CheckCircle2, Loader2, Copy } from 'lucide-react';
import { base44 } from '@/api/base44Client';

function generateCoupon(rewardId) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const random = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `BSB-${rewardId.slice(0, 4).toUpperCase()}-${random}`;
}

export default function RedeemModal({ reward, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [copied, setCopied] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    const code = reward.type === 'real' ? generateCoupon(reward.id) : null;
    await base44.entities.ClaimedReward.create({
      reward_id: reward.id,
      reward_title: reward.title,
      reward_type: reward.type,
      reward_category: reward.category,
      reward_icon: reward.icon,
      tokens_spent: reward.cost,
      partner_name: reward.partner_name || null,
      coupon_code: code,
      is_used: false,
    });
    if (code) setCoupon(code);
    setLoading(false);
    setDone(true);
    onSuccess();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(coupon);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm card-glass rounded-3xl border border-white/10 overflow-hidden">
        <div className={`h-2 bg-gradient-to-r ${reward.gradient}`} />
        <div className="p-6">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-colors">
            <X className="w-4 h-4 text-gray-400" />
          </button>

          {!done ? (
            <>
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 bg-gradient-to-br ${reward.gradient}`}>
                {reward.icon}
              </div>
              <h2 className="text-white font-black text-xl text-center mb-1">{reward.title}</h2>
              <p className="text-gray-400 text-sm text-center mb-5">{reward.description}</p>

              <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 mb-5 flex items-center justify-center gap-2">
                <Zap className="w-5 h-5 text-amber-400" />
                <span className="text-amber-400 font-black text-2xl">{reward.cost}</span>
                <span className="text-amber-600 font-semibold">BSB serão deduzidos</span>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleConfirm}
                  disabled={loading}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-white bg-gradient-to-r ${reward.gradient} hover:brightness-110 transition-all disabled:opacity-60`}
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  {loading ? 'Processando...' : 'Confirmar Resgate'}
                </button>
                <button onClick={onClose} className="w-full py-3 text-gray-500 font-semibold text-sm hover:text-gray-300 transition-colors">
                  Cancelar
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-6xl text-center mb-3 float-anim">🎉</div>
              <h2 className="text-white font-black text-xl text-center mb-1">Recompensa Resgatada!</h2>
              <p className="text-gray-400 text-sm text-center mb-5">
                {reward.type === 'virtual'
                  ? 'Sua recompensa virtual foi adicionada ao seu perfil!'
                  : 'Use o código abaixo junto ao parceiro para ativar.'}
              </p>

              {coupon && (
                <div className="bg-gray-900 border border-white/10 rounded-2xl p-4 mb-5">
                  <p className="text-gray-500 text-xs text-center mb-2">Seu código</p>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-white font-black text-xl tracking-widest">{coupon}</span>
                    <button onClick={handleCopy} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                      <Copy className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                  {copied && <p className="text-emerald-400 text-xs text-center mt-1">Copiado!</p>}
                  {reward.partner_name && (
                    <p className="text-gray-600 text-xs text-center mt-2">Apresente em: {reward.partner_name}</p>
                  )}
                </div>
              )}

              <button onClick={onClose} className="w-full py-3.5 bg-white/5 hover:bg-white/10 rounded-2xl font-bold text-white text-sm transition-all">
                Fechar
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}