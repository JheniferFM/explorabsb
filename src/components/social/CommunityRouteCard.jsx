import React, { useState } from 'react';
import { Heart, Zap, MapPin, Share2, Play, User } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { POIS } from '../shared/poisData';

const DIFFICULTY_LABEL = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };
const DIFFICULTY_COLOR = { easy: 'text-emerald-400', medium: 'text-amber-400', hard: 'text-red-400' };

export default function CommunityRouteCard({ route, currentUser, completedCount, onStart, onShare }) {
  const [likes, setLikes] = useState(route.likes || 0);
  const [likedBy, setLikedBy] = useState(route.liked_by || []);
  const [liking, setLiking] = useState(false);

  const userEmail = currentUser?.email || '';
  const hasLiked = likedBy.includes(userEmail);
  const poiCount = route.poi_ids?.length || 0;
  const progress = poiCount > 0 ? Math.round((completedCount / poiCount) * 100) : 0;

  const handleLike = async (e) => {
    e.stopPropagation();
    if (liking || !userEmail) return;
    setLiking(true);
    const newLikedBy = hasLiked
      ? likedBy.filter((e) => e !== userEmail)
      : [...likedBy, userEmail];
    const newLikes = hasLiked ? likes - 1 : likes + 1;
    setLikes(newLikes);
    setLikedBy(newLikedBy);
    await base44.entities.CommunityRoute.update(route.id, {
      likes: newLikes,
      liked_by: newLikedBy,
    });
    setLiking(false);
  };

  // Build route object compatible with existing route system
  const buildRouteObj = () => ({
    ...route,
    id: route.id,
    pois: (route.poi_ids || []).map((id) => POIS.find((p) => p.id === id)).filter(Boolean),
    gradient: 'from-amber-600 to-violet-600',
    borderColor: 'border-amber-500/30',
    bgColor: 'bg-amber-500/10',
    textColor: 'text-amber-400',
  });

  return (
    <div className="card-glass rounded-2xl border border-white/5 overflow-hidden">
      {/* Top gradient bar */}
      <div className="h-1 bg-gradient-to-r from-amber-500 to-violet-500" />

      <div className="p-4 space-y-3">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500/20 to-violet-500/20 border border-white/10 flex items-center justify-center text-2xl flex-shrink-0">
            {route.emoji || '🗺️'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-black text-sm truncate">{route.name}</p>
            {route.description && (
              <p className="text-gray-500 text-xs line-clamp-1 mt-0.5">{route.description}</p>
            )}
          </div>
        </div>

        {/* Author */}
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-full bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
            <User className="w-3 h-3 text-violet-400" />
          </div>
          <span className="text-gray-500 text-xs">por <span className="text-gray-300">{route.author_name || 'Anônimo'}</span></span>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-gray-500" />
            <span className="text-gray-400 text-xs font-semibold">{poiCount} pontos</span>
          </div>
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-amber-400" />
            <span className="text-amber-400 text-xs font-bold">{route.total_tokens || 0} BSB</span>
          </div>
          {route.difficulty && (
            <span className={`text-xs font-bold ${DIFFICULTY_COLOR[route.difficulty]}`}>
              {DIFFICULTY_LABEL[route.difficulty]}
            </span>
          )}
          {route.duration && (
            <span className="text-gray-500 text-xs">{route.duration}</span>
          )}
        </div>

        {/* Progress bar */}
        {completedCount > 0 && (
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-gray-500 text-xs">{completedCount}/{poiCount} visitados</span>
              <span className="text-amber-400 text-xs font-bold">{progress}%</span>
            </div>
            <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-violet-500 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <button
            onClick={() => onStart(buildRouteObj())}
            className="flex-1 flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold text-xs py-2.5 rounded-xl hover:brightness-110 transition-all"
          >
            <Play className="w-3.5 h-3.5" />
            Iniciar rota
          </button>
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all ${
              hasLiked
                ? 'bg-pink-500/20 border-pink-500/40 text-pink-400'
                : 'bg-gray-900 border-white/10 text-gray-500 hover:text-pink-400'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${hasLiked ? 'fill-pink-400' : ''}`} />
            {likes}
          </button>
          <button
            onClick={() => onShare(route)}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-white/10 bg-gray-900 text-gray-500 hover:text-white text-xs font-bold transition-all"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}