import React, { useState, useEffect } from 'react';
import { Star, Zap, CheckCircle2, Lock, Trophy, Flame } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { POIS, AXES, SDG_INFO } from '../components/shared/poisData';

const MISSIONS = [
  {
    id: 'first-checkin',
    title: 'Primeiros Passos',
    description: 'Faça seu primeiro check-in em qualquer ponto de Brasília.',
    icon: '🚀',
    reward: 100,
    condition: (visited) => visited.size >= 1,
  },
  {
    id: 'explorer5',
    title: 'Explorador',
    description: 'Visite 5 pontos diferentes da cidade.',
    icon: '🗺️',
    reward: 200,
    condition: (visited) => visited.size >= 5,
  },
  {
    id: 'all-monumental',
    title: 'Guardião do Monumental',
    description: 'Complete todos os pontos do Eixo Monumental.',
    icon: '🏛️',
    reward: 300,
    condition: (visited) => POIS.filter((p) => p.axis === 'monumental').every((p) => visited.has(p.id)),
  },
  {
    id: 'all-natural',
    title: 'Filho do Cerrado',
    description: 'Complete todos os pontos do Eixo Natural.',
    icon: '🌿',
    reward: 350,
    condition: (visited) => POIS.filter((p) => p.axis === 'natural').every((p) => visited.has(p.id)),
  },
  {
    id: 'sdg8',
    title: 'Campeão do ODS 8',
    description: 'Visite todos os locais relacionados ao ODS 8 (Trabalho Decente).',
    icon: '💼',
    reward: 400,
    condition: (visited) => POIS.filter((p) => p.sdg === 8).every((p) => visited.has(p.id)),
  },
  {
    id: 'sdg12',
    title: 'Guardião do ODS 12',
    description: 'Visite todos os locais relacionados ao ODS 12 (Consumo Responsável).',
    icon: '♻️',
    reward: 400,
    condition: (visited) => POIS.filter((p) => p.sdg === 12).every((p) => visited.has(p.id)),
  },
  {
    id: 'instagram-sharer',
    title: 'Influencer BSB',
    description: 'Compartilhe um check-in no Instagram.',
    icon: '📸',
    reward: 150,
    condition: (visited, checkIns) => checkIns.some((c) => c.instagram_shared),
  },
  {
    id: 'media-rich',
    title: 'Documentarista',
    description: 'Envie foto, vídeo, áudio e texto em check-ins diferentes.',
    icon: '🎬',
    reward: 250,
    condition: (visited, checkIns) => {
      const types = new Set(checkIns.flatMap((c) => c.media_types || []));
      return types.has('photo') && types.has('video') && types.has('audio') && types.has('text');
    },
  },
  {
    id: 'all-axes',
    title: 'Brasiliense de Coração',
    description: 'Explore ao menos 1 ponto de cada eixo temático.',
    icon: '🏆',
    reward: 500,
    condition: (visited) => {
      return Object.keys(AXES).every((axisId) =>
        POIS.filter((p) => p.axis === axisId).some((p) => visited.has(p.id))
      );
    },
  },
];

export default function Missions() {
  const [checkIns, setCheckIns] = useState([]);
  const [visitedIds, setVisitedIds] = useState(new Set());

  useEffect(() => {
    base44.entities.CheckIn.list().then((list) => {
      setCheckIns(list);
      setVisitedIds(new Set(list.map((c) => c.poi_id)));
    }).catch(() => {});
  }, []);

  const completedMissions = MISSIONS.filter((m) => m.condition(visitedIds, checkIns));
  const totalReward = completedMissions.reduce((s, m) => s + m.reward, 0);

  return (
    <div className="max-w-xl mx-auto px-4 py-5 space-y-5">
      <div>
        <h1 className="text-white font-black text-2xl">Missões</h1>
        <p className="text-gray-500 text-sm">Complete desafios e ganhe tokens BSB extras</p>
      </div>

      {/* Summary */}
      <div className="card-glass rounded-2xl p-4 border border-white/10 flex items-center gap-4">
        <div className="text-4xl float-anim">🏆</div>
        <div className="flex-1">
          <p className="text-gray-400 text-xs mb-1">Missões completas</p>
          <p className="text-white font-black text-2xl">{completedMissions.length}/{MISSIONS.length}</p>
          <div className="h-1.5 bg-gray-800 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-violet-500 rounded-full transition-all duration-700"
              style={{ width: `${(completedMissions.length / MISSIONS.length) * 100}%` }}
            />
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 justify-end">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-amber-400 font-black text-xl">{totalReward}</span>
          </div>
          <p className="text-amber-600 text-xs">tokens bônus</p>
        </div>
      </div>

      {/* ODS Context */}
      <div className="grid grid-cols-2 gap-3">
        {Object.values(SDG_INFO).map((sdg) => (
          <div key={sdg.number} className={`rounded-2xl p-3 border ${sdg.bgClass} ${sdg.borderClass}`}>
            <div className="text-2xl mb-1">{sdg.icon}</div>
            <p className={`text-xs font-black ${sdg.textClass}`}>ODS {sdg.number}</p>
            <p className="text-white/70 text-xs leading-snug mt-0.5">{sdg.name}</p>
          </div>
        ))}
      </div>

      {/* Mission List */}
      <div className="space-y-3">
        {MISSIONS.map((mission) => {
          const done = mission.condition(visitedIds, checkIns);
          return (
            <div
              key={mission.id}
              className={`card-glass rounded-2xl p-4 border transition-all ${
                done ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/5'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${
                  done ? 'bg-emerald-500/20' : 'bg-gray-800'
                }`}>
                  {done ? '✅' : mission.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`font-bold text-sm ${done ? 'text-emerald-300' : 'text-white'}`}>
                      {mission.title}
                    </h3>
                    {done && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
                  </div>
                  <p className="text-gray-500 text-xs mt-0.5 leading-snug">{mission.description}</p>
                  <div className="flex items-center gap-1.5 mt-2">
                    <Zap className="w-3 h-3 text-amber-400" />
                    <span className="text-amber-400 font-bold text-xs">+{mission.reward} BSB bônus</span>
                    {done && <span className="text-emerald-500 text-xs font-semibold ml-1">• Completa!</span>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}