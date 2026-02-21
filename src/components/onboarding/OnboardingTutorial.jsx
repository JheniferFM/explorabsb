import React, { useState } from 'react';
import { X, ChevronRight, Map, Zap, CheckCircle2, Star, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const STEPS = [
  {
    emoji: '🗺️',
    title: 'Explore Brasília no Mapa',
    description: 'Encontre pontos de interesse espalhados pela cidade. Cada local tem uma missão especial esperando por você.',
    highlight: 'bg-blue-500/10 border-blue-500/20',
    color: 'text-blue-400',
    icon: Map,
  },
  {
    emoji: '📍',
    title: 'Faça Check-in nos Locais',
    description: 'Chegou ao local? Faça check-in com texto, foto, vídeo ou áudio para registrar sua visita e cumprir a missão.',
    highlight: 'bg-emerald-500/10 border-emerald-500/20',
    color: 'text-emerald-400',
    icon: CheckCircle2,
  },
  {
    emoji: '⚡',
    title: 'Ganhe Tokens BSB',
    description: 'Cada check-in gera tokens BSB. Acumule tokens, suba de nível e troque por recompensas exclusivas de parceiros.',
    highlight: 'bg-amber-500/10 border-amber-500/20',
    color: 'text-amber-400',
    icon: Zap,
  },
  {
    emoji: '🏆',
    title: 'Complete Desafios e Rotas',
    description: 'Siga rotas temáticas pela cidade, complete desafios semanais e compita no ranking de exploradores.',
    highlight: 'bg-violet-500/10 border-violet-500/20',
    color: 'text-violet-400',
    icon: Star,
  },
];

export default function OnboardingTutorial({ onDismiss }) {
  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;
  const current = STEPS[step];

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-end justify-center p-4">
      <div className="w-full max-w-md card-glass rounded-3xl border border-white/10 overflow-hidden">
        {/* Top bar with steps + close */}
        <div className="flex items-center gap-2 px-5 pt-5 pb-3">
          <div className="flex-1 flex gap-1.5">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1 rounded-full flex-1 transition-all duration-300 ${i <= step ? 'bg-amber-400' : 'bg-gray-700'}`}
              />
            ))}
          </div>
          <button
            onClick={onDismiss}
            className="ml-3 w-7 h-7 flex items-center justify-center rounded-full bg-gray-800 hover:bg-gray-700 transition-colors"
          >
            <X className="w-3.5 h-3.5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="px-5 py-4">
          <div className={`w-full rounded-2xl border p-5 mb-4 ${current.highlight} text-center`}>
            <div className="text-6xl mb-3 float-anim">{current.emoji}</div>
            <h2 className="text-white font-black text-xl mb-2 leading-tight">{current.title}</h2>
            <p className="text-gray-300 text-sm leading-relaxed">{current.description}</p>
          </div>

          {/* Step counter */}
          <p className="text-center text-gray-600 text-xs mb-4">
            {step + 1} de {STEPS.length}
          </p>

          {/* Actions */}
          <div className="flex gap-2">
            {!isLast ? (
              <>
                <button
                  onClick={onDismiss}
                  className="flex-1 py-3 text-gray-500 font-semibold text-sm hover:text-gray-300 transition-colors rounded-xl border border-white/5 bg-gray-900"
                >
                  Pular tutorial
                </button>
                <button
                  onClick={() => setStep((s) => s + 1)}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-sm py-3 rounded-xl hover:brightness-110 transition-all"
                >
                  Próximo <ChevronRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Link
                to={createPageUrl('Explore')}
                onClick={onDismiss}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-sm py-3.5 rounded-xl hover:brightness-110 transition-all glow-gold"
              >
                Começar a explorar! <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {isLast && (
            <button
              onClick={onDismiss}
              className="w-full mt-2 py-2 text-gray-600 font-medium text-xs hover:text-gray-400 transition-colors"
            >
              Fechar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}