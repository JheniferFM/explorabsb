import React, { useState, useEffect } from 'react';
import { Zap, Calendar, Clock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import {
  WEEKLY_CHALLENGES, MONTHLY_CHALLENGES,
  getWeekEnd, getMonthEnd, formatTimeLeft
} from '../components/gamification/challengesData';
import ChallengeCard from '../components/gamification/ChallengeCard';

const TABS = [
  { id: 'weekly', label: '📅 Semanal' },
  { id: 'monthly', label: '🗓️ Mensal' },
];

export default function Challenges() {
  const [checkIns, setCheckIns] = useState([]);
  const [tab, setTab] = useState('weekly');

  useEffect(() => {
    base44.entities.CheckIn.list().then(setCheckIns).catch(() => {});
  }, []);

  const challenges = tab === 'weekly' ? WEEKLY_CHALLENGES : MONTHLY_CHALLENGES;
  const endDate = tab === 'weekly' ? getWeekEnd() : getMonthEnd();
  const timeLeft = formatTimeLeft(endDate);

  const totalBonusAvailable = challenges.reduce((s, c) => s + c.reward, 0);
  const completedCount = challenges.filter(c => c.evaluate(checkIns) >= c.target).length;

  return (
    <div className="max-w-xl mx-auto px-4 py-5 space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-white font-black text-2xl">Desafios</h1>
        <p className="text-gray-500 text-sm">Missões com prazo e premiações extras em tokens BSB</p>
      </div>

      {/* Summary card */}
      <div className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-violet-600/25 via-blue-600/10 to-gray-900 border border-violet-500/25">
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-violet-500/10 blur-2xl" />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-violet-400 text-xs font-semibold mb-1">Completados</p>
            <p className="text-white font-black text-4xl">{completedCount}<span className="text-gray-500 text-2xl">/{challenges.length}</span></p>
          </div>
          <div className="text-right">
            <p className="text-gray-500 text-xs mb-1">Bônus disponível</p>
            <div className="flex items-center gap-1 justify-end">
              <Zap className="w-4 h-4 text-amber-400" />
              <span className="text-amber-400 font-black text-xl">{totalBonusAvailable}</span>
            </div>
            <div className="flex items-center gap-1 justify-end mt-1">
              <Clock className="w-3 h-3 text-gray-500" />
              <span className="text-gray-400 text-xs">{timeLeft}</span>
            </div>
          </div>
        </div>
        {/* Progress */}
        <div className="mt-3 h-2 bg-black/30 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-blue-500 rounded-full transition-all duration-700"
            style={{ width: `${challenges.length ? (completedCount / challenges.length) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-2.5 rounded-2xl text-sm font-bold border transition-all ${
              tab === t.id ? 'bg-white text-black border-transparent' : 'text-gray-500 border-white/10 hover:border-white/20'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Period info */}
      <div className="flex items-center gap-2 px-4 py-2 bg-blue-500/8 border border-blue-500/20 rounded-2xl">
        <Calendar className="w-4 h-4 text-blue-400 flex-shrink-0" />
        <p className="text-blue-300 text-xs">
          {tab === 'weekly' ? 'Renova toda segunda-feira' : 'Renova no início de cada mês'} · <span className="font-bold">{timeLeft}</span>
        </p>
      </div>

      {/* Challenges */}
      <div className="space-y-3">
        {challenges.map(c => (
          <ChallengeCard
            key={c.id}
            challenge={c}
            current={c.evaluate(checkIns)}
            timeLeft={timeLeft}
          />
        ))}
      </div>
    </div>
  );
}