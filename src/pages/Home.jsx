import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Map, Star, Zap, TrendingUp, Trophy, ChevronRight, Flame, BookOpen } from 'lucide-react';
import LevelBadge from '../components/gamification/LevelBadge';
import { WEEKLY_CHALLENGES, getWeekEnd, formatTimeLeft } from '../components/gamification/challengesData';
import { base44 } from '@/api/base44Client';
import { getLocalCheckIns, getDeviceProfile } from '@/lib/localProfile';
import { POIS, AXES } from '../components/shared/poisData';
import OnboardingTutorial from '../components/onboarding/OnboardingTutorial';

const ONBOARDING_KEY = 'bsb_onboarding_done';

const normalizeCheckIns = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.results)) return payload.results;
  return [];
};

export default function Home() {
  const [checkIns, setCheckIns] = useState([]);
  const [user, setUser] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const heroVideoSrc = 'https://www.youtube.com/embed/X-FXTAakciw?start=45&autoplay=1&mute=1&controls=0&loop=1&playlist=X-FXTAakciw&modestbranding=1&rel=0';

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {
      const localProfile = getDeviceProfile();
      setUser({ full_name: localProfile.name, id: localProfile.id, is_guest: true });
    });
    base44.entities.CheckIn.list('-created_date', 5).then((result) => {
      setCheckIns(normalizeCheckIns(result));
    }).catch(() => {
      setCheckIns(normalizeCheckIns(getLocalCheckIns().slice(0, 5)));
    });
    // Show onboarding only once for new users
    const done = localStorage.getItem(ONBOARDING_KEY);
    if (!done) setShowOnboarding(true);
  }, []);

  const dismissOnboarding = () => {
    localStorage.setItem(ONBOARDING_KEY, '1');
    setShowOnboarding(false);
  };

  const totalTokens = checkIns.reduce((s, c) => s + (c.tokens_earned || 0), 0);
  const visitedIds = new Set(checkIns.map((c) => c.poi_id));
  const progress = Math.round((visitedIds.size / POIS.length) * 100);

  const axisStats = Object.values(AXES).map((axis) => {
    const axisPois = POIS.filter((p) => p.axis === axis.id);
    const visited = axisPois.filter((p) => visitedIds.has(p.id)).length;
    return { ...axis, total: axisPois.length, visited };
  });

  const weeklyDoneCount = WEEKLY_CHALLENGES.filter(c => c.evaluate(checkIns) >= c.target).length;
  const weekTimeLeft = formatTimeLeft(getWeekEnd());

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-6">
      {showOnboarding && <OnboardingTutorial onDismiss={dismissOnboarding} />}
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl p-6 border border-white/10 md:min-h-[520px] md:p-10 md:flex md:items-end">
        <div
          className="absolute inset-0 md:hidden"
          style={{
            backgroundImage: 'url(/hero-mobile.gif)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <iframe
          className="absolute inset-0 hidden md:block w-full h-full"
          src={heroVideoSrc}
          title="Explora BSB Banner"
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 to-[rgba(17,5,40,0.92)]" />
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="relative md:max-w-2xl">
          <span className="inline-flex items-center gap-1.5 bg-amber-500/20 text-amber-400 text-xs font-bold px-3 py-1 rounded-full mb-3 border border-amber-500/30">
            <Flame className="w-3 h-3" /> Bem-vindo ao Explora BSB
          </span>
          <h1 className="text-3xl font-black text-white leading-tight mb-1">
            Brasília é o<br />
            <span className="gradient-text">seu tabuleiro</span>
          </h1>
          <p className="text-gray-400 text-sm mb-5">
            Explore a capital, cumpra missões e ganhe tokens BSB descobrindo a cidade de um jeito novo.
          </p>

          {/* Progress */}
          <div className="bg-black/30 rounded-2xl p-4 border border-white/10 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-xs font-medium">Pontos explorados</span>
              <span className="text-white font-black">{visitedIds.size}/{POIS.length}</span>
            </div>
            <div className="h-2.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-violet-500 transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-gray-500 text-xs mt-1.5">{progress}% do mapa desbloqueado</p>
          </div>

          <div className="flex gap-3">
            <Link
              to={createPageUrl('Explore')}
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold text-sm py-3 rounded-xl hover:brightness-110 transition-all glow-gold"
            >
              <Map className="w-4 h-4" /> Explorar Mapa
            </Link>
            <Link
              to={createPageUrl('Missions')}
              className="flex items-center justify-center gap-2 bg-violet-500/20 border border-violet-500/30 text-violet-300 font-bold text-sm px-4 py-3 rounded-xl hover:bg-violet-500/30 transition-all"
            >
              <Star className="w-4 h-4" /> Missões
            </Link>
            <button
              onClick={() => setShowOnboarding(true)}
              className="flex items-center justify-center gap-1.5 bg-white/5 border border-white/10 text-gray-400 font-bold text-sm px-3 py-3 rounded-xl hover:bg-white/10 transition-all"
              title="Ver tutorial"
            >
              <BookOpen className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Level Badge */}
      <LevelBadge tokens={totalTokens} showProgress={true} />

      {/* Weekly challenges teaser */}
      <Link
        to={createPageUrl('Challenges')}
        className="card-glass rounded-2xl p-4 border border-violet-500/20 flex items-center gap-3 hover:border-violet-500/40 transition-all group"
      >
        <div className="w-11 h-11 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-xl flex-shrink-0">⚡</div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-bold text-sm">Desafios da Semana</p>
          <p className="text-gray-500 text-xs">{weeklyDoneCount}/{WEEKLY_CHALLENGES.length} completos · {weekTimeLeft}</p>
          <div className="h-1.5 bg-gray-800 rounded-full mt-1.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-blue-500 rounded-full transition-all"
              style={{ width: `${WEEKLY_CHALLENGES.length ? (weeklyDoneCount / WEEKLY_CHALLENGES.length) * 100 : 0}%` }}
            />
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors flex-shrink-0" />
      </Link>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Tokens BSB', value: totalTokens, icon: Zap, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
          { label: 'Check-ins', value: checkIns.length, icon: Trophy, color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },
          { label: 'Progresso', value: `${progress}%`, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
        ].map((s) => (
          <div key={s.label} className={`card-glass rounded-2xl p-3 border ${s.bg} text-center`}>
            <s.icon className={`w-5 h-5 ${s.color} mx-auto mb-1`} />
            <p className={`text-xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-gray-500 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Axis Progress */}
      <div>
        <h2 className="text-white font-black text-lg mb-3">Eixos Temáticos</h2>
        <div className="space-y-2.5">
          {axisStats.map((axis) => (
            <Link
              key={axis.id}
              to={createPageUrl('Explore') + `?axis=${axis.id}`}
              className="card-glass rounded-2xl p-4 border border-white/5 flex items-center gap-4 hover:border-white/15 transition-all group"
            >
              <div className="text-2xl float-anim">{axis.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-white font-bold text-sm truncate">{axis.name}</span>
                  <span className="text-gray-500 text-xs ml-2">{axis.visited}/{axis.total}</span>
                </div>
                <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${axis.gradient} transition-all duration-700`}
                    style={{ width: `${axis.total ? Math.round((axis.visited / axis.total) * 100) : 0}%` }}
                  />
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors flex-shrink-0" />
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Check-ins */}
      {checkIns.length > 0 && (
        <div>
          <h2 className="text-white font-black text-lg mb-3">Últimos Check-ins</h2>
          <div className="space-y-2">
            {checkIns.slice(0, 3).map((c) => {
              const axis = AXES[c.poi_axis] || {};
              return (
                <div key={c.id} className="card-glass rounded-2xl p-3 border border-white/5 flex items-center gap-3">
                  <div className="text-xl">{axis.icon || '📍'}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm truncate">{c.poi_name}</p>
                    <p className="text-gray-500 text-xs">{axis.name || c.poi_axis}</p>
                  </div>
                  <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 rounded-full px-2.5 py-1">
                    <Zap className="w-3 h-3 text-amber-400" />
                    <span className="text-amber-400 font-bold text-xs">+{c.tokens_earned}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {checkIns.length === 0 && (
        <div className="card-glass rounded-3xl p-8 border border-white/5 text-center">
          <div className="text-5xl mb-3 float-anim">🗺️</div>
          <h3 className="text-white font-black text-lg mb-1">Comece a explorar!</h3>
          <p className="text-gray-500 text-sm mb-5">
            Visite seus primeiros pontos de Brasília, faça check-in e ganhe tokens BSB.
          </p>
          <Link
            to={createPageUrl('Explore')}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold text-sm px-6 py-3 rounded-xl hover:brightness-110 transition-all"
          >
            <Map className="w-4 h-4" /> Ver o Mapa
          </Link>
        </div>
      )}
    </div>
  );
}