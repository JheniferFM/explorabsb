import React, { useState, useEffect } from 'react';
import { Zap, Trophy, MapPin, Camera, Mic, Video, FileText, Instagram, User } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { POIS, AXES, SDG_INFO } from '../components/shared/poisData';
import LevelBadge from '../components/gamification/LevelBadge';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [checkIns, setCheckIns] = useState([]);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    base44.entities.CheckIn.list('-created_date').then(setCheckIns).catch(() => {});
  }, []);

  const totalTokens = checkIns.reduce((s, c) => s + (c.tokens_earned || 0), 0);
  const visitedIds = new Set(checkIns.map((c) => c.poi_id));
  const sharedCount = checkIns.filter((c) => c.instagram_shared).length;

  const mediaCount = {
    photo: checkIns.filter((c) => c.media_types?.includes('photo')).length,
    video: checkIns.filter((c) => c.media_types?.includes('video')).length,
    audio: checkIns.filter((c) => c.media_types?.includes('audio')).length,
    text: checkIns.filter((c) => c.media_types?.includes('text')).length,
  };

  const axisVisited = Object.values(AXES).map((axis) => {
    const axisPois = POIS.filter((p) => p.axis === axis.id);
    const visited = axisPois.filter((p) => visitedIds.has(p.id)).length;
    return { ...axis, total: axisPois.length, visited, pct: axisPois.length ? Math.round((visited / axisPois.length) * 100) : 0 };
  });

  return (
    <div className="max-w-xl mx-auto px-4 py-5 space-y-5">
      {/* Avatar + Name */}
      <div className="card-glass rounded-3xl p-6 border border-white/10 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-500/10 to-violet-500/10" />
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-500 to-violet-600 flex items-center justify-center mx-auto mb-3 text-3xl font-black text-white">
            {user?.full_name?.[0] || '?'}
          </div>
          <h2 className="text-white font-black text-xl">{user?.full_name || 'Explorador'}</h2>
          <p className="text-gray-500 text-sm">{user?.email || ''}</p>
          <div className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 rounded-full px-4 py-1.5 mt-3">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-amber-400 font-black text-lg">{totalTokens}</span>
            <span className="text-amber-600 text-sm font-semibold">tokens BSB</span>
          </div>
        </div>
      </div>

      {/* Level Badge */}
      <LevelBadge tokens={totalTokens} showProgress={true} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Check-ins', value: checkIns.length, icon: MapPin, color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },
          { label: 'Locais únicos', value: visitedIds.size, icon: Trophy, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
          { label: 'Compartilhamentos', value: sharedCount, icon: Instagram, color: 'text-pink-400', bg: 'bg-pink-500/10 border-pink-500/20' },
          { label: 'Total de Pontos', value: POIS.length, icon: MapPin, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
        ].map((s) => (
          <div key={s.label} className={`card-glass rounded-2xl p-4 border ${s.bg}`}>
            <s.icon className={`w-5 h-5 ${s.color} mb-2`} />
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-gray-500 text-xs mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Media Stats */}
      <div className="card-glass rounded-2xl p-4 border border-white/5">
        <h3 className="text-white font-black text-sm mb-3">Mídias nos Check-ins</h3>
        <div className="grid grid-cols-4 gap-2 text-center">
          {[
            { icon: Camera, label: 'Fotos', count: mediaCount.photo, color: 'text-amber-400' },
            { icon: Video, label: 'Vídeos', count: mediaCount.video, color: 'text-violet-400' },
            { icon: Mic, label: 'Áudios', count: mediaCount.audio, color: 'text-emerald-400' },
            { icon: FileText, label: 'Textos', count: mediaCount.text, color: 'text-blue-400' },
          ].map((m) => (
            <div key={m.label}>
              <m.icon className={`w-6 h-6 ${m.color} mx-auto mb-1`} />
              <p className={`font-black text-lg ${m.color}`}>{m.count}</p>
              <p className="text-gray-600 text-xs">{m.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Axis Progress */}
      <div className="card-glass rounded-2xl p-4 border border-white/5">
        <h3 className="text-white font-black text-sm mb-4">Progresso por Eixo</h3>
        <div className="space-y-4">
          {axisVisited.map((axis) => (
            <div key={axis.id}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span>{axis.icon}</span>
                  <span className="text-gray-300 text-xs font-semibold">{axis.name}</span>
                </div>
                <span className="text-gray-500 text-xs">{axis.visited}/{axis.total}</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${axis.gradient} transition-all duration-700`}
                  style={{ width: `${axis.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Check-ins */}
      {checkIns.length > 0 && (
        <div>
          <h3 className="text-white font-black text-sm mb-3">Histórico de Check-ins</h3>
          <div className="space-y-2">
            {checkIns.map((c) => {
              const axis = AXES[c.poi_axis] || {};
              return (
                <div key={c.id} className="card-glass rounded-xl p-3 border border-white/5 flex items-center gap-3">
                  <div className="text-xl w-8 flex-shrink-0">{axis.icon || '📍'}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-semibold truncate">{c.poi_name}</p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      {c.media_types?.map((t) => (
                        <span key={t} className="text-gray-600 text-xs capitalize">{t}</span>
                      ))}
                      {c.instagram_shared && <span className="text-pink-500 text-xs">📸 IG</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-amber-500/10 rounded-full px-2 py-0.5 flex-shrink-0">
                    <Zap className="w-3 h-3 text-amber-400" />
                    <span className="text-amber-400 text-xs font-bold">+{c.tokens_earned}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {checkIns.length === 0 && (
        <div className="text-center py-8 text-gray-600">
          <User className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="font-semibold">Nenhum check-in ainda</p>
          <p className="text-sm">Explore Brasília para construir seu perfil!</p>
        </div>
      )}
    </div>
  );
}