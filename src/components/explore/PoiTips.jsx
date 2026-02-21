import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, ThumbsUp, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function PoiTips({ poi, currentUser }) {
  const [tips, setTips] = useState([]);
  const [newTip, setNewTip] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [open, setOpen] = useState(false);
  const [likedIds, setLikedIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bsb_liked_tips') || '[]'); } catch { return []; }
  });

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    base44.entities.PoiTip.filter({ poi_id: poi.id }, '-created_date', 20)
      .then(setTips)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open, poi.id]);

  const handleSubmit = async () => {
    if (!newTip.trim() || newTip.length > 200) return;
    setSubmitting(true);
    const tip = await base44.entities.PoiTip.create({
      poi_id: poi.id,
      poi_name: poi.name,
      text: newTip.trim(),
      author_name: currentUser?.full_name || 'Explorador',
      likes: 0,
    });
    setTips((prev) => [tip, ...prev]);
    setNewTip('');
    setSubmitting(false);
  };

  const handleLike = async (tip) => {
    if (likedIds.includes(tip.id)) return;
    const updated = await base44.entities.PoiTip.update(tip.id, { likes: (tip.likes || 0) + 1 });
    setTips((prev) => prev.map((t) => t.id === tip.id ? updated : t));
    const next = [...likedIds, tip.id];
    setLikedIds(next);
    localStorage.setItem('bsb_liked_tips', JSON.stringify(next));
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-between bg-pink-500/10 hover:bg-pink-500/15 border border-pink-500/25 rounded-2xl p-3.5 transition-all"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-pink-500/20 flex items-center justify-center text-base">💬</div>
          <div className="text-left">
            <p className="text-white font-bold text-sm">Dicas da Comunidade</p>
            <p className="text-gray-500 text-xs">Veja e compartilhe dicas de exploradores</p>
          </div>
        </div>
        <MessageSquare className="w-4 h-4 text-pink-400" />
      </button>
    );
  }

  return (
    <div className="bg-pink-500/10 border border-pink-500/25 rounded-2xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-base">💬</span>
        <span className="text-pink-300 font-bold text-xs uppercase tracking-wider">Dicas da Comunidade</span>
      </div>

      {/* New tip input */}
      <div className="flex gap-2">
        <input
          value={newTip}
          onChange={(e) => setNewTip(e.target.value.slice(0, 200))}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="Compartilhe uma dica sobre este local..."
          className="flex-1 bg-gray-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-pink-500/40 transition-colors"
        />
        <button
          onClick={handleSubmit}
          disabled={!newTip.trim() || submitting}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-pink-500/20 border border-pink-500/40 text-pink-400 hover:bg-pink-500/30 transition-all disabled:opacity-40"
        >
          {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
        </button>
      </div>
      {newTip.length > 150 && (
        <p className="text-gray-600 text-xs text-right -mt-1">{newTip.length}/200</p>
      )}

      {/* Tips list */}
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {loading && (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="w-4 h-4 text-gray-500 animate-spin" />
          </div>
        )}
        {!loading && tips.length === 0 && (
          <p className="text-gray-600 text-xs text-center py-3">Seja o primeiro a deixar uma dica! 🌟</p>
        )}
        {tips.map((tip) => (
          <div key={tip.id} className="bg-gray-900/60 border border-white/5 rounded-xl p-3 space-y-1.5">
            <p className="text-gray-200 text-xs leading-relaxed">{tip.text}</p>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 text-xs font-medium">{tip.author_name}</span>
              <button
                onClick={() => handleLike(tip)}
                className={`flex items-center gap-1 text-xs transition-colors ${
                  likedIds.includes(tip.id) ? 'text-pink-400' : 'text-gray-600 hover:text-pink-400'
                }`}
              >
                <ThumbsUp className="w-3 h-3" />
                <span>{tip.likes || 0}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}