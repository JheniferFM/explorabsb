import React, { useState } from 'react';
import { X, Zap, MapPin, Star, Heart, CheckCircle2, ExternalLink, Scan, StickyNote, Navigation, Share2 } from 'lucide-react';
import ShareModal from '../social/ShareModal';
import { AXES, SDG_INFO } from '../shared/poisData';
import { AR_ENABLED_POIS } from '../ar/arContent';
import PoiNotes from './PoiNotes';
import PoiQuiz from './PoiQuiz';
import PoiAudioGuide from './PoiAudioGuide';
import PoiTips from './PoiTips';
import PoiSdgBlock from './PoiSdgBlock';
import { POI_QUIZZES, POI_AUDIO_GUIDES } from './poiQuizData';
import { base44 } from '@/api/base44Client';

const DIFFICULTY_LABEL = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };
const QUIZ_REWARDED_KEY = 'bsb_quiz_rewarded';

const NOTES_KEY = 'bsb_poi_notes';
function getNotes() { try { return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'); } catch { return {}; } }
function getQuizRewarded() { try { return JSON.parse(localStorage.getItem(QUIZ_REWARDED_KEY) || '[]'); } catch { return []; } }

export default function PoiDetailSheet({ poi, isVisited, isWishlisted, onClose, onCheckIn, onToggleWishlist, isFavorited, onToggleFavorite, currentUser }) {
  const axis = AXES[poi.axis] || {};
  const sdg = SDG_INFO[poi.sdg];
  const hasAR = AR_ENABLED_POIS.has(poi.id);
  const [notes, setNotes] = useState(getNotes);
  const [showShare, setShowShare] = useState(false);
  const quizQuestions = POI_QUIZZES[poi.id] || null;
  const audioGuide = POI_AUDIO_GUIDES[poi.id] || null;

  const saveNote = (text) => {
    setNotes(prev => {
      const next = text.trim() ? { ...prev, [poi.id]: text } : (({ [poi.id]: _, ...rest }) => rest)(prev);
      localStorage.setItem(NOTES_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleQuizTokens = async (earned) => {
    if (!earned || earned <= 0) return;
    // Prevent duplicate rewards per poi quiz session
    const rewarded = getQuizRewarded();
    const key = `${poi.id}_${earned}_${Date.now().toString().slice(0,-4)}`; // ~10s window
    if (rewarded.includes(poi.id + '_' + earned)) return;
    try {
      await base44.entities.CheckIn.create({
        poi_id: poi.id,
        poi_name: poi.name,
        poi_axis: poi.axis || 'cultural',
        text_description: `Quiz respondido corretamente em ${poi.name}`,
        media_types: ['text'],
        tokens_earned: earned,
      });
    } catch {}
  };

  const openGoogleMaps = () => {
    window.open(`https://www.google.com/maps/search/?api=1&query=${poi.lat},${poi.lng}`, '_blank');
  };
  const openWaze = () => {
    window.open(`https://waze.com/ul?ll=${poi.lat},${poi.lng}&navigate=yes`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm flex items-end justify-center" onClick={onClose}>
      <div
        className="w-full max-w-md card-glass rounded-t-3xl border-t border-white/10 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with gradient */}
        <div className={`relative p-5 bg-gradient-to-r ${axis.gradient || 'from-gray-800 to-gray-700'}`}>
          <div className="absolute top-4 right-4 flex items-center gap-1.5">
            <button
              onClick={() => setShowShare(true)}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-black/30 hover:bg-black/50 transition-colors"
            >
              <Share2 className="w-4 h-4 text-white" />
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-black/30 hover:bg-black/50 transition-colors"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          <div className="flex items-start gap-3 pr-10">
            <div className="text-3xl">{axis.icon || '📍'}</div>
            <div className="flex-1 min-w-0">
              <p className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-0.5">{axis.name}</p>
              <h2 className="text-white font-black text-xl leading-tight">{poi.name}</h2>
              <p className="text-white/60 text-xs mt-1">{poi.category}</p>
            </div>
          </div>

          {/* Token + badges row */}
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <div className="flex items-center gap-1 bg-black/30 rounded-full px-3 py-1">
              <Zap className="w-3.5 h-3.5 text-yellow-300" />
              <span className="text-yellow-200 font-black text-sm">+{poi.tokens} BSB</span>
            </div>
            {poi.difficulty && (
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border bg-black/20 border-white/20 text-white`}>
                {DIFFICULTY_LABEL[poi.difficulty]}
              </span>
            )}
            {sdg && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-black/30 border border-white/20 text-white">
                ODS {poi.sdg} {sdg.icon}
              </span>
            )}
            {hasAR && (
              <div className="flex items-center gap-1 bg-black/30 border border-white/20 rounded-full px-2.5 py-1">
                <Scan className="w-3 h-3 text-amber-300" />
                <span className="text-amber-200 text-xs font-bold">AR</span>
              </div>
            )}
            {isVisited && (
              <div className="flex items-center gap-1 bg-emerald-500/30 border border-emerald-400/40 rounded-full px-2.5 py-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-300" />
                <span className="text-emerald-200 text-xs font-bold">Visitado</span>
              </div>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[55vh] overflow-y-auto">
          {/* Description */}
          <div>
            <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1.5">Sobre o local</h3>
            <p className="text-gray-300 text-sm leading-relaxed">{poi.description}</p>
          </div>

          {/* Mission */}
          {poi.mission && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-1.5">
                <Star className="w-4 h-4 text-amber-400" />
                <span className="text-amber-400 font-bold text-xs uppercase tracking-wider">Missão</span>
              </div>
              <p className="text-amber-100/80 text-sm leading-relaxed">{poi.mission}</p>
            </div>
          )}

          {/* SDG Block */}
          {sdg && (
            <div className={`rounded-2xl p-4 border ${sdg.bgClass} ${sdg.borderClass}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">{sdg.icon}</span>
                <div>
                  <p className={`text-xs font-black ${sdg.textClass}`}>ODS {sdg.number}</p>
                  <p className="text-white/60 text-xs">{sdg.name}</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation buttons */}
          <div>
            <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Navegar até aqui</h3>
            <div className="flex gap-2">
              <button
                onClick={openGoogleMaps}
                className="flex-1 flex items-center justify-center gap-1.5 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-300 text-xs font-semibold px-3 py-2.5 rounded-xl transition-all"
              >
                <Navigation className="w-3.5 h-3.5" />
                Google Maps
                <ExternalLink className="w-3 h-3 opacity-60" />
              </button>
              <button
                onClick={openWaze}
                className="flex-1 flex items-center justify-center gap-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-semibold px-3 py-2.5 rounded-xl transition-all"
              >
                <MapPin className="w-3.5 h-3.5" />
                Waze
                <ExternalLink className="w-3 h-3 opacity-60" />
              </button>
            </div>
          </div>

          {/* Favorites + Wishlist */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleFavorite}
              className={`flex items-center gap-1.5 border text-xs font-semibold px-3 py-2 rounded-xl transition-all ${
                isFavorited
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                  : 'bg-gray-800 border-white/10 text-gray-400 hover:text-amber-400'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isFavorited ? 'fill-amber-400 text-amber-400' : ''}`} />
              {isFavorited ? 'Favorito ⭐' : 'Favoritar'}
            </button>
            <button
              onClick={onToggleWishlist}
              className={`flex items-center gap-1.5 border text-xs font-semibold px-3 py-2 rounded-xl transition-all ${
                isWishlisted
                  ? 'bg-pink-500/20 border-pink-500/40 text-pink-300'
                  : 'bg-gray-800 border-white/10 text-gray-400 hover:text-pink-400'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-pink-400' : ''}`} />
              {isWishlisted ? 'Wishlist' : 'Wishlist'}
            </button>
          </div>

          {/* Quiz */}
          {quizQuestions && (
            <PoiQuiz questions={quizQuestions} onTokensEarned={handleQuizTokens} />
          )}

          {/* Audio Guide */}
          {audioGuide && (
            <PoiAudioGuide guide={audioGuide} />
          )}

          {/* Community Tips */}
          <PoiTips poi={poi} currentUser={currentUser} />

          {/* Personal note */}
          <PoiNotes
            poiId={poi.id}
            poiName={poi.name}
            poiAxis={poi.axis}
            initialNote={notes[poi.id] || ''}
            onSave={saveNote}
          />
        </div>

        {/* Share modal */}
        {showShare && (
          <ShareModal type="poi" data={poi} onClose={() => setShowShare(false)} />
        )}

        {/* CTA */}
        <div className="px-5 pb-6 pt-1">
          <button
            onClick={onCheckIn}
            disabled={isVisited}
            className={`w-full py-4 font-black text-sm rounded-2xl flex items-center justify-center gap-2 transition-all ${
              isVisited
                ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 cursor-default'
                : 'bg-gradient-to-r from-amber-500 to-amber-600 text-black hover:brightness-110 glow-gold'
            }`}
          >
            {isVisited ? (
              <><CheckCircle2 className="w-5 h-5" /> Já visitado!</>
            ) : (
              <><Zap className="w-4 h-4" /> Fazer Check-in · +{poi.tokens} BSB</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}