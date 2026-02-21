import React, { useRef, useEffect, useState, useCallback } from 'react';
import { X, Camera, Zap, CheckCircle2, Loader2, RefreshCw, Trophy, Navigation, Compass } from 'lucide-react';
import { AR_CONTENT } from './arContent';
import { TREASURE_ITEMS } from './ARTreasureHunt';
import AR3DModel from './AR3DModel';
import ARCompass from './ARCompass';
import ARTreasureHunt from './ARTreasureHunt';
import { base44 } from '@/api/base44Client';
import { CHECKIN_MAX_DISTANCE_METERS, validateCheckInProximity } from '@/lib/checkInDistance';

const SCAN_DURATION = 3500;

const TYPE_COLORS = {
  historical: 'from-amber-500/80 to-yellow-600/80',
  spiritual: 'from-violet-500/80 to-purple-600/80',
  nature: 'from-emerald-500/80 to-green-600/80',
  innovation: 'from-blue-500/80 to-cyan-600/80',
  sdg: 'from-teal-500/80 to-cyan-600/80',
  culture: 'from-pink-500/80 to-violet-600/80',
};

export default function AROverlay({ poi, onClose, onCheckInSuccess, nextPoi = null }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [mode, setMode] = useState('ar'); // 'ar' | 'treasure'
  const [phase, setPhase] = useState('request');
  const [scanProgress, setScanProgress] = useState(0);
  const [capturedImage, setCapturedImage] = useState(null);
  const [error, setError] = useState(null);
  const [showCompass, setShowCompass] = useState(!!nextPoi);
  const [treasureFound, setTreasureFound] = useState(false);
  const [bonusEarned, setBonusEarned] = useState(0);

  const content = AR_CONTENT[poi.id];
  const hasTreasure = !!TREASURE_ITEMS[poi.id];

  const startCamera = useCallback(async () => {
    setError(null);
    setPhase('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setTimeout(() => setPhase('scanning'), 1200);
    } catch {
      setError('Não foi possível acessar a câmera. Verifique as permissões.');
      setPhase('request');
    }
  }, []);

  useEffect(() => {
    if (phase !== 'scanning') return;
    const start = Date.now();
    const interval = setInterval(() => {
      const pct = Math.min(((Date.now() - start) / SCAN_DURATION) * 100, 100);
      setScanProgress(pct);
      if (pct >= 100) { clearInterval(interval); setPhase('detected'); }
    }, 50);
    return () => clearInterval(interval);
  }, [phase]);

  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

  const captureARPhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const overlayColor = content?.color || '#F59E0B';
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, canvas.height - 150, canvas.width, 150);
    ctx.fillStyle = overlayColor;
    ctx.fillRect(0, canvas.height - 154, canvas.width, 4);
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(`${content?.emoji || '📍'} ${poi.name}`, 24, canvas.height - 108);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText(content?.description || '', 24, canvas.height - 76);
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = overlayColor;
    ctx.fillText('🏆 Explora BSB — AR Check-in', 24, canvas.height - 34);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText(`+${poi.tokens} tokens BSB`, canvas.width - 130, canvas.height - 34);

    setCapturedImage(canvas.toDataURL('image/jpeg', 0.92));
    setPhase('captured');
  };

  const saveCheckIn = async () => {
    const proximity = await validateCheckInProximity(poi, CHECKIN_MAX_DISTANCE_METERS);
    if (!proximity.ok) {
      setError(proximity.error || `Check-in permitido somente em até ${CHECKIN_MAX_DISTANCE_METERS}m.`);
      setPhase(capturedImage ? 'captured' : 'detected');
      return;
    }

    setPhase('saving');
    let photo_url;
    if (capturedImage) {
      const blob = await (await fetch(capturedImage)).blob();
      const file = new File([blob], `ar-checkin-${poi.id}.jpg`, { type: 'image/jpeg' });
      const res = await base44.integrations.Core.UploadFile({ file });
      photo_url = res.file_url;
    }
    await base44.entities.CheckIn.create({
      poi_id: poi.id, poi_name: poi.name, poi_axis: poi.axis,
      text_description: `Check-in AR em ${poi.name} — ${content?.title || ''}`,
      photo_url,
      media_types: photo_url ? ['photo', 'text'] : ['text'],
      tokens_earned: poi.tokens,
      instagram_shared: false,
    });
    streamRef.current?.getTracks().forEach((t) => t.stop());
    onCheckInSuccess?.();
  };

  if (mode === 'treasure') {
    return (
      <ARTreasureHunt
        poi={poi}
        onClose={() => setMode('ar')}
        onFound={(bonus) => { setBonusEarned(bonus); setTreasureFound(true); setMode('ar'); }}
      />
    );
  }

  const particles = Array.from({ length: 6 }, (_, i) => ({
    id: i, x: 10 + i * 14, y: 20 + (i % 2) * 30, delay: i * 0.4,
  }));

  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col">
      <style>{`
        @keyframes scan-line { 0% { top: 0; } 100% { top: 100%; } }
        @keyframes float-particle { 0%,100% { transform: translateY(0) scale(1); opacity: 0.7; } 50% { transform: translateY(-12px) scale(1.3); opacity: 1; } }
        @keyframes pulse-ring { 0% { transform: scale(0.8); opacity: 1; } 100% { transform: scale(2.2); opacity: 0; } }
        @keyframes ar-glow { 0%,100% { box-shadow: 0 0 20px rgba(245,158,11,0.4); } 50% { box-shadow: 0 0 40px rgba(245,158,11,0.8); } }
        @keyframes slide-up { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .scan-line { animation: scan-line 2s linear infinite; position: absolute; left: 0; right: 0; height: 2px; }
        .pulse-ring { animation: pulse-ring 1.5s ease-out infinite; }
        .ar-glow { animation: ar-glow 2s ease-in-out infinite; }
        .slide-up { animation: slide-up 0.4s ease-out forwards; }
      `}</style>

      <canvas ref={canvasRef} className="hidden" />
      <video ref={videoRef} playsInline muted
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
          phase === 'request' || phase === 'saving' || capturedImage ? 'opacity-0' : 'opacity-100'
        }`}
      />
      {capturedImage && <img src={capturedImage} alt="AR capture" className="absolute inset-0 w-full h-full object-cover" />}

      {/* REQUEST */}
      {phase === 'request' && (
        <div className="flex flex-col items-center justify-center flex-1 p-6 text-center bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 overflow-y-auto">
          {treasureFound && (
            <div className="w-full max-w-xs mb-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3 flex items-center gap-2 slide-up">
              <Trophy className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <div className="text-left">
                <p className="text-emerald-300 font-black text-sm">Tesouro encontrado! +{bonusEarned} bônus</p>
                <p className="text-emerald-600 text-xs">Tokens adicionados ao seu perfil</p>
              </div>
            </div>
          )}

          <div className="mb-4">
            <AR3DModel type={content?.type || 'historical'} color={content?.color || '#F59E0B'} />
          </div>

          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-500/40 rounded-full px-4 py-1.5 mb-3">
            <span className="text-amber-400 text-xs font-black">✦ AR DISPONÍVEL</span>
          </div>
          <h2 className="text-white font-black text-2xl mb-1 leading-tight">{content?.title || poi.name}</h2>
          <p className="text-gray-400 text-sm mb-4 max-w-xs leading-relaxed">{content?.description}</p>

          {content?.facts && (
            <div className="grid grid-cols-3 gap-2 w-full max-w-xs mb-4">
              {content.facts.map((f) => (
                <div key={f.label} className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <p className="text-white font-bold text-xs">{f.value}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{f.label}</p>
                </div>
              ))}
            </div>
          )}

          {error && <p className="text-red-400 text-sm mb-3 bg-red-500/10 rounded-xl p-3">{error}</p>}

          <div className="w-full max-w-xs space-y-2">
            <button onClick={startCamera} className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black rounded-2xl text-sm flex items-center justify-center gap-2 hover:brightness-110 transition-all glow-gold">
              <Camera className="w-5 h-5" /> Ativar Câmera AR
            </button>
            {hasTreasure && (
              <button onClick={() => setMode('treasure')} className="w-full py-3.5 bg-violet-500/10 border border-violet-500/30 text-violet-300 font-black rounded-2xl text-sm flex items-center justify-center gap-2 hover:bg-violet-500/20 transition-all">
                <Trophy className="w-4 h-4" /> Caça ao Tesouro AR +{TREASURE_ITEMS[poi.id]?.bonus} bônus
              </button>
            )}
          </div>
          <button onClick={onClose} className="mt-4 text-gray-600 text-sm hover:text-gray-400 transition-colors">Cancelar</button>
        </div>
      )}

      {/* CAMERA LOADING */}
      {phase === 'camera' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          <Loader2 className="w-10 h-10 text-amber-400 animate-spin" />
        </div>
      )}

      {/* SCANNING */}
      {phase === 'scanning' && (
        <div className="absolute inset-0">
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: 'linear-gradient(#F59E0B 1px, transparent 1px), linear-gradient(90deg, #F59E0B 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }} />
          {['top-8 left-8', 'top-8 right-8', 'bottom-32 left-8', 'bottom-32 right-8'].map((pos, i) => (
            <div key={i} className={`absolute ${pos} w-10 h-10 border-2 border-amber-400 ${
              i === 0 ? 'border-r-0 border-b-0 rounded-tl-lg' :
              i === 1 ? 'border-l-0 border-b-0 rounded-tr-lg' :
              i === 2 ? 'border-r-0 border-t-0 rounded-bl-lg' :
                        'border-l-0 border-t-0 rounded-br-lg'
            }`} />
          ))}
          <div className="scan-line bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-80" />

          {showCompass && nextPoi && (
            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md rounded-2xl p-3 border border-amber-500/20">
              <div className="flex items-center gap-1.5 mb-2">
                <Compass className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-amber-400 text-xs font-bold">Próxima parada</span>
              </div>
              <ARCompass nextPoi={nextPoi} />
            </div>
          )}

          <div className="absolute bottom-0 left-0 right-0 p-5">
            <div className="bg-black/70 backdrop-blur rounded-2xl p-4 border border-white/10">
              <div className="flex items-center justify-between mb-2">
                <p className="text-amber-400 font-bold text-sm">🔍 Detectando ambiente AR...</p>
                <span className="text-amber-400 font-black text-sm">{Math.round(scanProgress)}%</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all" style={{ width: `${scanProgress}%` }} />
              </div>
              <p className="text-gray-500 text-xs mt-2 text-center">Aponte para {poi.name} e aguarde...</p>
            </div>
          </div>
          <button onClick={onClose} className="absolute top-4 right-4 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
      )}

      {/* DETECTED */}
      {phase === 'detected' && (
        <div className="absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            {[0, 0.5].map((delay, i) => (
              <div key={i} className="pulse-ring absolute w-24 h-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-400" style={{ animationDelay: `${delay}s` }} />
            ))}
          </div>

          {particles.map((p) => (
            <div key={p.id} className="absolute w-2 h-2 rounded-full bg-amber-400 opacity-70 pointer-events-none"
              style={{ left: `${p.x}%`, top: `${p.y}%`, animation: `float-particle 3s ease-in-out ${p.delay}s infinite` }} />
          ))}

          <div className="absolute top-0 left-0 right-0 p-4 slide-up">
            <div className={`bg-gradient-to-r ${TYPE_COLORS[content?.type] || 'from-amber-500/80 to-amber-600/80'} backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden`}>
              <div className="flex items-center gap-3 p-4">
                <div className="flex-shrink-0 scale-75 origin-left">
                  <AR3DModel type={content?.type || 'historical'} color={content?.color || '#F59E0B'} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-black text-base leading-tight">{content?.title}</p>
                  <p className="text-white/80 text-xs mt-0.5">{content?.description}</p>
                  {content?.facts && (
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {content.facts.map((f) => (
                        <div key={f.label} className="bg-black/30 rounded-lg px-2 py-1 text-center">
                          <p className="text-white font-bold text-xs">{f.value}</p>
                          <p className="text-white/60 text-xs">{f.label}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-amber-500/90 backdrop-blur rounded-full px-4 py-2 flex items-center gap-1.5 ar-glow">
            <Zap className="w-4 h-4 text-black" />
            <span className="text-black font-black text-sm">+{poi.tokens} BSB</span>
          </div>

          {showCompass && nextPoi && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-md rounded-2xl p-3 border border-amber-500/20">
              <div className="flex items-center gap-1 mb-2 justify-center">
                <Navigation className="w-3 h-3 text-amber-400" />
                <span className="text-amber-400 text-xs font-bold">Guia</span>
              </div>
              <ARCompass nextPoi={nextPoi} />
            </div>
          )}

          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="bg-black/75 backdrop-blur-md rounded-3xl p-4 border border-white/10 space-y-2.5">
              {error && (
                <p className="text-red-400 text-xs text-center bg-red-500/10 border border-red-500/20 rounded-xl py-2 px-3">
                  {error}
                </p>
              )}
              <p className="text-emerald-400 font-bold text-sm text-center flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Local detectado com sucesso!
              </p>
              <button onClick={captureARPhoto} className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2 hover:brightness-110 transition-all glow-gold">
                <Camera className="w-5 h-5" /> Capturar Foto AR + Check-in
              </button>
              {hasTreasure && (
                <button onClick={() => setMode('treasure')} className="w-full py-3 bg-violet-500/10 border border-violet-500/30 text-violet-300 font-bold text-sm rounded-2xl flex items-center justify-center gap-2 hover:bg-violet-500/20 transition-all">
                  <Trophy className="w-4 h-4" /> Caça ao Tesouro (+{TREASURE_ITEMS[poi.id]?.bonus} bônus)
                </button>
              )}
              <button onClick={saveCheckIn} className="w-full py-2.5 bg-white/10 text-white font-bold text-sm rounded-2xl hover:bg-white/15 transition-all">
                Check-in sem foto
              </button>
            </div>
          </div>

          <button onClick={onClose} className="absolute top-[calc(1rem+140px)] right-4 w-9 h-9 bg-black/50 rounded-full flex items-center justify-center">
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
      )}

      {/* CAPTURED */}
      {phase === 'captured' && (
        <div className="absolute inset-0">
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="bg-black/85 backdrop-blur-md rounded-3xl p-5 border border-white/10 space-y-3">
              {error && (
                <p className="text-red-400 text-xs text-center bg-red-500/10 border border-red-500/20 rounded-xl py-2 px-3">
                  {error}
                </p>
              )}
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <p className="text-white font-black">Foto AR capturada!</p>
              </div>
              <button onClick={saveCheckIn} className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2 hover:brightness-110 transition-all">
                <Zap className="w-4 h-4" /> Confirmar Check-in (+{poi.tokens} BSB)
              </button>
              <button onClick={() => { setCapturedImage(null); setPhase('detected'); }} className="w-full py-3 bg-white/10 text-gray-300 font-semibold text-sm rounded-2xl flex items-center justify-center gap-2 hover:bg-white/15 transition-all">
                <RefreshCw className="w-4 h-4" /> Tirar novamente
              </button>
            </div>
          </div>
          <button onClick={onClose} className="absolute top-4 right-4 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
      )}

      {/* SAVING */}
      {phase === 'saving' && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-12 h-12 text-amber-400 animate-spin" />
          <p className="text-white font-bold">Salvando check-in AR...</p>
        </div>
      )}
    </div>
  );
}