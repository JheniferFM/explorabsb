import React, { useRef, useEffect, useState, useCallback } from 'react';
import { X, Camera, Zap, CheckCircle2, Loader2, RefreshCw, Info } from 'lucide-react';
import { AR_CONTENT } from './arContent';
import { base44 } from '@/api/base44Client';

const SCAN_DURATION = 4000;
const TYPE_COLORS = {
  historical: 'from-amber-500/80 to-yellow-600/80',
  spiritual: 'from-violet-500/80 to-purple-600/80',
  nature: 'from-emerald-500/80 to-green-600/80',
  innovation: 'from-blue-500/80 to-cyan-600/80',
  sdg: 'from-teal-500/80 to-cyan-600/80',
  culture: 'from-pink-500/80 to-violet-600/80',
};

function ARParticle({ color, delay, x, y }) {
  return (
    <div
      className="absolute w-2 h-2 rounded-full opacity-70"
      style={{
        backgroundColor: color,
        left: `${x}%`,
        top: `${y}%`,
        animation: `float-particle 3s ease-in-out ${delay}s infinite`,
      }}
    />
  );
}

export default function AROverlay({ poi, onClose, onCheckInSuccess }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [phase, setPhase] = useState('request'); // request | camera | scanning | detected | captured | saving
  const [scanProgress, setScanProgress] = useState(0);
  const [capturedImage, setCapturedImage] = useState(null);
  const [error, setError] = useState(null);
  const content = AR_CONTENT[poi.id];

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
      // Auto-start scanning after camera loads
      setTimeout(() => setPhase('scanning'), 1500);
    } catch (err) {
      setError('Não foi possível acessar a câmera. Verifique as permissões do navegador.');
      setPhase('request');
    }
  }, []);

  // Simulate AR scanning and detection
  useEffect(() => {
    if (phase !== 'scanning') return;
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min((elapsed / SCAN_DURATION) * 100, 100);
      setScanProgress(pct);
      if (pct >= 100) {
        clearInterval(interval);
        setPhase('detected');
      }
    }, 50);
    return () => clearInterval(interval);
  }, [phase]);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const captureARPhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');

    // Draw video frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Draw AR overlay on canvas
    const overlayColor = content?.color || '#F59E0B';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, canvas.height - 140, canvas.width, 140);
    ctx.fillStyle = overlayColor;
    ctx.fillRect(0, canvas.height - 144, canvas.width, 4);
    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(content?.emoji + ' ' + poi.name, 24, canvas.height - 100);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText(content?.description || '', 24, canvas.height - 70);
    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = overlayColor;
    ctx.fillText('🏆 Explora BSB — AR Check-in', 24, canvas.height - 30);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText(`+${poi.tokens} tokens BSB`, canvas.width - 120, canvas.height - 30);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setCapturedImage(dataUrl);
    setPhase('captured');
  };

  const saveCheckIn = async () => {
    setPhase('saving');
    let photo_url;
    if (capturedImage) {
      const blob = await (await fetch(capturedImage)).blob();
      const file = new File([blob], `ar-checkin-${poi.id}.jpg`, { type: 'image/jpeg' });
      const res = await base44.integrations.Core.UploadFile({ file });
      photo_url = res.file_url;
    }
    await base44.entities.CheckIn.create({
      poi_id: poi.id,
      poi_name: poi.name,
      poi_axis: poi.axis,
      text_description: `Check-in AR em ${poi.name} — ${content?.title || ''}`,
      photo_url,
      media_types: photo_url ? ['photo', 'text'] : ['text'],
      tokens_earned: poi.tokens,
      instagram_shared: false,
    });
    streamRef.current?.getTracks().forEach((t) => t.stop());
    onCheckInSuccess?.();
  };

  const handleInstagram = () => {
    const text = encodeURIComponent(`🔮 Experiência AR em ${poi.name}!\n${content?.description}\n\n+${poi.tokens} tokens BSB 🏆\n\n#ExploraBSB #ArealityBSB #Brasília`);
    window.open(`https://www.instagram.com/create/story?text=${text}`, '_blank');
  };

  const particles = Array.from({ length: 8 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100, delay: i * 0.4,
  }));

  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col">
      <style>{`
        @keyframes scan-line {
          0% { top: 0; } 100% { top: 100%; }
        }
        @keyframes float-particle {
          0%, 100% { transform: translateY(0) scale(1); opacity: 0.7; }
          50% { transform: translateY(-12px) scale(1.3); opacity: 1; }
        }
        @keyframes pulse-ring {
          0% { transform: scale(0.8); opacity: 1; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes ar-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(245,158,11,0.4); }
          50% { box-shadow: 0 0 40px rgba(245,158,11,0.8); }
        }
        .scan-line { animation: scan-line 2s linear infinite; }
        .pulse-ring { animation: pulse-ring 1.5s ease-out infinite; }
        .ar-glow { animation: ar-glow 2s ease-in-out infinite; }
      `}</style>

      {/* Hidden canvas for capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Camera feed (always rendered, hidden when not in use) */}
      <video
        ref={videoRef}
        playsInline
        muted
        className={`absolute inset-0 w-full h-full object-cover ${phase === 'request' || phase === 'saving' || capturedImage ? 'opacity-0' : 'opacity-100'}`}
      />

      {/* Captured image preview */}
      {capturedImage && (
        <img src={capturedImage} alt="AR capture" className="absolute inset-0 w-full h-full object-cover" />
      )}

      {/* == PHASE: REQUEST == */}
      {phase === 'request' && (
        <div className="flex flex-col items-center justify-center flex-1 p-6 text-center bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950">
          <div className="text-6xl mb-4 float-anim">{content?.emoji || '🔮'}</div>
          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-500/40 rounded-full px-4 py-1.5 mb-4">
            <span className="text-amber-400 text-xs font-bold">✦ AR DISPONÍVEL</span>
          </div>
          <h2 className="text-white font-black text-2xl mb-2 leading-tight">{content?.title || poi.name}</h2>
          <p className="text-gray-400 text-sm mb-6 max-w-xs leading-relaxed">{content?.description}</p>

          {content?.facts && (
            <div className="grid grid-cols-3 gap-3 w-full max-w-xs mb-8">
              {content.facts.map((f) => (
                <div key={f.label} className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <p className="text-white font-bold text-xs leading-tight">{f.value}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{f.label}</p>
                </div>
              ))}
            </div>
          )}

          {error && <p className="text-red-400 text-sm mb-4 bg-red-500/10 rounded-xl p-3">{error}</p>}

          <button
            onClick={startCamera}
            className="w-full max-w-xs py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black rounded-2xl text-sm flex items-center justify-center gap-2 hover:brightness-110 transition-all glow-gold"
          >
            <Camera className="w-5 h-5" /> Ativar Câmera AR
          </button>
          <button onClick={onClose} className="mt-3 text-gray-600 text-sm hover:text-gray-400 transition-colors">Cancelar</button>
        </div>
      )}

      {/* == PHASE: CAMERA (loading) == */}
      {phase === 'camera' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-amber-400 animate-spin" />
        </div>
      )}

      {/* == PHASE: SCANNING == */}
      {phase === 'scanning' && (
        <div className="absolute inset-0">
          {/* Corner brackets */}
          {['top-8 left-8', 'top-8 right-8', 'bottom-8 left-8', 'bottom-8 right-8'].map((pos, i) => (
            <div key={i} className={`absolute ${pos} w-10 h-10 border-2 border-amber-400 ${
              i === 0 ? 'border-r-0 border-b-0 rounded-tl-lg' :
              i === 1 ? 'border-l-0 border-b-0 rounded-tr-lg' :
              i === 2 ? 'border-r-0 border-t-0 rounded-bl-lg' :
                        'border-l-0 border-t-0 rounded-br-lg'
            }`} />
          ))}

          {/* Scan line */}
          <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent scan-line opacity-80" />

          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: 'linear-gradient(#F59E0B 1px, transparent 1px), linear-gradient(90deg, #F59E0B 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }} />

          {/* Progress bar */}
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <div className="bg-black/60 backdrop-blur rounded-2xl p-4 border border-white/10">
              <div className="flex items-center justify-between mb-2">
                <p className="text-amber-400 font-bold text-sm">🔍 Detectando {poi.name}...</p>
                <span className="text-amber-400 font-black text-sm">{Math.round(scanProgress)}%</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>
              <p className="text-gray-500 text-xs mt-2 text-center">Aponte para o local e aguarde...</p>
            </div>
          </div>

          {/* Close */}
          <button onClick={onClose} className="absolute top-4 right-4 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
      )}

      {/* == PHASE: DETECTED == */}
      {phase === 'detected' && (
        <div className="absolute inset-0">
          {/* Pulse rings */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="pulse-ring absolute w-20 h-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-400" />
            <div className="pulse-ring absolute w-20 h-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-400" style={{ animationDelay: '0.5s' }} />
          </div>

          {/* Floating particles */}
          {particles.map((p) => (
            <ARParticle key={p.id} color={content?.color || '#F59E0B'} x={p.x} y={p.y} delay={p.delay} />
          ))}

          {/* AR Info Card (top) */}
          <div className="absolute top-0 left-0 right-0 p-4">
            <div className={`bg-gradient-to-r ${TYPE_COLORS[content?.type] || 'from-amber-500/80 to-amber-600/80'} backdrop-blur-md rounded-2xl p-4 border border-white/20`}>
              <div className="flex items-center gap-3">
                <span className="text-3xl">{content?.emoji}</span>
                <div>
                  <p className="text-white font-black text-base leading-tight">{content?.title}</p>
                  <p className="text-white/80 text-xs">{content?.description}</p>
                </div>
              </div>
              {content?.facts && (
                <div className="flex gap-3 mt-3">
                  {content.facts.map((f) => (
                    <div key={f.label} className="bg-black/30 rounded-lg px-2.5 py-1.5 text-center flex-1">
                      <p className="text-white font-bold text-xs">{f.value}</p>
                      <p className="text-white/60 text-xs">{f.label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Token badge */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-amber-500/90 backdrop-blur rounded-full px-4 py-2 flex items-center gap-1.5 ar-glow">
            <Zap className="w-4 h-4 text-black" />
            <span className="text-black font-black text-sm">+{poi.tokens} BSB</span>
          </div>

          {/* Bottom actions */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="bg-black/70 backdrop-blur-md rounded-3xl p-4 border border-white/10 space-y-3">
              <p className="text-emerald-400 font-bold text-sm text-center flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Local detectado com sucesso!
              </p>
              <button
                onClick={captureARPhoto}
                className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2 hover:brightness-110 transition-all glow-gold"
              >
                <Camera className="w-5 h-5" /> Capturar Foto AR + Check-in
              </button>
              <button
                onClick={saveCheckIn}
                className="w-full py-3 bg-white/10 text-white font-bold text-sm rounded-2xl hover:bg-white/15 transition-all"
              >
                Fazer Check-in sem foto
              </button>
            </div>
          </div>

          <button onClick={onClose} className="absolute top-[calc(1rem+9rem)] right-4 w-9 h-9 bg-black/50 rounded-full flex items-center justify-center">
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
      )}

      {/* == PHASE: CAPTURED == */}
      {phase === 'captured' && (
        <div className="absolute inset-0">
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="bg-black/80 backdrop-blur-md rounded-3xl p-5 border border-white/10 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <p className="text-white font-black">Foto AR capturada!</p>
              </div>
              <button
                onClick={saveCheckIn}
                className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2 hover:brightness-110 transition-all"
              >
                <Zap className="w-4 h-4" /> Confirmar Check-in (+{poi.tokens} BSB)
              </button>
              <button
                onClick={() => { setCapturedImage(null); setPhase('detected'); }}
                className="w-full py-3 bg-white/10 text-gray-300 font-semibold text-sm rounded-2xl flex items-center justify-center gap-2 hover:bg-white/15 transition-all"
              >
                <RefreshCw className="w-4 h-4" /> Tirar novamente
              </button>
            </div>
          </div>
          <button onClick={onClose} className="absolute top-4 right-4 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
      )}

      {/* == PHASE: SAVING == */}
      {phase === 'saving' && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-12 h-12 text-amber-400 animate-spin" />
          <p className="text-white font-bold">Salvando check-in AR...</p>
        </div>
      )}
    </div>
  );
}