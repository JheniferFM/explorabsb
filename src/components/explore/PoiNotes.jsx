import React, { useState, useEffect } from 'react';
import { StickyNote, Save, Trash2, Edit3 } from 'lucide-react';

const STORAGE_KEY = 'bsb_poi_notes';

function getNotes() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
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

export default function PoiNotes({ poiId, initialNote, onSave }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(initialNote || '');

  useEffect(() => { setText(initialNote || ''); }, [initialNote]);

  const handleSave = () => {
    onSave(text);
    setEditing(false);
  };

  const handleDelete = () => {
    setText('');
    onSave('');
    setEditing(false);
  };

  if (!editing && !text) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="flex items-center gap-2 text-xs text-gray-500 hover:text-amber-400 transition-colors py-1"
      >
        <StickyNote className="w-3.5 h-3.5" />
        Adicionar nota pessoal
      </button>
    );
  }

  if (!editing && text) {
    return (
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
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        <StickyNote className="w-3.5 h-3.5 text-amber-400" />
        <span className="text-amber-400 text-xs font-bold">Nota pessoal</span>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Escreva suas impressões, dicas ou lembretes sobre este local..."
        className="w-full bg-gray-900 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/40 resize-none"
        rows={3}
        autoFocus
      />
      <div className="flex gap-2">
        <button
          onClick={handleSave}
          className="flex items-center gap-1.5 bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-amber-500/30 transition-all"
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