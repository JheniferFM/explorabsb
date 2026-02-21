import React, { useState, useEffect } from 'react';
import { Zap, Gift, Star, Trophy, QrCode } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { getLocalCheckIns } from '@/lib/localProfile';
import { REWARDS_CATALOG } from '../components/rewards/rewardsData';
import RewardCard from '../components/rewards/RewardCard';
import RedeemModal from '../components/rewards/RedeemModal';
import CouponQRModal from '../components/rewards/CouponQRModal';

const FILTER_TABS = [
  { id: 'all', label: 'Todos' },
  { id: 'virtual', label: '✦ Virtuais' },
  { id: 'real', label: '🏪 Reais' },
  { id: 'claimed', label: '✅ Resgatados' },
];

export default function Rewards() {
  const [checkIns, setCheckIns] = useState([]);
  const [claimedRewards, setClaimedRewards] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedReward, setSelectedReward] = useState(null);
  const [qrClaimed, setQrClaimed] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    Promise.all([
      base44.entities.CheckIn.list(),
      base44.entities.ClaimedReward.list(),
    ]).then(([ci, cr]) => {
      setCheckIns(ci);
      setClaimedRewards(cr);
    }).catch(() => {
      setCheckIns(getLocalCheckIns());
      setClaimedRewards([]);
    });
  }, [refreshCount]);

  const totalTokens = checkIns.reduce((s, c) => s + (c.tokens_earned || 0), 0);
  const totalSpent = claimedRewards.reduce((s, r) => s + (r.tokens_spent || 0), 0);
  const availableTokens = totalTokens - totalSpent;

  const claimedIds = new Set(claimedRewards.map((r) => r.reward_id));

  const filteredRewards = REWARDS_CATALOG.filter((r) => {
    if (filter === 'claimed') return claimedIds.has(r.id);
    if (filter === 'virtual') return r.type === 'virtual';
    if (filter === 'real') return r.type === 'real';
    return true;
  });

  const handleRedeemSuccess = () => {
    setSelectedReward(null);
    setRefreshCount((n) => n + 1);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-5 space-y-5">
      <div>
        <h1 className="text-white font-black text-2xl">Recompensas</h1>
        <p className="text-gray-500 text-sm">Troque seus tokens BSB por recompensas exclusivas</p>
      </div>

      {/* Token Balance Card */}
      <div className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-amber-600/30 via-yellow-600/10 to-gray-900 border border-amber-500/20">
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-amber-500/10 blur-2xl" />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-amber-600 text-xs font-semibold mb-1">Saldo disponível</p>
            <div className="flex items-center gap-2">
              <Zap className="w-6 h-6 text-amber-400" />
              <span className="text-amber-400 font-black text-4xl shimmer">{availableTokens}</span>
              <span className="text-amber-600 font-bold text-lg">BSB</span>
            </div>
          </div>
          <div className="text-right space-y-1">
            <p className="text-xs text-gray-600">
              <span className="text-white font-semibold">{totalTokens}</span> ganhos
            </p>
            <p className="text-xs text-gray-600">
              <span className="text-rose-400 font-semibold">{totalSpent}</span> gastos
            </p>
            <p className="text-xs text-gray-600">
              <span className="text-emerald-400 font-semibold">{claimedRewards.length}</span> resgatados
            </p>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Virtuais', value: claimedRewards.filter((r) => r.reward_type === 'virtual').length, icon: Star, color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },
          { label: 'Reais', value: claimedRewards.filter((r) => r.reward_type === 'real').length, icon: Gift, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
          { label: 'Total', value: claimedRewards.length, icon: Trophy, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
        ].map((s) => (
          <div key={s.label} className={`card-glass rounded-2xl p-3 border ${s.bg} text-center`}>
            <s.icon className={`w-4 h-4 ${s.color} mx-auto mb-1`} />
            <p className={`text-xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-gray-500 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold border transition-all ${
              filter === tab.id
                ? 'bg-white text-black border-transparent'
                : 'text-gray-500 border-white/10 hover:border-white/20'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Rewards List */}
      <div className="space-y-3">
        {filteredRewards.length === 0 && (
          <div className="text-center py-12 text-gray-600">
            <Gift className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-semibold">Nenhuma recompensa aqui</p>
            <p className="text-sm mt-1">Explore mais pontos para ganhar tokens!</p>
          </div>
        )}
        {filteredRewards.map((reward) => (
          <RewardCard
            key={reward.id}
            reward={reward}
            userTokens={availableTokens}
            isClaimed={claimedIds.has(reward.id)}
            onRedeem={setSelectedReward}
          />
        ))}
      </div>

      {/* Claimed Coupons Section */}
      {filter === 'claimed' && claimedRewards.filter(r => r.reward_type === 'real' && r.coupon_code).length > 0 && (
        <div>
          <h2 className="text-white font-black text-base mb-3 flex items-center gap-2">
            <QrCode className="w-4 h-4 text-amber-400" /> Seus Cupons
          </h2>
          <div className="space-y-2">
            {claimedRewards.filter(r => r.reward_type === 'real' && r.coupon_code).map(r => (
              <button
                key={r.id}
                onClick={() => setQrClaimed(r)}
                className="w-full card-glass rounded-2xl border border-amber-500/20 p-4 flex items-center gap-3 hover:border-amber-500/40 transition-all text-left"
              >
                <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                  {r.reward_icon || '🎁'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-bold text-sm truncate">{r.reward_title}</p>
                  {r.partner_name && <p className="text-gray-500 text-xs">{r.partner_name}</p>}
                  <p className="text-amber-500 font-black text-xs tracking-widest mt-0.5">{r.coupon_code}</p>
                </div>
                <div className="flex-shrink-0">
                  <QrCode className="w-6 h-6 text-amber-400" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Redeem Modal */}
      {selectedReward && (
        <RedeemModal
          reward={selectedReward}
          onClose={() => setSelectedReward(null)}
          onSuccess={handleRedeemSuccess}
        />
      )}
      {qrClaimed && <CouponQRModal claimed={qrClaimed} onClose={() => setQrClaimed(null)} />}
    </div>
  );
}