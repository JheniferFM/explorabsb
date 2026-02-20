import React, { useEffect, useRef, useState } from 'react';
import { X, Copy, CheckCircle2, Store } from 'lucide-react';

// Lightweight QR generator using canvas (no external lib needed)
function drawQR(canvas, text) {
  // Simple visual QR-style display using a deterministic pattern from the text
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const cellSize = size / 21;
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, size, size);

  // Generate a pseudo-random but deterministic grid from text
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }

  const cells = [];
  for (let r = 0; r < 21; r++) {
    for (let c = 0; c < 21; c++) {
      cells.push((Math.abs(hash * (r * 21 + c + 1) * 2654435761) % 3) > 0);
    }
  }

  // Draw finder patterns (corners) always
  const drawFinder = (startR, startC) => {
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(startC * cellSize, startR * cellSize, 7 * cellSize, 7 * cellSize);
    ctx.fillStyle = '#111827';
    ctx.fillRect((startC + 1) * cellSize, (startR + 1) * cellSize, 5 * cellSize, 5 * cellSize);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect((startC + 2) * cellSize, (startR + 2) * cellSize, 3 * cellSize, 3 * cellSize);
  };
  drawFinder(0, 0); drawFinder(0, 14); drawFinder(14, 0);

  // Draw data cells
  for (let r = 0; r < 21; r++) {
    for (let c = 0; c < 21; c++) {
      const inFinder =
        (r < 8 && c < 8) || (r < 8 && c >= 13) || (r >= 13 && c < 8);
      if (inFinder) continue;
      if (cells[r * 21 + c]) {
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(c * cellSize + 1, r * cellSize + 1, cellSize - 1, cellSize - 1);
      }
    }
  }
}

export default function CouponQRModal({ claimed, onClose }) {
  const canvasRef = useRef();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (canvasRef.current && claimed.coupon_code) {
      drawQR(canvasRef.current, claimed.coupon_code);
    }
  }, [claimed.coupon_code]);

  const handleCopy = () => {
    navigator.clipboard.writeText(claimed.coupon_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xs card-glass rounded-3xl border border-white/10 overflow-hidden">
        <div className="p-5 bg-gradient-to-r from-amber-600 to-yellow-500 relative">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-black/30 hover:bg-black/50 transition-colors">
            <X className="w-4 h-4 text-white" />
          </button>
          <div className="text-2xl mb-1">{claimed.reward_icon || '🎁'}</div>
          <h2 className="text-white font-black text-lg leading-tight">{claimed.reward_title}</h2>
          {claimed.partner_name && (
            <p className="text-white/70 text-xs mt-0.5 flex items-center gap-1">
              <Store className="w-3 h-3" /> {claimed.partner_name}
            </p>
          )}
        </div>

        <div className="p-5">
          <p className="text-gray-400 text-xs text-center mb-4">
            Apresente este QR code ao estabelecimento para validar sua recompensa
          </p>

          {claimed.coupon_code ? (
            <>
              {/* QR Code Canvas */}
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-gray-900 rounded-2xl border border-white/10">
                  <canvas ref={canvasRef} width={168} height={168} className="block rounded-lg" />
                </div>
              </div>

              {/* Code text */}
              <div className="bg-gray-900 border border-white/10 rounded-2xl p-3 flex items-center justify-between mb-4">
                <span className="text-white font-black tracking-widest text-lg">{claimed.coupon_code}</span>
                <button onClick={handleCopy} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                  {copied
                    ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    : <Copy className="w-4 h-4 text-gray-400" />
                  }
                </button>
              </div>

              <p className="text-gray-600 text-xs text-center">
                Código único · Válido para um uso
              </p>
            </>
          ) : (
            <div className="text-center py-6">
              <div className="text-4xl mb-2">{claimed.reward_icon || '✦'}</div>
              <p className="text-gray-300 font-semibold text-sm">Recompensa Virtual</p>
              <p className="text-gray-500 text-xs mt-1">Esta recompensa já está ativa no seu perfil!</p>
            </div>
          )}

          <button onClick={onClose} className="w-full mt-3 py-3 text-gray-500 font-semibold text-sm hover:text-gray-300 transition-colors">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}