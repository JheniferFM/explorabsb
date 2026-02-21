import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, ChevronDown, ChevronUp } from 'lucide-react';

export default function PoiAudioGuide({ guide }) {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const utterRef = useRef(null);

  if (!guide) return null;

  const speak = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(guide.transcript);
      utter.lang = 'pt-BR';
      utter.rate = 0.95;
      utter.onend = () => { setPlaying(false); setProgress(0); };
      // Simulate progress
      const words = guide.transcript.split(' ').length;
      let word = 0;
      utter.onboundary = () => {
        word++;
        setProgress(Math.round((word / words) * 100));
      };
      utterRef.current = utter;
      window.speechSynthesis.speak(utter);
      setPlaying(true);
    }
  };

  const pause = () => {
    window.speechSynthesis.cancel();
    setPlaying(false);
  };

  useEffect(() => {
    return () => window.speechSynthesis.cancel();
  }, []);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-between bg-teal-500/10 hover:bg-teal-500/15 border border-teal-500/25 rounded-2xl p-3.5 transition-all"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-teal-500/20 flex items-center justify-center text-base">🎧</div>
          <div className="text-left">
            <p className="text-white font-bold text-sm">Áudio Guia</p>
            <p className="text-gray-500 text-xs">Curiosidades e história · {guide.duration}</p>
          </div>
        </div>
        <Volume2 className="w-4 h-4 text-teal-400" />
      </button>
    );
  }

  return (
    <div className="bg-teal-500/10 border border-teal-500/25 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-base">🎧</span>
          <span className="text-teal-300 font-bold text-xs uppercase tracking-wider">Áudio Guia</span>
        </div>
        <span className="text-gray-500 text-xs">{guide.duration}</span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-teal-500 to-cyan-400 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={playing ? pause : speak}
          className="w-10 h-10 rounded-full bg-teal-500/20 border border-teal-500/40 flex items-center justify-center hover:bg-teal-500/30 transition-all"
        >
          {playing
            ? <Pause className="w-4 h-4 text-teal-300" />
            : <Play className="w-4 h-4 text-teal-300 ml-0.5" />
          }
        </button>
        <p className="text-gray-300 text-xs flex-1 leading-snug">
          {playing ? 'Reproduzindo...' : progress > 0 ? 'Pausado' : 'Toque para ouvir as curiosidades'}
        </p>
      </div>

      {/* Transcript toggle */}
      <button
        onClick={() => setShowTranscript((s) => !s)}
        className="flex items-center gap-1 text-xs text-gray-500 hover:text-teal-400 transition-colors"
      >
        {showTranscript ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        {showTranscript ? 'Ocultar transcrição' : 'Ver transcrição'}
      </button>

      {showTranscript && (
        <p className="text-gray-400 text-xs leading-relaxed border-t border-white/5 pt-3">
          {guide.transcript}
        </p>
      )}
    </div>
  );
}