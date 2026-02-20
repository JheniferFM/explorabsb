import React, { useState, useEffect } from 'react';
import { Search, Filter, X, MapPin, List } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { POIS, AXES } from '../components/shared/poisData';
import PoiCard from '../components/explore/PoiCard';
import CheckInModal from '../components/explore/CheckInModal';

export default function Explore() {
  const [selectedAxis, setSelectedAxis] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedPoi, setSelectedPoi] = useState(null);
  const [visitedIds, setVisitedIds] = useState(new Set());
  const [refreshCount, setRefreshCount] = useState(0);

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
    return axisMatch && searchMatch;
  });

  const handleCheckInSuccess = () => {
    setRefreshCount((n) => n + 1);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-5 space-y-4">
      <div>
        <h1 className="text-white font-black text-2xl">Explorar</h1>
        <p className="text-gray-500 text-sm">Descubra Brasília e faça check-in</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar locais..."
          className="w-full bg-gray-900/80 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/40 transition-colors"
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        )}
      </div>

      {/* Axis Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1">
        <button
          onClick={() => setSelectedAxis('all')}
          className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold border transition-all ${
            selectedAxis === 'all'
              ? 'bg-white text-black border-transparent'
              : 'text-gray-500 border-white/10 hover:border-white/20'
          }`}
        >
          Todos
        </button>
        {Object.values(AXES).map((axis) => (
          <button
            key={axis.id}
            onClick={() => setSelectedAxis(axis.id)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition-all ${
              selectedAxis === axis.id
                ? `bg-gradient-to-r ${axis.gradient} text-white border-transparent`
                : `text-gray-500 border-white/10 hover:border-white/20`
            }`}
          >
            {axis.icon} {axis.name}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between text-xs text-gray-600 px-1">
        <span>{filtered.length} locais encontrados</span>
        <span>{visitedIds.size}/{POIS.length} visitados</span>
      </div>

      {/* List */}
      <div className="space-y-3">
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

      {/* Modal */}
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