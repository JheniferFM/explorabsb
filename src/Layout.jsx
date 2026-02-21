import React, { useState, useEffect } from 'react';
import 'leaflet/dist/leaflet.css';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Home, Map, User, Compass, Zap, Gift, Trophy, Swords, Route } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { getLocalTokens } from '@/lib/localProfile';
import ARProximityBanner from './components/ar/ARProximityBanner';
import AROverlay from './components/ar/AROverlay.jsx';

const navItems = [
  { name: 'Home', label: 'Início', icon: Home, page: 'Home' },
  { name: 'Explore', label: 'Explorar', icon: Map, page: 'Explore' },
  { name: 'Routes', label: 'Rotas', icon: Route, page: 'Routes' },
  { name: 'Challenges', label: 'Desafios', icon: Swords, page: 'Challenges' },
  { name: 'Rewards', label: 'Rewards', icon: Gift, page: 'Rewards' },
  { name: 'Profile', label: 'Perfil', icon: User, page: 'Profile' },
];


export default function Layout({ children, currentPageName }) {
  const [tokens, setTokens] = useState(0);
  const [arPoi, setArPoi] = useState(null); // POI currently open in AR
  const { user, isAuthenticated } = useAuth();

  const isOwnedByUser = (checkIn, currentUser) => {
    const ownerFields = [checkIn?.created_by, checkIn?.user_email, checkIn?.author_email, checkIn?.created_by_email];
    return ownerFields.some((owner) => owner && (owner === currentUser?.email || owner === currentUser?.id));
  };

  useEffect(() => {
    base44.entities.CheckIn.list().then((checkIns) => {
      const scopedCheckIns = isAuthenticated && user
        ? checkIns.filter((c) => isOwnedByUser(c, user))
        : [];
      const total = scopedCheckIns.reduce((sum, c) => sum + (c.tokens_earned || 0), 0);
      setTokens(isAuthenticated ? total : getLocalTokens());
    }).catch(() => {
      if (!isAuthenticated) setTokens(getLocalTokens());
    });
  }, [currentPageName, isAuthenticated, user]);

  const isLanding = currentPageName === 'Landing';
  if (isLanding) return <>{children}</>;

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans relative">


      <style>{`
        * { box-sizing: border-box; }
        body { background: #030712; overflow-x: hidden; }
        .gradient-text {
          background: linear-gradient(135deg, #F59E0B, #7C3AED);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .glow-gold { box-shadow: 0 0 24px rgba(245, 158, 11, 0.4); }
        .glow-purple { box-shadow: 0 0 24px rgba(124, 58, 237, 0.4); }
        .card-glass {
          background: rgba(17, 24, 39, 0.8);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255,255,255,0.07);
        }
        .leaflet-container { background: #1f2937 !important; }
        .leaflet-control-zoom a { background: #1f2937 !important; color: #f3f4f6 !important; border-color: #374151 !important; }
        .leaflet-tile-pane { opacity: 1 !important; }
        .leaflet-popup-content-wrapper { background: #111827 !important; border: 1px solid rgba(255,255,255,0.1) !important; border-radius: 12px !important; box-shadow: 0 4px 20px rgba(0,0,0,0.6) !important; padding: 0 !important; }
        .leaflet-popup-content { margin: 0 !important; }
        .leaflet-popup-tip { background: #111827 !important; }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        .float-anim { animation: float 3s ease-in-out infinite; }
        @keyframes shimmer { 0% { opacity: 0.7; } 50% { opacity: 1; } 100% { opacity: 0.7; } }
        .shimmer { animation: shimmer 2s ease-in-out infinite; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #374151; border-radius: 99px; }
      `}</style>

      {/* Top Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-gray-950/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to={createPageUrl('Home')} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-violet-600 flex items-center justify-center shadow-lg glow-gold">
              <Compass className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-lg gradient-text tracking-tight">Explora BSB</span>
          </Link>

          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-amber-400 font-bold text-sm shimmer">{tokens}</span>
            <span className="text-amber-600 text-xs font-medium">BSB</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-14 pb-20 min-h-screen">
        {children}
      </main>

      {/* AR Proximity Banner — global, appears near AR-enabled POIs */}
      {!arPoi && (
        <ARProximityBanner onOpenAR={(poi) => setArPoi(poi)} />
      )}

      {/* AR Overlay */}
      {arPoi && (
        <AROverlay
          poi={arPoi}
          onClose={() => setArPoi(null)}
          onCheckInSuccess={() => { setArPoi(null); setTokens((t) => t + (arPoi.tokens || 0)); }}
        />
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-gray-950/95 backdrop-blur-md border-t border-white/5">
        <div className="max-w-6xl mx-auto px-2">
          <div className="flex items-center justify-around h-16">
            {navItems.map((item) => {
              const isActive = currentPageName === item.name;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={createPageUrl(item.page)}
                  className="flex flex-col items-center gap-0.5 px-5 py-2 rounded-xl transition-all duration-200"
                >
                  <div className={`p-1.5 rounded-lg transition-all duration-200 ${
                    isActive ? 'bg-amber-500/20' : ''
                  }`}>
                    <Icon className={`w-5 h-5 transition-colors ${
                      isActive ? 'text-amber-400' : 'text-gray-500'
                    }`} />
                  </div>
                  <span className={`text-xs font-semibold transition-colors ${
                    isActive ? 'text-amber-400' : 'text-gray-600'
                  }`}>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}