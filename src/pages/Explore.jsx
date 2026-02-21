import React, { useState, useEffect, useCallback } from 'react';
import { Map, List, Filter, Zap, Search, X, Heart, CheckCircle2, SlidersHorizontal } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { getLocalCheckIns, getDeviceProfile } from '@/lib/localProfile';
import { POIS, AXES } from '../components/shared/poisData';
import ExploreMap from '../components/explore/ExploreMap';
import PoiCard from '../components/explore/PoiCard';
import CheckInModal from '../components/explore/CheckInModal';
import PoiDetailSheet from '../components/explore/PoiDetailSheet';
import SuggestedRoutePanel from '../components/explore/SuggestedRoutePanel';

const VIEW_TABS = [
  { id: 'map', icon: Map, label: 'Mapa' },
  { id: 'list', icon: List, label: 'Lista' },
];

const normalizeCheckIns = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.results)) return payload.results;
  return [];
};

export default function Explore() {
  const [view, setView] = useState('map');
  const [user, setUser] = useState(null);
  const [checkIns, setCheckIns] = useState([]);
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bsb_wishlist') || '[]'); } catch { return []; }
  });
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bsb_favorites') || '[]'); } catch { return []; }
  });
  const [selectedAxis, setSelectedAxis] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedPoi, setSelectedPoi] = useState(null);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filterVisited, setFilterVisited] = useState('all'); // all | visited | unvisited | wishlist
  const [refreshKey, setRefreshKey] = useState(0);

  // Check URL param for axis filter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const axis = params.get('axis');
    if (axis && AXES[axis]) setSelectedAxis(axis);
  }, []);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {
      const localProfile = getDeviceProfile();
      setUser({ full_name: localProfile.name, id: localProfile.id, is_guest: true });
    });
  }, []);

  useEffect(() => {
    base44.entities.CheckIn.list().then((result) => {
      setCheckIns(normalizeCheckIns(result));
    }).catch(() => {
      setCheckIns(normalizeCheckIns(getLocalCheckIns()));
    });
  }, [refreshKey]);

  const visitedIds = new Set(checkIns.map((c) => c.poi_id));
  const sharedIds = new Set(checkIns.filter((c) => c.instagram_shared).map((c) => c.poi_id));
  const wishlistSet = new Set(wishlist);
  const favoritesSet = new Set(favorites);

  const toggleWishlist = useCallback((poiId) => {
    setWishlist((prev) => {
      const next = prev.includes(poiId) ? prev.filter((id) => id !== poiId) : [...prev, poiId];
      localStorage.setItem('bsb_wishlist', JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((poiId) => {
    setFavorites((prev) => {
      const next = prev.includes(poiId) ? prev.filter((id) => id !== poiId) : [...prev, poiId];
      localStorage.setItem('bsb_favorites', JSON.stringify(next));
      return next;
    });
  }, []);

  const filteredPois = POIS.filter((poi) => {
    if (selectedAxis !== 'all' && poi.axis !== selectedAxis) return false;
    if (search && !poi.name.toLowerCase().includes(search.toLowerCase()) && !poi.description.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterVisited === 'visited' && !visitedIds.has(poi.id)) return false;
    if (filterVisited === 'unvisited' && visitedIds.has(poi.id)) return false;
    if (filterVisited === 'wishlist' && !wishlistSet.has(poi.id)) return false;
    if (filterVisited === 'favorites' && !favoritesSet.has(poi.id)) return false;
    return true;
  });

  const handlePoiClick = (poi) => {
    setSelectedPoi(poi);
    setShowDetail(true);
    setShowCheckIn(false);
  };

  const handleCheckInOpen = (poi) => {
    setSelectedPoi(poi);
    setShowCheckIn(true);
    setShowDetail(false);
  };

  const handleCheckInSuccess = (result) => {
    if (result?.localCheckIn) {
      setCheckIns((prev) => [result.localCheckIn, ...prev]);
    }
    setRefreshKey((k) => k + 1);
    // if silent (called mid-modal), keep the modal open
    if (!result?.silent) {
      setShowCheckIn(false);
      setShowDetail(false);
    }
  };

  const stats = {
    total: POIS.length,
    visited: visitedIds.size,
    wishlist: wishlist.length,
    tokens: checkIns.reduce((s, c) => s + (c.tokens_earned || 0), 0),
  };

  return (
    <div className="flex flex-col h-[calc(100vh-56px-64px)] overflow-hidden">
      {/* Top Controls */}
      <div className="px-4 pt-3 pb-2 space-y-2 flex-shrink-0">
        {/* Stats strip */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
          {[
            { label: 'Visitados', value: `${stats.visited}/${stats.total}`, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
            { label: 'Wishlist', value: stats.wishlist, color: 'text-pink-400', bg: 'bg-pink-500/10 border-pink-500/20' },
            { label: 'Favoritos', value: favorites.length, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
        { label: 'Tokens BSB', value: stats.tokens, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
          ].map((s) => (
            <div key={s.label} className={`flex-shrink-0 flex items-center gap-1.5 border rounded-full px-3 py-1 ${s.bg}`}>
              <span className={`font-black text-xs ${s.color}`}>{s.value}</span>
              <span className="text-gray-500 text-xs">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Search + view toggle */}
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar pontos de interesse..."
              className="w-full bg-gray-900 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/40"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-3.5 h-3.5 text-gray-500" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2.5 rounded-xl border transition-all ${showFilters ? 'bg-amber-500/20 border-amber-500/40 text-amber-400' : 'bg-gray-900 border-white/10 text-gray-500 hover:text-white'}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <div className="flex bg-gray-900 border border-white/10 rounded-xl overflow-hidden">
            {VIEW_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setView(t.id)}
                className={`px-3 py-2 transition-all ${view === t.id ? 'bg-amber-500/20 text-amber-400' : 'text-gray-500 hover:text-white'}`}
              >
                <t.icon className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>

        {/* Filters panel */}
        {showFilters && (
          <div className="space-y-2 pt-1">
            {/* Axis filter */}
            <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-1">
              <button
                onClick={() => setSelectedAxis('all')}
                className={`flex-shrink-0 text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${
                  selectedAxis === 'all' ? 'bg-white/10 border-white/20 text-white' : 'border-white/5 text-gray-500 hover:text-white'
                }`}
              >
                Todos
              </button>
              {Object.values(AXES).map((axis) => (
                <button
                  key={axis.id}
                  onClick={() => setSelectedAxis(axis.id)}
                  className={`flex-shrink-0 flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${
                    selectedAxis === axis.id ? `${axis.bgLight} ${axis.borderLight} ${axis.textColor}` : 'border-white/5 text-gray-500 hover:text-white'
                  }`}
                >
                  {axis.icon} {axis.name.replace('Eixo ', '')}
                </button>
              ))}
            </div>
            {/* Visit status filter */}
            <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-1">
              {[
                { id: 'all', label: 'Todos' },
                { id: 'unvisited', label: '🗺️ Não visitados' },
                { id: 'visited', label: '✅ Visitados' },
                { id: 'wishlist', label: '❤️ Wishlist' },
                { id: 'favorites', label: '⭐ Favoritos' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilterVisited(f.id)}
                  className={`flex-shrink-0 text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${
                    filterVisited === f.id ? 'bg-violet-500/20 border-violet-500/40 text-violet-300' : 'border-white/5 text-gray-500 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results count */}
        <p className="text-gray-600 text-xs">{filteredPois.length} ponto{filteredPois.length !== 1 ? 's' : ''} encontrado{filteredPois.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Map View */}
      {view === 'map' && (
        <div className="flex-1 px-4 pb-2 min-h-0">
          <div className="h-full rounded-2xl overflow-hidden border border-white/5">
            <ExploreMap
              pois={filteredPois}
              visitedIds={visitedIds}
              onPoiClick={handlePoiClick}
              suggestedRoute={[]}
            />
          </div>
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
          {filteredPois.length === 0 ? (
            <div className="text-center py-12 text-gray-600">
              <p className="text-3xl mb-2">🔍</p>
              <p className="font-semibold">Nenhum ponto encontrado</p>
              <p className="text-xs mt-1">Tente ajustar os filtros</p>
            </div>
          ) : (
            filteredPois.map((poi) => (
              <div key={poi.id} className="relative">
                <PoiCard
                poi={poi}
                isVisited={visitedIds.has(poi.id)}
                isShared={sharedIds.has(poi.id)}
                onClick={handlePoiClick}
                />
                {/* Wishlist button overlay */}
                <button
                  onClick={(e) => { e.stopPropagation(); toggleWishlist(poi.id); }}
                  className="absolute top-3 right-8 p-1"
                >
                  <Heart
                    className={`w-4 h-4 transition-colors ${wishlistSet.has(poi.id) ? 'text-pink-400 fill-pink-400' : 'text-gray-700 hover:text-pink-400'}`}
                  />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* POI Detail Sheet */}
      {showDetail && selectedPoi && (
        <PoiDetailSheet
          poi={selectedPoi}
          isVisited={visitedIds.has(selectedPoi.id)}
          isWishlisted={wishlistSet.has(selectedPoi.id)}
          isFavorited={favoritesSet.has(selectedPoi.id)}
          currentUser={user}
          onClose={() => setShowDetail(false)}
          onCheckIn={() => handleCheckInOpen(selectedPoi)}
          onToggleWishlist={() => toggleWishlist(selectedPoi.id)}
          onToggleFavorite={() => toggleFavorite(selectedPoi.id)}
        />
      )}

      {/* Check-in Modal */}
      {showCheckIn && selectedPoi && (
        <CheckInModal
          poi={selectedPoi}
          onClose={() => setShowCheckIn(false)}
          onSuccess={handleCheckInSuccess}
        />
      )}
    </div>
  );
}