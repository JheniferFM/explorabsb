import React, { useState } from 'react';
import { Search, Plus, MapPin, Users } from 'lucide-react';
import { PARTNERS } from '../components/partners/partnersData';
import PartnerCard from '../components/partners/PartnerCard';
import PartnerDetailModal from '../components/partners/PartnerDetailModal';
import SuggestPartnerModal from '../components/partners/SuggestPartnerModal';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { SDG_INFO } from '../components/shared/poisData';

const SDG_FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: '8', label: '💼 ODS 8' },
  { id: '12', label: '♻️ ODS 12' },
];

export default function Partners() {
  const [search, setSearch] = useState('');
  const [sdgFilter, setSdgFilter] = useState('all');
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [showSuggest, setShowSuggest] = useState(false);
  const [view, setView] = useState('list'); // 'list' | 'map'

  const filtered = PARTNERS.filter(p => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase());
    const matchSdg = sdgFilter === 'all' || p.sdgs.includes(Number(sdgFilter));
    return matchSearch && matchSdg;
  });

  return (
    <div className="max-w-xl mx-auto px-4 py-5 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-white font-black text-2xl">Parceiros</h1>
          <p className="text-gray-500 text-sm">Negócios locais alinhados com os ODS</p>
        </div>
        <button
          onClick={() => setShowSuggest(true)}
          className="flex items-center gap-1.5 bg-teal-600/20 border border-teal-500/30 text-teal-400 text-xs font-bold px-3 py-2 rounded-xl hover:bg-teal-600/30 transition-all"
        >
          <Plus className="w-3.5 h-3.5" /> Sugerir
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Parceiros', value: PARTNERS.length, icon: '🤝' },
          { label: 'ODS 8', value: PARTNERS.filter(p => p.sdgs.includes(8)).length, icon: '💼' },
          { label: 'ODS 12', value: PARTNERS.filter(p => p.sdgs.includes(12)).length, icon: '♻️' },
        ].map(s => (
          <div key={s.label} className="card-glass rounded-2xl p-3 border border-white/8 text-center">
            <p className="text-xl mb-0.5">{s.icon}</p>
            <p className="text-white font-black text-xl">{s.value}</p>
            <p className="text-gray-500 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar parceiros..."
          className="w-full bg-gray-900/80 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-teal-500/40 transition-colors"
        />
      </div>

      {/* Filters + View Toggle */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-2 overflow-x-auto">
          {SDG_FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => setSdgFilter(f.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                sdgFilter === f.id ? 'bg-white text-black border-transparent' : 'text-gray-500 border-white/10 hover:border-white/20'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex bg-gray-900 rounded-xl border border-white/10 p-0.5 flex-shrink-0">
          <button onClick={() => setView('list')} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${view === 'list' ? 'bg-white text-black' : 'text-gray-500'}`}>
            Lista
          </button>
          <button onClick={() => setView('map')} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${view === 'map' ? 'bg-white text-black' : 'text-gray-500'}`}>
            Mapa
          </button>
        </div>
      </div>

      {/* Map View */}
      {view === 'map' && (
        <div className="rounded-3xl overflow-hidden border border-white/10 h-72">
          <MapContainer
            center={[-15.7998, -47.8646]}
            zoom={12}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution=""
            />
            {filtered.map(p => (
              <Marker key={p.id} position={[p.lat, p.lng]}>
                <Popup>
                  <div style={{ fontFamily: 'sans-serif', minWidth: 140 }}>
                    <strong>{p.name}</strong><br />
                    <span style={{ fontSize: 12, color: '#888' }}>{p.category}</span>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}

      {/* List */}
      {view === 'list' && (
        <div className="space-y-3">
          {filtered.map(p => (
            <PartnerCard key={p.id} partner={p} onClick={setSelectedPartner} />
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-600">
              <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-semibold">Nenhum parceiro encontrado</p>
            </div>
          )}
        </div>
      )}

      {/* CTA Suggest */}
      <div className="card-glass rounded-3xl border border-teal-500/20 bg-teal-500/5 p-5 text-center">
        <div className="text-3xl mb-2">🤝</div>
        <h3 className="text-white font-black text-base mb-1">Conhece um negócio incrível?</h3>
        <p className="text-gray-400 text-xs mb-4 leading-relaxed">
          Ajude a expandir a rede! Sugira negócios locais alinhados com trabalho decente e consumo sustentável.
        </p>
        <button
          onClick={() => setShowSuggest(true)}
          className="inline-flex items-center gap-2 bg-teal-600 text-white font-bold text-sm px-6 py-3 rounded-2xl hover:bg-teal-500 transition-all"
        >
          <Plus className="w-4 h-4" /> Sugerir Parceiro
        </button>
      </div>

      {selectedPartner && <PartnerDetailModal partner={selectedPartner} onClose={() => setSelectedPartner(null)} />}
      {showSuggest && <SuggestPartnerModal onClose={() => setShowSuggest(false)} />}
    </div>
  );
}