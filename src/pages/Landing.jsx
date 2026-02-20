import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const BSB_IMG = 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69989d224cb7d6390e709599/d840dbb27_FotoBrasilia.jpg';

export default function Landing() {
  const [clicked, setClicked] = useState(false);
  const navigate = useNavigate();

  const handleEnter = () => {
    setClicked(true);
    setTimeout(() => {
      navigate(createPageUrl('Home'));
    }, 900);
  };

  return (
    <div
      onClick={handleEnter}
      style={{ cursor: 'none' }}
      className="fixed inset-0 overflow-hidden select-none"
    >
      {/* Background image */}
      <div
        className={`absolute inset-0 transition-all duration-700 ${clicked ? 'scale-110 opacity-40' : 'scale-100 opacity-100'}`}
        style={{
          backgroundImage: `url(${BSB_IMG})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Dark gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/80" />

      {/* Content */}
      <div className={`absolute inset-0 flex flex-col items-center justify-end pb-24 px-6 transition-all duration-700 ${clicked ? 'opacity-0 translate-y-6' : 'opacity-100 translate-y-0'}`}>
        <div className="text-center space-y-5">
          {/* Logo pill */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-5 py-2">
            <span className="text-amber-400 font-black text-sm tracking-widest uppercase">Explora BSB</span>
          </div>

          {/* Main text */}
          <h1 className="text-white font-black text-4xl leading-tight drop-shadow-xl">
            Brasília é o<br />
            <span style={{
              background: 'linear-gradient(135deg, #F59E0B, #7C3AED)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              seu tabuleiro
            </span>
          </h1>

          {/* CTA */}
          <div className="flex flex-col items-center gap-3 mt-2">
            <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-base px-10 py-4 rounded-2xl shadow-2xl"
              style={{ boxShadow: '0 0 32px rgba(245,158,11,0.5)' }}
            >
              Inicie a sua aventura aqui
            </div>
            <p className="text-white/50 text-xs tracking-wide">Toque em qualquer lugar para começar</p>
          </div>
        </div>
      </div>

      {/* Animated enter indicator */}
      {!clicked && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 animate-bounce">
          <div className="w-0.5 h-8 bg-gradient-to-b from-white/40 to-transparent rounded-full" />
        </div>
      )}

      {/* Custom emoji cursor */}
      <style>{`
        * { cursor: none !important; }
        .emoji-cursor {
          position: fixed;
          pointer-events: none;
          font-size: 22px;
          transform: translate(-50%, -50%);
          z-index: 9999;
          transition: transform 0.1s ease;
          line-height: 1;
        }
      `}</style>
      <EmojiCursor />
    </div>
  );
}

function EmojiCursor() {
  const [pos, setPos] = React.useState({ x: -100, y: -100 });
  React.useEffect(() => {
    const move = (e) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);
  return (
    <div className="emoji-cursor" style={{ left: pos.x, top: pos.y }}>📱</div>
  );
}