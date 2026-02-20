export const AR_ENABLED_POIS = new Set([
  'congresso-nacional', 'catedral', 'memorial-jk', 'palacio-planalto',
  'parque-nacional', 'jardim-botanico', 'lago-paranoa',
  'biotic', 'feira-organica', 'museu-nacional',
]);

export const AR_CONTENT = {
  'congresso-nacional': {
    type: 'historical',
    title: '1960 — Inauguração de Brasília',
    description: 'Reviva o momento histórico da fundação da capital',
    emoji: '🏛️',
    color: '#F59E0B',
    facts: [
      { label: 'Inauguração', value: '21 Abr 1960' },
      { label: 'Arquiteto', value: 'Oscar Niemeyer' },
      { label: 'UNESCO', value: 'Patrimônio 1987' },
    ],
  },
  'catedral': {
    type: 'spiritual',
    title: 'Catedral de Luz — Niemeyer',
    description: 'Descubra os mistérios arquitetônicos da obra de fé',
    emoji: '✨',
    color: '#8B5CF6',
    facts: [
      { label: 'Inaugurada', value: '1970' },
      { label: 'Pilares', value: '16 de concreto' },
      { label: 'Capacidade', value: '4.000 pessoas' },
    ],
  },
  'memorial-jk': {
    type: 'historical',
    title: 'JK — O Fundador',
    description: 'A visão do presidente dos 1.000 dias',
    emoji: '🌟',
    color: '#3B82F6',
    facts: [
      { label: 'Presidente', value: '1956–1961' },
      { label: 'Meta', value: '50 anos em 5' },
      { label: 'Obra', value: '1.000 dias' },
    ],
  },
  'palacio-planalto': {
    type: 'historical',
    title: 'Sede do Governo Federal',
    description: 'O poder executivo da República em AR',
    emoji: '🦅',
    color: '#10B981',
    facts: [
      { label: 'Arquiteto', value: 'Niemeyer' },
      { label: 'Inauguração', value: '1960' },
      { label: 'Guarda', value: 'Granadeiros' },
    ],
  },
  'parque-nacional': {
    type: 'nature',
    title: 'Cerrado Vivo',
    description: 'Fauna e flora nativa do bioma cerrado em AR',
    emoji: '🌿',
    color: '#10B981',
    facts: [
      { label: 'Bioma', value: 'Cerrado' },
      { label: 'Espécies', value: '+11.000' },
      { label: 'ODS', value: '12 — Sustentável' },
    ],
  },
  'jardim-botanico': {
    type: 'nature',
    title: 'Reserva da Biosfera UNESCO',
    description: 'Biodiversidade do cerrado em nova dimensão',
    emoji: '🌱',
    color: '#22C55E',
    facts: [
      { label: 'UNESCO', value: '1978' },
      { label: 'Área', value: '4.500 ha' },
      { label: 'ODS', value: '12' },
    ],
  },
  'lago-paranoa': {
    type: 'nature',
    title: 'Alma de Brasília',
    description: 'O lago artificial que se tornou identidade da capital',
    emoji: '💧',
    color: '#0EA5E9',
    facts: [
      { label: 'Criado', value: '1959' },
      { label: 'Extensão', value: '48 km' },
      { label: 'Área', value: '38 km²' },
    ],
  },
  'biotic': {
    type: 'innovation',
    title: 'Hub de Inovação BSB',
    description: 'Ecossistema de startups e tecnologia — ODS 8',
    emoji: '💡',
    color: '#3B82F6',
    facts: [
      { label: 'ODS', value: '8 — Trabalho Decente' },
      { label: 'Empresas', value: '+200' },
      { label: 'Foco', value: 'Empregos qualificados' },
    ],
  },
  'feira-organica': {
    type: 'sdg',
    title: 'Consumo Consciente ODS 12',
    description: 'Economia local e produção responsável em ação',
    emoji: '♻️',
    color: '#14B8A6',
    facts: [
      { label: 'ODS', value: '12' },
      { label: 'Modelo', value: 'Economia local' },
      { label: 'Impacto', value: 'Sustentável' },
    ],
  },
  'museu-nacional': {
    type: 'culture',
    title: 'Arte Contemporânea em AR',
    description: 'Acervo brasileiro em nova perspectiva visual',
    emoji: '🎨',
    color: '#8B5CF6',
    facts: [
      { label: 'Tipo', value: 'Contemporânea' },
      { label: 'Acervo', value: '+1.000 obras' },
      { label: 'Arquiteto', value: 'Niemeyer' },
    ],
  },
};