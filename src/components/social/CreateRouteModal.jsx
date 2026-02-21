import React, { useState } from 'react';
import { X, Plus, Trash2, MapPin, Zap, Check } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { POIS, AXES } from '../shared/poisData';

const EMOJIS = ['🗺️', '🏛️', '🎨', '🌿', '💡', '♻️', '🔭', '🚶', '🚴', '⭐', '🔥', '💫'];
const DIFFICULTIES = [
  { id: 'easy', label: 'Fácil', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
  { id: 'medium', label: 'Médio', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' },
  { id: 'hard', label: 'Difícil', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30' },
];

export default function CreateRouteModal({ currentUser, onClose, onCreated }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [emoji, setEmoji] = useState('🗺️');
  const [difficulty, setDifficulty] = useState('easy');
  const [selectedPoiIds, setSelectedPoiIds] = useState([]);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(1); // 1: info, 2: pois

  const filteredPois = POIS.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    AXES[p.axis]?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const togglePoi = (id) => {
    setSelectedPoiIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedPois = selectedPoiIds.map((id) => POIS.find((p) => p.id === id)).filter(Boolean);
  const totalTokens = selectedPois.reduce((s, p) => s + (p.tokens || 0), 0);

  const handleSave = async () => {
    if (!name.trim() || selectedPoiIds.length < 2) return;
    setSaving(true);
    await base44.entities.CommunityRoute.create({
      name: name.trim(),
      description: description.trim(),
      emoji,
      difficulty,
      poi_ids: selectedPoiIds,
      author_name: currentUser?.full_name || 'Anônimo',
      author_email: currentUser?.email || '',
      likes: 0,
      liked_by: [],
      total_tokens: totalTokens,
      duration: `${Math.ceil(selectedPoiIds.length * 0.5)}–${selectedPoiIds.length}h`,
    });
    setSaving(false);
    onCreated();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-end justify-center" onClick={onClose}>
      <div
        className="w-full max-w-md card-glass rounded-t-3xl border-t border-white/10 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between flex-shrink-0">
          <div>
            <p className="text-white font-black">Criar Rota Personalizada</p>
            <p className="text-gray-500 text-xs">Passo {step} de 2</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {step === 1 && (
            <>
              {/* Emoji picker */}
              <div>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Ícone</p>
                <div className="flex flex-wrap gap-2">
                  {EMOJIS.map((e) => (
                    <button
                      key={e}
                      onClick={() => setEmoji(e)}
                      className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border transition-all ${
                        emoji === e ? 'bg-amber-500/20 border-amber-500/40' : 'bg-gray-900 border-white/10 hover:border-white/30'
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Nome da rota *</p>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Minha rota favorita de BSB"
                  className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/40"
                  maxLength={60}
                />
              </div>

              {/* Description */}
              <div>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Descrição</p>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descreva o que torna esta rota especial..."
                  rows={3}
                  className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/40 resize-none"
                  maxLength={200}
                />
              </div>

              {/* Difficulty */}
              <div>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Dificuldade</p>
                <div className="flex gap-2">
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => setDifficulty(d.id)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                        difficulty === d.id ? d.bg + ' ' + d.color : 'bg-gray-900 border-white/10 text-gray-500'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Pontos de interesse *</p>
                <p className="text-gray-600 text-xs mb-3">Selecione ao menos 2 pontos (na ordem que deseja visitar)</p>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar pontos..."
                  className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/40 mb-3"
                />
                <div className="space-y-1.5 max-h-[45vh] overflow-y-auto">
                  {filteredPois.map((poi) => {
                    const axis = AXES[poi.axis] || {};
                    const selected = selectedPoiIds.includes(poi.id);
                    const order = selectedPoiIds.indexOf(poi.id);
                    return (
                      <button
                        key={poi.id}
                        onClick={() => togglePoi(poi.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                          selected
                            ? 'bg-amber-500/10 border-amber-500/30'
                            : 'bg-gray-900 border-white/5 hover:border-white/20'
                        }`}
                      >
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-black border ${
                          selected ? 'bg-amber-500 border-amber-400 text-black' : 'bg-gray-800 border-white/10 text-gray-500'
                        }`}>
                          {selected ? order + 1 : <MapPin className="w-3 h-3" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-xs font-semibold truncate">{poi.name}</p>
                          <p className="text-gray-500 text-xs">{axis.icon} {axis.name}</p>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <Zap className="w-3 h-3 text-amber-400" />
                          <span className="text-amber-400 text-xs font-bold">{poi.tokens}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedPois.length > 0 && (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3">
                  <p className="text-amber-400 text-xs font-bold mb-1.5">{selectedPois.length} ponto(s) selecionado(s) · {totalTokens} tokens</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedPois.map((p, i) => (
                      <span key={p.id} className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">
                        {i + 1}. {p.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-white/10 flex gap-2 flex-shrink-0">
          {step === 2 && (
            <button onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl border border-white/10 text-gray-400 text-sm font-bold hover:bg-white/5 transition-all">
              Voltar
            </button>
          )}
          {step === 1 && (
            <button
              onClick={() => setStep(2)}
              disabled={!name.trim()}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-sm disabled:opacity-40 transition-all hover:brightness-110"
            >
              Próximo: Adicionar POIs
            </button>
          )}
          {step === 2 && (
            <button
              onClick={handleSave}
              disabled={selectedPoiIds.length < 2 || saving}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-sm disabled:opacity-40 transition-all hover:brightness-110"
            >
              {saving ? 'Salvando...' : '🚀 Publicar Rota'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}