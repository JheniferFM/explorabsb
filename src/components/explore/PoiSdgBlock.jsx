import React, { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen, Zap, CheckCircle2, XCircle } from 'lucide-react';

const SDG_CONTENT = {
  8: {
    icon: '💼',
    color: 'rose',
    gradient: 'from-rose-900/40 to-rose-800/20',
    border: 'border-rose-500/30',
    title: 'ODS 8 — Trabalho Decente e Crescimento Econômico',
    tagline: 'Por que importa para Brasília?',
    summary: 'Brasília concentra grande parte do funcionalismo público e do empreendedorismo do Centro-Oeste. O ODS 8 busca garantir empregos dignos, salários justos e crescimento econômico sustentável — desafios reais no DF, onde convivem servidores, trabalhadores informais e empreendedores.',
    facts: [
      { value: '~3,3mi', label: 'hab. no DF' },
      { value: '12%', label: 'desemprego DF' },
      { value: '8ª', label: 'economia do BR' },
    ],
    quizzes: [
      {
        id: 'sdg8-q1',
        question: 'O que o ODS 8 defende como prioridade no mercado de trabalho?',
        options: ['Automação total', 'Trabalho decente e renda justa', 'Redução de impostos', 'Aumento de exportações'],
        correct: 1,
        tokens: 5,
      },
      {
        id: 'sdg8-q2',
        question: 'Qual meta do ODS 8 é mais relevante para Brasília?',
        options: ['Pesca sustentável', 'Turismo responsável e geração de empregos', 'Energia solar', 'Desmatamento zero'],
        correct: 1,
        tokens: 5,
      },
      {
        id: 'sdg8-q3',
        question: 'O que é "trabalho decente" segundo a OIT (Organização Internacional do Trabalho)?',
        options: [
          'Qualquer emprego com carteira assinada',
          'Trabalho produtivo com direitos, seguridade social e diálogo',
          'Emprego público com estabilidade',
          'Trabalho remoto com alta remuneração',
        ],
        correct: 1,
        tokens: 5,
      },
    ],
  },
  12: {
    icon: '♻️',
    color: 'amber',
    gradient: 'from-amber-900/40 to-amber-800/20',
    border: 'border-amber-500/30',
    title: 'ODS 12 — Consumo e Produção Responsáveis',
    tagline: 'Por que importa para Brasília?',
    summary: 'Brasília é uma das cidades que mais consomem per capita no Brasil. O ODS 12 propõe repensar como produzimos e consumimos — menos desperdício, mais reciclagem, escolhas conscientes. O cerrado, bioma que abraça a capital, depende diretamente dessas mudanças.',
    facts: [
      { value: '2x', label: 'consumo per capita vs BR' },
      { value: '30%', label: 'resíduos recicláveis no DF' },
      { value: '~60', label: 'feiras orgânicas no DF' },
    ],
    quizzes: [
      {
        id: 'sdg12-q1',
        question: 'O que o ODS 12 busca reduzir principalmente?',
        options: ['Desemprego', 'Desperdício e impacto ambiental do consumo', 'Desigualdade de renda', 'Emissão de carbono industrial'],
        correct: 1,
        tokens: 5,
      },
      {
        id: 'sdg12-q2',
        question: 'Qual prática é diretamente incentivada pelo ODS 12?',
        options: ['Descarte irregular de lixo', 'Coleta seletiva e reciclagem', 'Consumo de produtos importados', 'Queima de resíduos'],
        correct: 1,
        tokens: 5,
      },
      {
        id: 'sdg12-q3',
        question: 'O cerrado ocupa qual percentual do território do DF?',
        options: ['20%', '40%', '~60%', '80%'],
        correct: 2,
        tokens: 5,
      },
    ],
  },
};

const ANSWERED_KEY = 'bsb_sdg_quiz_answered';
function getAnswered() { try { return JSON.parse(localStorage.getItem(ANSWERED_KEY) || '[]'); } catch { return []; } }

export default function PoiSdgBlock({ sdg, onTokensEarned }) {
  const content = SDG_CONTENT[sdg];
  if (!content) return null;

  const [expanded, setExpanded] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(getAnswered);
  const [earnedThisSession, setEarnedThisSession] = useState(0);
  const [done, setDone] = useState(false);

  const c = content.color;
  const colorMap = {
    rose: { bg: 'bg-rose-500/10', border: 'border-rose-500/30', text: 'text-rose-400', btn: 'bg-rose-500/20 border-rose-500/40 text-rose-300 hover:bg-rose-500/30', correct: 'bg-rose-500/30 border-rose-400', wrong: 'bg-red-900/30 border-red-500/40' },
    amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400', btn: 'bg-amber-500/20 border-amber-500/40 text-amber-300 hover:bg-amber-500/30', correct: 'bg-amber-500/30 border-amber-400', wrong: 'bg-red-900/30 border-red-500/40' },
  }[c];

  const quizzes = content.quizzes.filter(q => !answered.includes(q.id));

  const handleSelect = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    const q = quizzes[currentQ];
    if (idx === q.correct) {
      const newAnswered = [...answered, q.id];
      localStorage.setItem(ANSWERED_KEY, JSON.stringify(newAnswered));
      setAnswered(newAnswered);
      const earned = earnedThisSession + q.tokens;
      setEarnedThisSession(earned);
      onTokensEarned?.(q.tokens);
    }
  };

  const handleNext = () => {
    if (currentQ + 1 >= quizzes.length) {
      setDone(true);
    } else {
      setCurrentQ(prev => prev + 1);
      setSelected(null);
    }
  };

  const q = quizzes[currentQ];

  return (
    <div className={`rounded-2xl border bg-gradient-to-br ${content.gradient} ${content.border} overflow-hidden`}>
      {/* Header */}
      <button
        className="w-full flex items-center gap-3 p-4 text-left"
        onClick={() => setExpanded(v => !v)}
      >
        <span className="text-2xl">{content.icon}</span>
        <div className="flex-1 min-w-0">
          <p className={`text-xs font-black uppercase tracking-wider ${colorMap.text}`}>Conteúdo ODS</p>
          <p className="text-white font-bold text-sm leading-tight truncate">{content.title}</p>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-500 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0" />}
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          {/* Explanation */}
          <div>
            <p className={`text-xs font-bold uppercase tracking-wider mb-1.5 ${colorMap.text}`}>{content.tagline}</p>
            <p className="text-gray-300 text-sm leading-relaxed">{content.summary}</p>
            <div className="flex gap-3 mt-3">
              {content.facts.map(f => (
                <div key={f.label} className={`flex-1 rounded-xl p-2.5 text-center ${colorMap.bg} border ${colorMap.border}`}>
                  <p className={`font-black text-sm ${colorMap.text}`}>{f.value}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{f.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quiz section */}
          <div className={`rounded-xl border ${colorMap.border} ${colorMap.bg} p-3`}>
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className={`w-3.5 h-3.5 ${colorMap.text}`} />
              <span className={`text-xs font-black uppercase tracking-wider ${colorMap.text}`}>Quiz ODS · +5 BSB por acerto</span>
            </div>

            {!quizStarted && quizzes.length > 0 && (
              <button
                onClick={() => setQuizStarted(true)}
                className={`w-full py-2.5 rounded-xl border text-xs font-bold transition-all ${colorMap.btn}`}
              >
                Responder Quiz ({quizzes.length} {quizzes.length === 1 ? 'pergunta' : 'perguntas'})
              </button>
            )}

            {!quizStarted && quizzes.length === 0 && (
              <div className={`flex items-center gap-2 text-xs font-semibold ${colorMap.text}`}>
                <CheckCircle2 className="w-4 h-4" /> Todas as perguntas respondidas!
              </div>
            )}

            {quizStarted && !done && q && (
              <div className="space-y-2">
                <p className="text-white text-sm font-semibold leading-snug">{q.question}</p>
                <div className="space-y-1.5">
                  {q.options.map((opt, i) => {
                    let cls = 'bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10';
                    if (selected !== null) {
                      if (i === q.correct) cls = `border-2 ${colorMap.correct} text-white font-bold`;
                      else if (i === selected && i !== q.correct) cls = `border-2 ${colorMap.wrong} text-red-300`;
                      else cls = 'bg-white/5 border border-white/5 text-gray-600';
                    }
                    return (
                      <button
                        key={i}
                        onClick={() => handleSelect(i)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all ${cls} flex items-center justify-between gap-2`}
                      >
                        <span>{opt}</span>
                        {selected !== null && i === q.correct && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
                        {selected !== null && i === selected && i !== q.correct && <XCircle className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {selected !== null && (
                  <div className="space-y-2 pt-1">
                    {selected === q.correct ? (
                      <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold">
                        <Zap className="w-3.5 h-3.5" /> +{q.tokens} BSB ganhos!
                      </div>
                    ) : (
                      <p className="text-xs text-red-400">Resposta incorreta. Tente a próxima!</p>
                    )}
                    <button
                      onClick={handleNext}
                      className={`w-full py-2 rounded-xl border text-xs font-bold transition-all ${colorMap.btn}`}
                    >
                      {currentQ + 1 >= quizzes.length ? 'Finalizar' : 'Próxima →'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {done && (
              <div className="text-center space-y-1">
                <div className="text-2xl">🎉</div>
                <p className="text-white font-black text-sm">Quiz concluído!</p>
                {earnedThisSession > 0 && (
                  <div className={`flex items-center justify-center gap-1.5 text-xs font-bold ${colorMap.text}`}>
                    <Zap className="w-3.5 h-3.5" /> +{earnedThisSession} BSB ganhos nesta sessão
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}