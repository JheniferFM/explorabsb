import React, { useState } from 'react';
import { X, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function SuggestPartnerModal({ onClose }) {
  const [form, setForm] = useState({ business_name: '', business_type: '', description: '', address: '', contact: '', sdg: '', reason: '' });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.business_name || !form.description) return;
    setLoading(true);
    await base44.entities.PartnerSuggestion.create({
      ...form,
      sdg: form.sdg ? Number(form.sdg) : null,
      status: 'pending',
    });
    setLoading(false);
    setDone(true);
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-sm flex items-end justify-center p-4">
      <div className="w-full max-w-md card-glass rounded-3xl border border-white/10 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-5 bg-gradient-to-r from-teal-600 to-emerald-600 relative flex-shrink-0">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-black/30 hover:bg-black/50 transition-colors">
            <X className="w-4 h-4 text-white" />
          </button>
          <div className="text-2xl mb-2">🤝</div>
          <h2 className="text-white font-black text-xl">Sugerir Parceiro</h2>
          <p className="text-white/70 text-xs mt-1">Indique um negócio local alinhado com os ODS 8 e 12</p>
        </div>

        {done ? (
          <div className="p-8 text-center flex-1 flex flex-col items-center justify-center">
            <div className="text-6xl mb-3 float-anim">🎉</div>
            <h3 className="text-white font-black text-xl mb-2">Sugestão Enviada!</h3>
            <p className="text-gray-400 text-sm mb-6">Nossa equipe avaliará a sugestão em breve. Obrigado por fortalecer a rede de parceiros do Explora BSB!</p>
            <button onClick={onClose} className="px-8 py-3 bg-teal-600 text-white font-bold rounded-2xl hover:bg-teal-500 transition-colors">
              Fechar
            </button>
          </div>
        ) : (
          <div className="overflow-y-auto flex-1 p-5 space-y-4">
            <div>
              <label className="text-gray-400 text-xs font-semibold block mb-1.5">Nome do Negócio *</label>
              <input
                value={form.business_name}
                onChange={e => set('business_name', e.target.value)}
                placeholder="Ex: Restaurante Cerrado Vivo"
                className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-teal-500/50 transition-colors"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs font-semibold block mb-1.5">Tipo de Negócio</label>
              <input
                value={form.business_type}
                onChange={e => set('business_type', e.target.value)}
                placeholder="Ex: Restaurante, Loja, ONG, Cooperativa..."
                className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-teal-500/50 transition-colors"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs font-semibold block mb-1.5">Descrição *</label>
              <textarea
                value={form.description}
                onChange={e => set('description', e.target.value)}
                placeholder="Conte sobre o negócio, o que fazem, seus valores..."
                rows={3}
                className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 resize-none focus:outline-none focus:border-teal-500/50 transition-colors"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs font-semibold block mb-1.5">Endereço / Região</label>
              <input
                value={form.address}
                onChange={e => set('address', e.target.value)}
                placeholder="Ex: Asa Norte, Ceilândia, Taguatinga..."
                className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-teal-500/50 transition-colors"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs font-semibold block mb-1.5">ODS mais alinhado</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: '8', label: '💼 ODS 8', sub: 'Trabalho Decente' },
                  { value: '12', label: '♻️ ODS 12', sub: 'Consumo Responsável' },
                ].map(o => (
                  <button
                    key={o.value}
                    type="button"
                    onClick={() => set('sdg', form.sdg === o.value ? '' : o.value)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      form.sdg === o.value
                        ? 'bg-teal-500/20 border-teal-500/50 text-teal-300'
                        : 'bg-gray-900 border-white/10 text-gray-400 hover:border-white/20'
                    }`}
                  >
                    <p className="font-bold text-sm">{o.label}</p>
                    <p className="text-xs opacity-70">{o.sub}</p>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-gray-400 text-xs font-semibold block mb-1.5">Contato (e-mail ou tel.)</label>
              <input
                value={form.contact}
                onChange={e => set('contact', e.target.value)}
                placeholder="contato@negocio.com ou (61) 99999-9999"
                className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-teal-500/50 transition-colors"
              />
            </div>
            <div>
              <label className="text-gray-400 text-xs font-semibold block mb-1.5">Por que este parceiro?</label>
              <textarea
                value={form.reason}
                onChange={e => set('reason', e.target.value)}
                placeholder="Como este negócio contribui para os ODS e para a comunidade de Brasília?"
                rows={3}
                className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 resize-none focus:outline-none focus:border-teal-500/50 transition-colors"
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading || !form.business_name || !form.description}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-black rounded-2xl disabled:opacity-40 hover:brightness-110 transition-all"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {loading ? 'Enviando...' : 'Enviar Sugestão'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}