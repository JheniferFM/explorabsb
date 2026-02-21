import React, { useState } from 'react';
import { X, Instagram, Link, Copy, CheckCircle2, MapPin, Zap, Star } from 'lucide-react';

export default function ShareModal({ type, data, onClose }) {
  // type: 'route' | 'poi' | 'checkin'
  // data: route object or poi object or checkin object
  const [copied, setCopied] = useState(false);

  const getShareText = () => {
    if (type === 'route') {
      const pois = data.poi_ids?.length || data.pois?.length || 0;
      return `🗺️ Acabei de criar a rota "${data.name}" no Explora BSB!\n📍 ${pois} pontos incríveis de Brasília\n⚡ ${data.total_tokens || 0} tokens BSB disponíveis\n\n#ExploraBSB #Brasília #TurismoInteligente`;
    }
    if (type === 'poi') {
      return `📍 Descobrindo ${data.name} no Explora BSB!\n${data.description?.slice(0, 100)}...\n⚡ +${data.tokens} tokens BSB\n\n#ExploraBSB #Brasília #${data.axis}`;
    }
    if (type === 'checkin') {
      return `✅ Acabo de fazer check-in em ${data.poi_name} no Explora BSB!\n⚡ Ganhei +${data.tokens_earned} tokens BSB!\n\n#ExploraBSB #Brasília #CheckIn`;
    }
    return '';
  };

  const shareText = getShareText();

  const handleCopyText = () => {
    navigator.clipboard.writeText(shareText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleInstagram = () => {
    // Copy text first, then open Instagram
    navigator.clipboard.writeText(shareText).then(() => {
      window.open('https://www.instagram.com/', '_blank');
    });
    alert('Texto copiado! Cole na legenda do seu post no Instagram. 📸');
  };

  const handleWhatsApp = () => {
    const encoded = encodeURIComponent(shareText);
    window.open(`https://wa.me/?text=${encoded}`, '_blank');
  };

  const handleTwitter = () => {
    const encoded = encodeURIComponent(shareText.slice(0, 280));
    window.open(`https://twitter.com/intent/tweet?text=${encoded}`, '_blank');
  };

  const getTitle = () => {
    if (type === 'route') return data.name;
    if (type === 'poi') return data.name;
    if (type === 'checkin') return data.poi_name;
    return '';
  };

  const getEmoji = () => {
    if (type === 'route') return data.emoji || '🗺️';
    if (type === 'poi') return '📍';
    if (type === 'checkin') return '✅';
    return '📍';
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-end justify-center" onClick={onClose}>
      <div
        className="w-full max-w-md card-glass rounded-t-3xl border-t border-white/10 p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{getEmoji()}</span>
            <div>
              <p className="text-white font-black text-sm">Compartilhar</p>
              <p className="text-gray-500 text-xs truncate max-w-[200px]">{getTitle()}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {/* Preview text */}
        <div className="bg-gray-900 rounded-2xl p-4 border border-white/10">
          <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">{shareText}</p>
        </div>

        {/* Share buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleInstagram}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-sm py-3 rounded-xl hover:brightness-110 transition-all"
          >
            <Instagram className="w-4 h-4" />
            Instagram
          </button>
          <button
            onClick={handleWhatsApp}
            className="flex items-center justify-center gap-2 bg-green-600 text-white font-bold text-sm py-3 rounded-xl hover:brightness-110 transition-all"
          >
            <span className="text-base">💬</span>
            WhatsApp
          </button>
          <button
            onClick={handleTwitter}
            className="flex items-center justify-center gap-2 bg-sky-500 text-white font-bold text-sm py-3 rounded-xl hover:brightness-110 transition-all"
          >
            <span className="text-base">🐦</span>
            Twitter / X
          </button>
          <button
            onClick={handleCopyText}
            className={`flex items-center justify-center gap-2 font-bold text-sm py-3 rounded-xl transition-all border ${
              copied
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
            }`}
          >
            {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copiado!' : 'Copiar texto'}
          </button>
        </div>
      </div>
    </div>
  );
}