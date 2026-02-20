import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Search, X, MapPin, List, Map, Route, CheckCircle2, Eye } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { POIS, AXES } from '../components/shared/poisData';
import PoiCard from '../components/explore/PoiCard';
import CheckInModal from '../components/explore/CheckInModal';
import SuggestedRoutePanel from '../components/explore/SuggestedRoutePanel';

const ExploreMap = lazy(() => import('../components/explore/ExploreMap'));

// Build a suggested route: pick POIs from an axis (or all), sorted by proximity
function buildRoute(pois, axisId) {
  let candidates = axisId && axisId !== 'all'
    ? pois.filter((p) => p.axis === axisId)
    : [...pois];
  if (candidates.length === 0) return [];
  // Greedy nearest-neighbor starting from first POI
  const route = [candidates[0]];
  let remaining = candidates.slice(1);
  while (remaining.length > 0 && route.length < 8) {
    const last = route[route.length - 1];
    remaining.sort((a, b) => {
      const da = Math.hypot(a.lat - last.lat, a.lng - last.lng);
      const db = Math.hypot(b.lat - last.lat, b.lng - last.lng);
      return da - db;
    });
    route.push(remaining[0]);
    remaining = remaining.slice(1);
  }
  return route;
}

const STATUS_FILTERS = [
  { id: 'all', label: 'Todos', icon: Eye },
  { id: 'visited', label: 'Visitados', icon: CheckCircle2 },
  { id: 'unvisited', label: 'Não visitados', icon: MapPin },
];

export default function Explore() {
  const [selectedAxis, setSelectedAxis] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedPoi, setSelectedPoi] = useState(null);
  const [visitedIds, setVisitedIds] = useState(new Set());
  const [refreshCount, setRefreshCount] = useState(0);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'map'
  const [showRoute, setShowRoute] = useState(false);

  const urlParams = new URLSearchParams(window.location.search);
  const axisParam = urlParams.get('axis');

  useEffect(() => {
    if (axisParam) setSelectedAxis(axisParam);
  }, [axisParam]);

  useEffect(() => {
    base44.entities.CheckIn.list().then((list) => {
      setVisitedIds(new Set(list.map((c) => c.poi_id)));
    }).catch(() => {});
  }, [refreshCount]);

  const filtered = POIS.filter((p) => {
    const axisMatch = selectedAxis === 'all' || p.axis === selectedAxis;
    const searchMatch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
    const statusMatch =
      statusFilter === 'all' ||
      (statusFilter === 'visited' && visitedIds.has(p.id)) ||
      (statusFilter === 'unvisited' && !visitedIds.has(p.id));
    return axisMatch && searchMatch && statusMatch;
  });

  const suggestedRoute = showRoute ? buildRoute(filtered, selectedAxis) : [];

  const handleCheckInSuccess = () => {
    setRefreshCount((n) => n + 1);
    setSelectedPoi(null);
  };

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-hidden pt-14 pb-16">
      {/* Top controls */}
      <div className="px-4 pt-4 pb-2 space-y-3 bg-gray-950 z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white font-black text-xl leading-tight">Explorar</h1>
            <p className="text-gray-500 text-xs">{visitedIds.size}/{POIS.length} visitados</p>
          </div>
          <div className="flex items-center gap-2">
            {/* Route toggle */}
            <button
              onClick={() => setShowRoute((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                showRoute
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                  : 'border-white/10 text-gray-500 hover:border-white/20'
              }`}
            >
              <Route className="w-3.5 h-3.5" /> Rota
            </button>
            {/* View toggle */}
            <div className="flex items-center bg-gray-900 border border-white/10 rounded-xl p-0.5">
              <button
                onClick={() => setViewMode('list')}
                className={`px-2.5 py-1.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white/10 text-white' : 'text-gray-600'}`}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-2.5 py-1.5 rounded-lg transition-all ${viewMode === 'map' ? 'bg-white/10 text-white' : 'text-gray-600'}`}
              >
                <Map className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar locais..."
            className="w-full bg-gray-900/80 border border-white/10 rounded-xl pl-10 pr-9 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/40 transition-colors"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          )}
        </div>

        {/* Axis Filters */}
        <div className="flex gap-2 overflow-x-auto pb-0.5 scrollbar-none -mx-1 px-1">
          <button
            onClick={() => setSelectedAxis('all')}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
              selectedAxis === 'all' ? 'bg-white text-black border-transparent' : 'text-gray-500 border-white/10 hover:border-white/20'
            }`}
          >
            Todos
          </button>
          {Object.values(AXES).map((axis) => (
            <button
              key={axis.id}
              onClick={() => setSelectedAxis(axis.id)}
              className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                selectedAxis === axis.id
                  ? `bg-gradient-to-r ${axis.gradient} text-white border-transparent`
                  : 'text-gray-500 border-white/10 hover:border-white/20'
              }`}
            >
              {axis.icon} {axis.name}
            </button>
          ))}
        </div>

        {/* Status filter */}
        <div className="flex gap-2">
          {STATUS_FILTERS.map((f) => {
            const Icon = f.icon;
            return (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  statusFilter === f.id
                    ? 'bg-white/10 text-white border-white/20'
                    : 'text-gray-600 border-white/5 hover:border-white/15'
                }`}
              >
                <Icon className="w-3 h-3" /> {f.label}
              </button>
            );
          })}
          <span className="ml-auto text-gray-600 text-xs self-center">{filtered.length} locais</span>
        </div>
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-hidden relative">
        {viewMode === 'map' ? (
          <div className="h-full flex flex-col">
            <div className="flex-1 relative px-4 pb-2">
              <Suspense fallback={
                <div className="h-full flex items-center justify-center text-gray-500 text-sm">
                  Carregando mapa...
                </div>
              }>
                <ExploreMap
                  pois={filtered}
                  visitedIds={visitedIds}
                  onPoiClick={setSelectedPoi}
                  suggestedRoute={showRoute ? suggestedRoute : null}
                />
              </Suspense>
            </div>
            {showRoute && suggestedRoute.length > 0 && (
              <div className="px-4 pb-2">
                <SuggestedRoutePanel
                  route={suggestedRoute}
                  axisId={selectedAxis}
                  onClose={() => setShowRoute(false)}
                  onPoiClick={setSelectedPoi}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="h-full overflow-y-auto px-4 py-2 space-y-3">
            {showRoute && suggestedRoute.length > 0 && (
              <SuggestedRoutePanel
                route={suggestedRoute}
                axisId={selectedAxis}
                onClose={() => setShowRoute(false)}
                onPoiClick={setSelectedPoi}
              />
            )}
            {filtered.map((poi) => (
              <PoiCard
                key={poi.id}
                poi={poi}
                isVisited={visitedIds.has(poi.id)}
                onClick={setSelectedPoi}
              />
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-12 text-gray-600">
                <MapPin className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="font-semibold">Nenhum local encontrado</p>
                <p className="text-sm mt-1">Tente mudar os filtros ou a busca</p>
              </div>
            )}
          </div>
        )}
      </div>

      {selectedPoi && (
        <CheckInModal
          poi={selectedPoi}
          onClose={() => setSelectedPoi(null)}
          onSuccess={handleCheckInSuccess}
        />
      )}
    </div>
  );
}