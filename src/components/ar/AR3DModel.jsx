import React, { useEffect, useRef } from 'react';

// CSS-based 3D animated models for each POI type
// Uses CSS transforms + animations to simulate 3D depth without WebGL

const MODELS = {
  historical: {
    render: (color) => (
      <div className="relative w-32 h-32 flex items-center justify-center" style={{ perspective: '400px' }}>
        {/* Rotating column */}
        <div style={{ transformStyle: 'preserve-3d', animation: 'spin3d 6s linear infinite' }}>
          <div style={{
            width: 60, height: 80,
            background: `linear-gradient(135deg, ${color}CC, ${color}44)`,
            border: `2px solid ${color}`,
            borderRadius: 4,
            boxShadow: `0 0 30px ${color}66, inset 0 0 20px ${color}22`,
            transform: 'rotateY(0deg)',
          }} />
        </div>
        {/* Glow orb */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div style={{
            width: 20, height: 20, borderRadius: '50%',
            background: color,
            boxShadow: `0 0 20px ${color}, 0 0 40px ${color}88`,
            animation: 'pulse-orb 2s ease-in-out infinite',
          }} />
        </div>
      </div>
    ),
  },
  spiritual: {
    render: (color) => (
      <div className="relative w-32 h-32 flex items-center justify-center">
        {[0, 60, 120, 180, 240, 300].map((deg, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: 8, height: 50,
            background: `linear-gradient(to top, transparent, ${color})`,
            borderRadius: 4,
            transform: `rotate(${deg}deg) translateY(-20px)`,
            animation: `ray-pulse 2s ease-in-out ${i * 0.33}s infinite`,
            opacity: 0.8,
          }} />
        ))}
        <div style={{
          width: 40, height: 40, borderRadius: '50%',
          background: `radial-gradient(circle, white, ${color})`,
          boxShadow: `0 0 30px ${color}, 0 0 60px ${color}88`,
          animation: 'pulse-orb 1.5s ease-in-out infinite',
        }} />
      </div>
    ),
  },
  nature: {
    render: (color) => (
      <div className="relative w-32 h-32 flex items-center justify-center">
        {/* Tree-like structure */}
        {[0, 1, 2].map((i) => (
          <div key={i} style={{
            position: 'absolute',
            width: (3 - i) * 28, height: (3 - i) * 18,
            background: `${color}${['FF', 'BB', '88'][i]}`,
            borderRadius: '50% 50% 40% 40%',
            bottom: i * 14,
            boxShadow: `0 0 ${10 + i * 5}px ${color}66`,
            animation: `float-leaf ${2 + i * 0.5}s ease-in-out infinite`,
          }} />
        ))}
        <div style={{
          position: 'absolute', bottom: 0,
          width: 10, height: 20,
          background: '#92400e',
          borderRadius: 2,
        }} />
      </div>
    ),
  },
  innovation: {
    render: (color) => (
      <div className="relative w-32 h-32 flex items-center justify-center">
        {/* Circuit-board style */}
        <div style={{
          width: 64, height: 64,
          border: `2px solid ${color}`,
          borderRadius: 8,
          background: `${color}11`,
          boxShadow: `0 0 20px ${color}66`,
          animation: 'spin3d 8s linear infinite',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            width: 24, height: 24,
            borderRadius: '50%',
            background: color,
            boxShadow: `0 0 15px ${color}`,
            animation: 'pulse-orb 1s ease-in-out infinite',
          }} />
        </div>
        {[0, 90, 180, 270].map((deg, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: 2, height: 20,
            background: color,
            transform: `rotate(${deg}deg) translateY(-44px)`,
            opacity: 0.7,
          }} />
        ))}
      </div>
    ),
  },
  sdg: {
    render: (color) => (
      <div className="relative w-32 h-32 flex items-center justify-center">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{
            position: 'absolute',
            width: 16, height: 16, borderRadius: '50%',
            background: [color, '#10B981', '#F59E0B', '#8B5CF6'][i],
            boxShadow: `0 0 12px ${[color, '#10B981', '#F59E0B', '#8B5CF6'][i]}`,
            left: [20, 76, 20, 76][i], top: [20, 20, 76, 76][i],
            animation: `orbit-dot ${2 + i * 0.3}s ease-in-out ${i * 0.5}s infinite alternate`,
          }} />
        ))}
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: `radial-gradient(circle, white, ${color})`,
          boxShadow: `0 0 20px ${color}`,
        }} />
      </div>
    ),
  },
  culture: {
    render: (color) => (
      <div className="relative w-32 h-32 flex items-center justify-center">
        {/* Art palette effect */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: 12, height: 12, borderRadius: '50%',
            background: ['#F59E0B', '#8B5CF6', '#10B981', '#3B82F6', '#EF4444', '#F97316', '#14B8A6', '#EC4899'][i],
            transform: `rotate(${deg}deg) translateX(40px)`,
            boxShadow: `0 0 8px currentColor`,
            animation: `orbit-dot ${3}s linear ${i * 0.37}s infinite`,
          }} />
        ))}
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          background: `conic-gradient(${color}, #8B5CF6, #10B981, ${color})`,
          animation: 'spin3d 4s linear infinite',
        }} />
      </div>
    ),
  },
};

export default function AR3DModel({ type, color }) {
  const model = MODELS[type] || MODELS.historical;
  return (
    <>
      <style>{`
        @keyframes spin3d { 0% { transform: rotateY(0deg); } 100% { transform: rotateY(360deg); } }
        @keyframes pulse-orb { 0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.3); opacity: 0.8; } }
        @keyframes float-leaf { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes ray-pulse { 0%,100% { opacity: 0.4; } 50% { opacity: 1; } }
        @keyframes orbit-dot { 0% { transform: rotate(var(--deg)) translateX(40px) scale(1); } 100% { transform: rotate(calc(var(--deg) + 360deg)) translateX(40px) scale(1.3); } }
      `}</style>
      {model.render(color)}
    </>
  );
}