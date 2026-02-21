import React, { useState } from 'react';
import { Zap, CheckCircle2, XCircle, HelpCircle, ChevronRight } from 'lucide-react';

export default function PoiQuiz({ questions, onTokensEarned }) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [done, setDone] = useState(false);
  const [totalEarned, setTotalEarned] = useState(0);
  const [open, setOpen] = useState(false);

  if (!questions || questions.length === 0) return null;

  const q = questions[current];

  const handleSelect = (idx) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    if (idx === q.correct) {
      const earned = q.tokens;
      setTotalEarned((t) => t + earned);
      onTokensEarned?.(earned);
    }
  };

  const handleNext = () => {
    if (current + 1 >= questions.length) {
      setDone(true);
    } else {
      setCurrent((c) => c + 1);
      setSelected(null);
      setAnswered(false);
    }
  };

  const handleRestart = () => {
    setCurrent(0);
    setSelected(null);
    setAnswered(false);
    setDone(false);
    setTotalEarned(0);
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-between bg-violet-500/10 hover:bg-violet-500/15 border border-violet-500/25 rounded-2xl p-3.5 transition-all group"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-500/20 flex items-center justify-center text-base">🧩</div>
          <div className="text-left">
            <p className="text-white font-bold text-sm">Quiz Rápido</p>
            <p className="text-gray-500 text-xs">{questions.length} pergunta{questions.length > 1 ? 's' : ''} · Ganhe tokens extras</p>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-violet-500/20 border border-violet-500/30 rounded-full px-2.5 py-1">
          <Zap className="w-3 h-3 text-violet-300" />
          <span className="text-violet-300 text-xs font-bold">+{questions.reduce((s, q) => s + q.tokens, 0)} BSB</span>
        </div>
      </button>
    );
  }

  if (done) {
    return (
      <div className="bg-violet-500/10 border border-violet-500/25 rounded-2xl p-4 text-center">
        <div className="text-3xl mb-2">🎉</div>
        <p className="text-white font-black text-base mb-1">Quiz Completo!</p>
        {totalEarned > 0 ? (
          <p className="text-violet-300 text-sm mb-3">Você ganhou <span className="font-black text-amber-400">+{totalEarned} BSB</span> de bônus!</p>
        ) : (
          <p className="text-gray-400 text-sm mb-3">Tente novamente para ganhar tokens!</p>
        )}
        <button onClick={handleRestart} className="text-xs text-gray-500 hover:text-violet-400 transition-colors underline">
          Refazer quiz
        </button>
      </div>
    );
  }

  return (
    <div className="bg-violet-500/10 border border-violet-500/25 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-base">🧩</span>
          <span className="text-violet-300 font-bold text-xs uppercase tracking-wider">Quiz Rápido</span>
        </div>
        <span className="text-gray-500 text-xs">{current + 1}/{questions.length}</span>
      </div>

      <p className="text-white font-semibold text-sm leading-snug">{q.question}</p>

      <div className="space-y-2">
        {q.options.map((opt, idx) => {
          let style = 'bg-gray-800 border-white/10 text-gray-300 hover:border-violet-500/40 hover:text-white';
          if (answered) {
            if (idx === q.correct) style = 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300';
            else if (idx === selected && idx !== q.correct) style = 'bg-red-500/20 border-red-500/40 text-red-300';
            else style = 'bg-gray-800/50 border-white/5 text-gray-600';
          }
          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              disabled={answered}
              className={`w-full text-left flex items-center gap-2.5 border rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${style}`}
            >
              {answered && idx === q.correct && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
              {answered && idx === selected && idx !== q.correct && <XCircle className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />}
              {(!answered || (idx !== q.correct && idx !== selected)) && <div className="w-3.5 h-3.5 flex-shrink-0" />}
              {opt}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="flex items-center justify-between pt-1">
          <p className={`text-xs font-bold ${selected === q.correct ? 'text-emerald-400' : 'text-red-400'}`}>
            {selected === q.correct ? `✅ Correto! +${q.tokens} BSB` : '❌ Resposta errada'}
          </p>
          <button
            onClick={handleNext}
            className="flex items-center gap-1 text-xs text-violet-400 font-bold hover:text-violet-300 transition-colors"
          >
            {current + 1 < questions.length ? 'Próxima' : 'Ver resultado'}
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}