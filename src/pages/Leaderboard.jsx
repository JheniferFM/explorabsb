import React, { useState, useEffect } from 'react';
import { Trophy, Zap, Crown, Medal } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { getUserLevel } from '../components/gamification/levelsData';

export default function Leaderboard() {
  const [allCheckIns, setAllCheckIns] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      base44.auth.me(),
      base44.entities.CheckIn.list(),
    ]).then(([user, checkIns]) => {
      setCurrentUser(user);
      setAllCheckIns(checkIns);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  // Agrupa check-ins por usuário
  const rankMap = {};
  allCheckIns.forEach(c => {
    const key = c.created_by || 'anônimo';
    if (!rankMap[key]) {
      rankMap[key] = { email: key, tokens: 0, checkIns: 0, uniquePois: new Set() };
    }
    rankMap[key].tokens += c.tokens_earned || 0;
    rankMap[key].checkIns++;
    rankMap[key].uniquePois.add(c.poi_id);
  });

  const ranked = Object.values(rankMap)
    .map(u => ({ ...u, uniquePois: u.uniquePois.size }))
    .sort((a, b) => b.tokens - a.tokens);

  const myEmail = currentUser?.email;
  const myRank = ranked.findIndex(u => u.email === myEmail) + 1;

  const getRankIcon = (pos) => {
    if (pos === 1) return <Crown className="w-5 h-5 text-amber-400" />;
    if (pos === 2) return <Medal className="w-5 h-5 text-gray-300" />;
    if (pos === 3) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="text-gray-500 font-black text-sm w-5 text-center">{pos}</span>;
  };

  const getRankBg = (pos, isMe) => {
    if (isMe) return 'border-amber-500/40 bg-amber-500/8';
    if (pos === 1) return 'border-amber-500/30 bg-amber-500/5';
    if (pos === 2) return 'border-gray-400/20 bg-gray-500/5';
    if (pos === 3) return 'border-amber-700/30 bg-amber-700/5';
    return 'border-white/5';
  };

  const getNameDisplay = (email) => {
    if (!email || email === 'anônimo') return 'Explorador Anônimo';
    const isMe = email === myEmail;
    const name = email.split('@')[0];
    return isMe ? `${name} (você)` : name;
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-5 space-y-5">
      <div>
        <h1 className="text-white font-black text-2xl">Placar Global</h1>
        <p className="text-gray-500 text-sm">Exploradores de Brasília ranqueados por tokens BSB</p>
      </div>

      {/* My rank card */}
      {myRank > 0 && (
        <div className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-amber-600/20 via-violet-600/10 to-gray-900 border border-amber-500/30">
          <div className="absolute top-0 right-0 w-28 h-28 rounded-full bg-amber-500/10 blur-2xl" />
          <div className="relative flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
              <Trophy className="w-7 h-7 text-amber-400" />
            </div>
            <div>
              <p className="text-gray-400 text-xs font-medium mb-0.5">Sua posição</p>
              <p className="text-white font-black text-3xl">#{myRank}</p>
              <p className="text-amber-400 text-sm font-bold">
                {ranked[myRank - 1]?.tokens || 0} tokens BSB
              </p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-gray-500 text-xs">Check-ins</p>
              <p className="text-white font-black text-xl">{ranked[myRank - 1]?.checkIns || 0}</p>
              <p className="text-gray-500 text-xs mt-1">Locais únicos</p>
              <p className="text-white font-black text-xl">{ranked[myRank - 1]?.uniquePois || 0}</p>
            </div>
          </div>
        </div>
      )}

      {/* Podium top 3 */}
      {ranked.length >= 3 && (
        <div className="grid grid-cols-3 gap-2">
          {[ranked[1], ranked[0], ranked[2]].map((u, i) => {
            const realPos = [2, 1, 3][i];
            const heights = ['h-20', 'h-28', 'h-16'];
            const level = getUserLevel(u?.tokens || 0);
            const isMe = u?.email === myEmail;
            return (
              <div key={u?.email} className="flex flex-col items-center gap-2">
                <div className="text-xl">{level.icon}</div>
                <div className="text-xs text-center text-gray-400 font-semibold truncate w-full text-center px-1">
                  {getNameDisplay(u?.email).split(' ')[0]}
                  {isMe && ' 👈'}
                </div>
                <div className={`w-full ${heights[i]} rounded-t-2xl flex flex-col items-center justify-end pb-2 ${
                  realPos === 1 ? 'bg-gradient-to-b from-amber-500/40 to-amber-600/20 border border-amber-500/30' :
                  realPos === 2 ? 'bg-gradient-to-b from-gray-400/20 to-gray-500/10 border border-gray-400/20' :
                  'bg-gradient-to-b from-amber-700/30 to-amber-800/10 border border-amber-700/20'
                } rounded-t-2xl`}>
                  <div className="text-lg font-black text-white">#{realPos}</div>
                  <div className="flex items-center gap-0.5">
                    <Zap className="w-2.5 h-2.5 text-amber-400" />
                    <span className="text-amber-400 text-xs font-bold">{u?.tokens}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full ranking */}
      <div>
        <h2 className="text-white font-bold text-sm mb-3">Classificação Completa</h2>
        {loading ? (
          <div className="text-center py-12 text-gray-600">
            <div className="w-8 h-8 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm">Carregando placar...</p>
          </div>
        ) : ranked.length === 0 ? (
          <div className="text-center py-12 text-gray-600">
            <Trophy className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-semibold">Nenhum explorador ainda</p>
            <p className="text-sm">Seja o primeiro a explorar Brasília!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {ranked.map((u, idx) => {
              const pos = idx + 1;
              const isMe = u.email === myEmail;
              const level = getUserLevel(u.tokens);
              return (
                <div
                  key={u.email}
                  className={`card-glass rounded-2xl p-3.5 border transition-all ${getRankBg(pos, isMe)}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 flex items-center justify-center flex-shrink-0">
                      {getRankIcon(pos)}
                    </div>
                    <div className={`w-9 h-9 rounded-xl ${level.bg} border ${level.border} flex items-center justify-center text-lg flex-shrink-0`}>
                      {level.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-bold text-sm truncate ${isMe ? 'text-amber-300' : 'text-white'}`}>
                        {getNameDisplay(u.email)}
                      </p>
                      <p className={`text-xs ${level.color}`}>{level.title}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="flex items-center gap-1 justify-end">
                        <Zap className="w-3 h-3 text-amber-400" />
                        <span className="text-amber-400 font-black text-sm">{u.tokens}</span>
                      </div>
                      <p className="text-gray-600 text-xs">{u.checkIns} check-ins</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}