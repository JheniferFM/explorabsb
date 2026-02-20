import { POIS } from '../shared/poisData';

// Retorna a semana ISO atual como string "YYYY-Www"
function currentWeekKey() {
  const now = new Date();
  const jan1 = new Date(now.getFullYear(), 0, 1);
  const week = Math.ceil(((now - jan1) / 86400000 + jan1.getDay() + 1) / 7);
  return `${now.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

// Retorna o mês atual como string "YYYY-MM"
function currentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export const WEEKLY_CHALLENGES = [
  {
    id: 'week-checkin-3',
    period: 'weekly',
    title: 'Explorador da Semana',
    description: 'Faça 3 check-ins durante esta semana.',
    icon: '🗺️',
    reward: 150,
    target: 3,
    evaluate: (checkIns, claimed, weekKey) => {
      const weekStart = getWeekStart();
      return checkIns.filter(c => new Date(c.created_date) >= weekStart).length;
    },
  },
  {
    id: 'week-natural',
    period: 'weekly',
    title: 'Filho do Cerrado',
    description: 'Visite 2 pontos do Eixo Natural nesta semana.',
    icon: '🌿',
    reward: 200,
    target: 2,
    evaluate: (checkIns) => {
      const weekStart = getWeekStart();
      return checkIns.filter(c => c.poi_axis === 'natural' && new Date(c.created_date) >= weekStart).length;
    },
  },
  {
    id: 'week-sdg12',
    period: 'weekly',
    title: 'Consumo Consciente',
    description: 'Visite 1 ponto ODS 12 durante esta semana.',
    icon: '♻️',
    reward: 180,
    target: 1,
    evaluate: (checkIns) => {
      const weekStart = getWeekStart();
      const sdg12Ids = new Set(POIS.filter(p => p.sdg === 12).map(p => p.id));
      return checkIns.filter(c => sdg12Ids.has(c.poi_id) && new Date(c.created_date) >= weekStart).length;
    },
  },
];

export const MONTHLY_CHALLENGES = [
  {
    id: 'month-explorer10',
    period: 'monthly',
    title: 'Grande Explorador',
    description: 'Acumule 10 check-ins neste mês.',
    icon: '🏅',
    reward: 500,
    target: 10,
    evaluate: (checkIns) => {
      const monthStart = getMonthStart();
      return checkIns.filter(c => new Date(c.created_date) >= monthStart).length;
    },
  },
  {
    id: 'month-sdg8',
    period: 'monthly',
    title: 'Campeão ODS 8',
    description: 'Visite todos os pontos com ODS 8 neste mês.',
    icon: '💼',
    reward: 600,
    target: POIS.filter(p => p.sdg === 8).length,
    evaluate: (checkIns) => {
      const monthStart = getMonthStart();
      const sdg8Ids = new Set(POIS.filter(p => p.sdg === 8).map(p => p.id));
      const visited = new Set(checkIns.filter(c => new Date(c.created_date) >= monthStart).map(c => c.poi_id));
      return [...sdg8Ids].filter(id => visited.has(id)).length;
    },
  },
  {
    id: 'month-all-axes',
    period: 'monthly',
    title: 'Brasiliense Completo',
    description: 'Explore pelo menos 1 ponto de cada eixo temático.',
    icon: '🌟',
    reward: 700,
    target: 5,
    evaluate: (checkIns) => {
      const monthStart = getMonthStart();
      const recent = checkIns.filter(c => new Date(c.created_date) >= monthStart);
      const axes = new Set(recent.map(c => c.poi_axis).filter(Boolean));
      return axes.size;
    },
  },
  {
    id: 'month-media-rich',
    period: 'monthly',
    title: 'Documentarista BSB',
    description: 'Use todos os tipos de mídia (texto, foto, vídeo, áudio) este mês.',
    icon: '🎬',
    reward: 400,
    target: 4,
    evaluate: (checkIns) => {
      const monthStart = getMonthStart();
      const types = new Set(checkIns.filter(c => new Date(c.created_date) >= monthStart).flatMap(c => c.media_types || []));
      return types.size;
    },
  },
];

export function getWeekStart() {
  const now = new Date();
  const day = now.getDay(); // 0=Sun
  const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday
  const mon = new Date(now.setDate(diff));
  mon.setHours(0, 0, 0, 0);
  return mon;
}

export function getMonthStart() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

export function getWeekEnd() {
  const start = getWeekStart();
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

export function getMonthEnd() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
}

export function formatTimeLeft(endDate) {
  const diff = endDate - new Date();
  if (diff <= 0) return 'Encerrado';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return `${days}d ${hours}h restantes`;
  return `${hours}h restantes`;
}