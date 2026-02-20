// Sistema de níveis baseado em tokens ganhos
export const LEVELS = [
  { level: 1, title: 'Curioso',       icon: '🌱', minTokens: 0,    maxTokens: 199,   color: 'text-gray-400',   bg: 'bg-gray-500/10',   border: 'border-gray-500/30',   gradient: 'from-gray-500 to-gray-600' },
  { level: 2, title: 'Explorador',    icon: '🧭', minTokens: 200,  maxTokens: 499,   color: 'text-green-400',  bg: 'bg-green-500/10',  border: 'border-green-500/30',  gradient: 'from-green-500 to-emerald-500' },
  { level: 3, title: 'Descobridor',   icon: '🗺️', minTokens: 500,  maxTokens: 999,   color: 'text-blue-400',   bg: 'bg-blue-500/10',   border: 'border-blue-500/30',   gradient: 'from-blue-500 to-cyan-500' },
  { level: 4, title: 'Desbravador',   icon: '⚡', minTokens: 1000, maxTokens: 1999,  color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/30', gradient: 'from-violet-500 to-purple-500' },
  { level: 5, title: 'Guardião BSB',  icon: '🏆', minTokens: 2000, maxTokens: 3999,  color: 'text-amber-400',  bg: 'bg-amber-500/10',  border: 'border-amber-500/30',  gradient: 'from-amber-500 to-yellow-500' },
  { level: 6, title: 'Embaixador',    icon: '👑', minTokens: 4000, maxTokens: Infinity, color: 'text-pink-400', bg: 'bg-pink-500/10',  border: 'border-pink-500/30',   gradient: 'from-pink-500 to-rose-500' },
];

export function getUserLevel(tokens) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (tokens >= LEVELS[i].minTokens) return LEVELS[i];
  }
  return LEVELS[0];
}

export function getLevelProgress(tokens) {
  const current = getUserLevel(tokens);
  if (current.maxTokens === Infinity) return 100;
  const range = current.maxTokens - current.minTokens;
  const earned = tokens - current.minTokens;
  return Math.min(100, Math.round((earned / range) * 100));
}

export function getNextLevel(tokens) {
  const current = getUserLevel(tokens);
  const idx = LEVELS.findIndex(l => l.level === current.level);
  return idx < LEVELS.length - 1 ? LEVELS[idx + 1] : null;
}