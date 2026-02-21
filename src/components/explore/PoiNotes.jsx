import React, { useState, useEffect } from 'react';
import { StickyNote, Save, Trash2, Edit3, Zap, CheckCircle2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const STORAGE_KEY = 'bsb_poi_notes';
const REWARDED_KEY = 'bsb_poi_notes_rewarded'; // tracks which pois already gave tokens
const MIN_CHARS = 50;
const MAX_CHARS = 200;
const BONUS_TOKENS = 0.5;

function getNotes() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
}
function getRewarded() {
  try { return JSON.parse(localStorage.getItem(REWARDED_KEY) || '[]'); } catch { return []; }
}

export function usePoiNotes() {
  const [notes, setNotes] = useState(getNotes);

  const saveNote = (poiId, text) => {
    setNotes(prev => {
      const next = text.trim() ? { ...prev, [poiId]: text } : (({ [poiId]: _, ...rest }) => rest)(prev);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  return { notes, saveNote };
}

export default function PoiNotes({ poiId, poiName, poiAxis, initialNote, onSave }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(initialNote || '');
  const [tokenAwarded, setTokenAwarded] = useState(false);

  useEffect(() => { setText(initialNote || ''); }, [initialNote]);

  const isEligible = (t) => t.trim().length >= MIN_CHARS && t.trim().length <= MAX_CHARS;

  const handleSave = async () => {
    onSave(text);
    setEditing(false);

    // Award tokens if eligible and not yet rewarded for this POI
    if (isEligible(text)) {
      const rewarded = getRewarded();
      if (!rewarded.includes(poiId)) {
        await base44.entities.CheckIn.create({
            poi_id: poiId,
            poi_name: poiName || poiId,
            poi_axis: poiAxis || 'cultural',
            text_description: `Nota pessoal registrada em ${poiName || poiId}`,
            media_types: ['text'],
            tokens_earned: BONUS_TOKENS,
          });
          const updated = [...rewarded, poiId];
          localStorage.setItem(REWARDED_KEY, JSON.stringify(updated));
          setTokenAwarded(true);
          setTimeout(() => setTokenAwarded(false), 3000);
      }
    }
  };

  const handleDelete = () => {
    setText('');
    onSave('');
    setEditing(false);
  };

  const charCount = text.trim().length;

  if (!editing && !text) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="flex items-center gap-2 text-xs text-gray-500 hover:text-amber-400 transition-colors py-1"
      >
        <StickyNote className="w-3.5 h-3.5" />
        Adicionar nota pessoal
        <span className="text-amber-600 font-bold">+{BONUS_TOKENS} BSB</span>
      </button>
    );
  }

  if (!editing && text) {
    return (
      <div className="space-y-1">
        {tokenAwarded && (
          <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2 text-xs text-amber-400 font-bold animate-pulse">
            <Zap className="w-3.5 h-3.5" /> +{BONUS_TOKENS} BSB pela sua nota!
          </div>
        )}
        <div className="bg-amber-500/5 border border-amber-500/15 rounded-xl p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <StickyNote className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
              <p className="text-gray-300 text-xs leading-relaxed">{text}</p>
            </div>
            <button onClick={() => setEditing(true)} className="text-gray-600 hover:text-amber-400 transition-colors flex-shrink-0">
              <Edit3 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <StickyNote className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-amber-400 text-xs font-bold">Nota pessoal</span>
        </div>
        <div className="flex items-center gap-1.5">
          {isEligible(text) && (
            <span className="flex items-center gap-1 text-amber-400 text-xs font-bold">
              <CheckCircle2 className="w-3 h-3" /> +{BONUS_TOKENS} BSB
            </span>
          )}
          <span className={`text-xs font-mono ${charCount > MAX_CHARS ? 'text-red-400' : charCount >= MIN_CHARS ? 'text-emerald-400' : 'text-gray-500'}`}>
            {charCount}/{MAX_CHARS}
          </span>
        </div>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`Escreva suas impressões sobre este local... (mín. ${MIN_CHARS} caracteres para ganhar +${BONUS_TOKENS} BSB)`}
        className="w-full bg-gray-900 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/40 resize-none"
        rows={3}
        autoFocus
        maxLength={MAX_CHARS}
      />
      {charCount > 0 && charCount < MIN_CHARS && (
        <p className="text-gray-600 text-xs">{MIN_CHARS - charCount} caracteres para ganhar +{BONUS_TOKENS} BSB</p>
      )}
      <div className="flex gap-2">
        <button
          onClick={handleSave}
          disabled={charCount > MAX_CHARS}
          className="flex items-center gap-1.5 bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-amber-500/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Save className="w-3.5 h-3.5" /> Salvar
        </button>
        {text && (
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold px-3 py-1.5 rounded-xl hover:bg-red-500/20 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" /> Remover
          </button>
        )}
        <button
          onClick={() => { setText(initialNote || ''); setEditing(false); }}
          className="text-gray-500 text-xs px-2 py-1.5 hover:text-white transition-colors"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}