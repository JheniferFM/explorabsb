import React from 'react';
import { Zap, Instagram, X } from 'lucide-react';
import { AXES } from '../shared/poisData';

export default function ARSuccessModal({ poi, onClose }) {
  const axis = AXES[poi.axis] || {};

  const handleInstagram = () => {
    const text = encodeURIComponent(
      `🔮 Fiz um check-in AR em ${poi.name}! Brasília nunca foi tão incrível! 🌟\n\n+${poi.tokens} tokens BSB ganhos!\n\n#ExploraBSB #ArealityBSB #Brasília #${axis.name?.replace(/\s/g, '')}`
    );
    window.open(`https://www.instagram.com/create/story?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="w-full max-w-sm card-glass rounded-3xl border border-white/10 p-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-500/10 to-violet-500/10 pointer-events-none" />
        <div className="relative">
          <div className="text-6xl mb-3 float-anim">🔮</div>
          <div className="inline-flex items-center gap-1.5 bg-amber-500/20 border border-amber-500/30 rounded-full px-3 py-1 mb-3">
            <span className="text-amber-400 text-xs font-bold">✦ CHECK-IN AR COMPLETO</span>
          </div>
          <h2 className="text-white font-black text-xl mb-1">{poi.name}</h2>
          <p className="text-gray-500 text-sm mb-5">Experiência de realidade aumentada concluída!</p>

          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 mb-5">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Zap className="w-5 h-5 text-amber-400" />
              <span className="text-amber-400 font-black text-3xl">+{poi.tokens}</span>
            </div>
            <p className="text-amber-600 text-sm font-semibold">Tokens BSB ganhos!</p>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleInstagram}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 text-white font-bold py-3.5 rounded-2xl hover:brightness-110 transition-all"
            >
              <Instagram className="w-5 h-5" /> Compartilhar no Instagram
            </button>
            <button onClick={onClose} className="w-full py-3 text-gray-500 font-semibold text-sm hover:text-gray-300 transition-colors">
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}