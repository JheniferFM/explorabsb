import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Zap, Loader2, Search, CheckCircle2, Trophy } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { CHECKIN_MAX_DISTANCE_METERS, validateCheckInProximity } from '@/lib/checkInDistance';

// Treasure hunt items per POI
export const TREASURE_ITEMS = {
  'congresso-nacional': { emoji: '🦅', name: 'Águia da República', hint: 'Aponte para o topo das cúpulas', bonus: 30 },
  'catedral': { emoji: '😇', name: 'Anjo de Alfredo Ceschiatti', hint: 'Procure os anjos suspensos no interior', bonus: 35 },
  'memorial-jk': { emoji: '⭐', name: 'Estrela de JK', hint: 'Encontre o símbolo do presidente', bonus: 25 },
  'palacio-planalto': { emoji: '🦾', name: 'Granadeiro Virtual', hint: 'Aponte para o portão principal', bonus: 30 },
  'parque-nacional': { emoji: '🦜', name: 'Arara do Cerrado', hint: 'Olhe para as copas das árvores', bonus: 40 },
  'jardim-botanico': { emoji: '🌸', name: 'Flor do Cerrado', hint: 'Aponte para o chão entre as plantas', bonus: 35 },
  'lago-paranoa': { emoji: '🐟', name: 'Peixe do Paranoá', hint: 'Aponte para a superfície da água', bonus: 25 },
  'biotic': { emoji: '💾', name: 'Chip de Inovação', hint: 'Olhe para as paredes do edifício', bonus: 30 },
  'feira-organica': { emoji: '🥕', name: 'Cenoura Orgânica Dourada', hint: 'Procure entre as bancas do mercado', bonus: 20 },
  'museu-nacional': { emoji: '🎭', name: 'Máscara do Museu', hint: 'Aponte para a entrada principal', bonus: 30 },
};

// Floating virtual object
function FloatingObject({ emoji, found, onClick }) {
  const [pos, setPos] = useState({ x: 40 + Math.random() * 20, y: 25 + Math.random() * 20 });

  // Drift slowly
  useEffect(() => {
    if (found) return;
    const id = setInterval(() => {
      setPos((p) => ({
        x: Math.max(10, Math.min(80, p.x + (Math.random() - 0.5) * 3)),
        y: Math.max(15, Math.min(60, p.y + (Math.random() - 0.5) * 2)),
      }));
    }, 1500);
    return () => clearInterval(id);
  }, [found]);

  return (
    <button
      onClick={onClick}
      disabled={found}
      className="absolute transition-all duration-1000"
      style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%, -50%)' }}
    >
      <div style={{
        fontSize: found ? 48 : 36,
        filter: found ? 'drop-shadow(0 0 20px gold)' : 'drop-shadow(0 0 10px rgba(245,158,11,0.8))',
        animation: found ? 'none' : 'float-treasure 2s ease-in-out infinite',
        transition: 'font-size 0.3s',
      }}>
        {emoji}
      </div>
      {!found && (
        <div style={{
          position: 'absolute', inset: -8, borderRadius: '50%',
          border: '2px solid rgba(245,158,11,0.4)',
          animation: 'pulse-ring 1.5s ease-out infinite',
        }} />
      )}
    </button>
  );
}

export default function ARTreasureHunt({ poi, onClose, onFound }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [phase, setPhase] = useState('intro'); // intro | hunting | found | saving
  const [searchProgress, setSearchProgress] = useState(0);
  const [tapCount, setTapCount] = useState(0);
  const [error, setError] = useState(null);

  const item = TREASURE_ITEMS[poi.id];

  const startCamera = useCallback(async () => {
    setPhase('loading');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setPhase('hunting');
    } catch {
      setError('Câmera indisponível. Verifique as permissões.');
      setPhase('intro');
    }
  }, []);

  useEffect(() => {
    return () => streamRef.current?.getTracks().forEach((t) => t.stop());
  }, []);

  // Simulate search progress as user moves phone
  useEffect(() => {
    if (phase !== 'hunting') return;
    const id = setInterval(() => {
      setSearchProgress((p) => Math.min(p + 0.5, 100));
    }, 200);
    return () => clearInterval(id);
  }, [phase]);

  const handleTreasureTap = () => {
    setTapCount((n) => n + 1);
    if (tapCount >= 2) setPhase('found');
  };

  const handleClaim = async () => {
    const proximity = await validateCheckInProximity(poi, CHECKIN_MAX_DISTANCE_METERS);
    if (!proximity.ok) {
      setError(proximity.error || `Check-in permitido somente em até ${CHECKIN_MAX_DISTANCE_METERS}m.`);
      return;
    }

    setPhase('saving');
    await base44.entities.CheckIn.create({
      poi_id: poi.id,
      poi_name: poi.name,
      poi_axis: poi.axis,
      text_description: `🎯 Tesouro AR encontrado: ${item.name} em ${poi.name}!`,
      media_types: ['text'],
      tokens_earned: (poi.tokens || 25) + (item?.bonus || 20),
      instagram_shared: false,
    });
    streamRef.current?.getTracks().forEach((t) => t.stop());
    onFound?.(item?.bonus || 20);
  };

  return (
    <div className="fixed inset-0 z-[210] bg-black flex flex-col">
      <style>{`
        @keyframes float-treasure {
          0%,100% { transform: translate(-50%,-50%) translateY(0) rotate(-5deg); }
          50% { transform: translate(-50%,-50%) translateY(-12px) rotate(5deg); }
        }
        @keyframes pulse-ring {
          0% { transform: scale(0.9); opacity: 1; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        @keyframes celebrate {
          0% { transform: scale(0) rotate(-180deg); opacity: 0; }
          60% { transform: scale(1.2) rotate(10deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
      `}</style>

      {/* Camera */}
      <video ref={videoRef} playsInline muted className="absolute inset-0 w-full h-full object-cover" />

      {/* Close */}
      <button onClick={onClose} className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/60 rounded-full flex items-center justify-center">
        <X className="w-5 h-5 text-white" />
      </button>

      {/* INTRO */}
      {phase === 'intro' && (
        <div className="absolute inset-0 bg-gray-950 flex flex-col items-center justify-center p-6 text-center">
          <div className="text-7xl mb-4" style={{ filter: 'drop-shadow(0 0 20px gold)', animation: 'float-treasure 2s ease-in-out infinite' }}>
            {item?.emoji || '💎'}
          </div>
          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-500/40 rounded-full px-4 py-1.5 mb-4">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-amber-400 text-xs font-black">CAÇA AO TESOURO AR</span>
          </div>
          <h2 className="text-white font-black text-2xl mb-2">{item?.name || 'Tesouro Oculto'}</h2>
          <p className="text-gray-400 text-sm mb-3 max-w-xs leading-relaxed">{item?.hint || 'Explore ao redor com a câmera para encontrar o objeto virtual escondido.'}</p>
          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-2.5 mb-8">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-amber-300 font-black">+{item?.bonus || 20} tokens bônus</span>
            <span className="text-gray-500 text-xs">se encontrar!</span>
          </div>
          {error && <p className="text-red-400 text-sm mb-4 bg-red-500/10 rounded-xl p-3">{error}</p>}
          <button onClick={startCamera} className="w-full max-w-xs py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black rounded-2xl text-sm flex items-center justify-center gap-2 hover:brightness-110 transition-all">
            <Search className="w-5 h-5" /> Iniciar Busca
          </button>
          <button onClick={onClose} className="mt-3 text-gray-600 text-sm">Cancelar</button>
        </div>
      )}

      {/* LOADING */}
      {phase === 'loading' && (
        <div className="absolute inset-0 bg-black flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-amber-400 animate-spin" />
        </div>
      )}

      {/* HUNTING */}
      {phase === 'hunting' && (
        <div className="absolute inset-0">
          {/* Floating object to tap */}
          <FloatingObject emoji={item?.emoji || '💎'} found={false} onClick={handleTreasureTap} />

          {/* Top HUD */}
          <div className="absolute top-4 left-4 right-16 bg-black/60 backdrop-blur rounded-2xl p-3 border border-amber-500/20">
            <div className="flex items-center gap-2 mb-2">
              <Search className="w-4 h-4 text-amber-400 animate-pulse" />
              <p className="text-amber-400 font-bold text-xs">Procurando: {item?.name}</p>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all duration-200" style={{ width: `${searchProgress}%` }} />
            </div>
            <p className="text-gray-500 text-xs mt-1">{item?.hint}</p>
          </div>

          {/* Tap hint */}
          <div className="absolute bottom-8 left-0 right-0 text-center">
            <p className="text-white/70 text-sm font-semibold bg-black/40 backdrop-blur inline-flex px-4 py-2 rounded-full">
              👆 Toque no objeto para capturar!
            </p>
          </div>

          {/* Tap counter feedback */}
          {tapCount > 0 && tapCount < 3 && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
              <p className="text-amber-400 font-black text-2xl" style={{ animation: 'celebrate 0.5s ease-out forwards' }}>
                {'⚡'.repeat(tapCount)}
              </p>
            </div>
          )}
        </div>
      )}

      {/* FOUND */}
      {phase === 'found' && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
          {error && (
            <p className="text-red-400 text-xs mb-3 bg-red-500/10 border border-red-500/20 rounded-xl py-2 px-3 max-w-xs">
              {error}
            </p>
          )}
          <div className="text-7xl mb-4" style={{ animation: 'celebrate 0.6s ease-out forwards', filter: 'drop-shadow(0 0 30px gold)' }}>
            {item?.emoji || '💎'}
          </div>
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/40 rounded-full px-4 py-1.5 mb-4">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-emerald-400 text-xs font-black">TESOURO ENCONTRADO!</span>
          </div>
          <h2 className="text-white font-black text-2xl mb-1">{item?.name}</h2>
          <p className="text-gray-400 text-sm mb-6">Incrível! Você encontrou o objeto virtual escondido em {poi.name}!</p>

          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 mb-6 w-full max-w-xs">
            <p className="text-gray-400 text-xs mb-1">Tokens ganhos</p>
            <div className="flex items-center justify-center gap-2">
              <Zap className="w-6 h-6 text-amber-400" />
              <span className="text-amber-400 font-black text-4xl">+{(poi.tokens || 25) + (item?.bonus || 20)}</span>
            </div>
            <p className="text-gray-500 text-xs mt-1">Check-in ({poi.tokens}) + bônus tesouro ({item?.bonus})</p>
          </div>

          <button onClick={handleClaim} className="w-full max-w-xs py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black rounded-2xl text-sm flex items-center justify-center gap-2 hover:brightness-110 transition-all glow-gold">
            <Trophy className="w-5 h-5" /> Resgatar Recompensa
          </button>
        </div>
      )}

      {/* SAVING */}
      {phase === 'saving' && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-12 h-12 text-amber-400 animate-spin" />
          <p className="text-white font-bold">Salvando recompensa...</p>
        </div>
      )}
    </div>
  );
}