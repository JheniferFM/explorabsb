import React, { useState, useRef } from 'react';
import { X, Camera, Video, Mic, FileText, Zap, Instagram, CheckCircle2, Loader2, Scan } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { AXES, SDG_INFO } from '../shared/poisData';
import { AR_ENABLED_POIS } from '../ar/arContent';
import AROverlay from '../ar/AROverlay';
import ARSuccessModal from '../ar/ARSuccessModal';

const MEDIA_TABS = [
  { id: 'text', icon: FileText, label: 'Texto' },
  { id: 'photo', icon: Camera, label: 'Foto' },
  { id: 'video', icon: Video, label: 'Vídeo' },
  { id: 'audio', icon: Mic, label: 'Áudio' },
];

export default function CheckInModal({ poi, onClose, onSuccess }) {
  const [activeTab, setActiveTab] = useState('text');
  const [text, setText] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioChunks, setAudioChunks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [savedCheckIn, setSavedCheckIn] = useState(null);
  const [showAR, setShowAR] = useState(false);
  const [arSuccess, setArSuccess] = useState(false);
  const [shared, setShared] = useState(false);
  const SHARE_BONUS = 15;
  const photoRef = useRef();
  const videoRef = useRef();
  const axis = AXES[poi.axis] || {};
  const hasAR = AR_ENABLED_POIS.has(poi.id);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) setPhotoFile(file);
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file) setVideoFile(file);
  };

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    const chunks = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'audio/webm' });
      const file = new File([blob], 'audio-checkin.webm', { type: 'audio/webm' });
      setAudioFile(file);
      setAudioChunks([]);
      stream.getTracks().forEach((t) => t.stop());
    };
    setMediaRecorder(recorder);
    setAudioChunks(chunks);
    recorder.start();
    setIsRecording(true);
  };

  const stopRecording = () => {
    mediaRecorder?.stop();
    setIsRecording(false);
  };

  const uploadFile = async (file) => {
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    return file_url;
  };

  const handleSubmit = async () => {
    if (!text && !photoFile && !videoFile && !audioFile) return;
    setLoading(true);
    const mediaTypes = [];
    let photo_url, video_url, audio_url;

    if (text) mediaTypes.push('text');
    if (photoFile) { mediaTypes.push('photo'); photo_url = await uploadFile(photoFile); }
    if (videoFile) { mediaTypes.push('video'); video_url = await uploadFile(videoFile); }
    if (audioFile) { mediaTypes.push('audio'); audio_url = await uploadFile(audioFile); }

    const checkIn = await base44.entities.CheckIn.create({
      poi_id: poi.id,
      poi_name: poi.name,
      poi_axis: poi.axis,
      text_description: text,
      photo_url,
      video_url,
      audio_url,
      media_types: mediaTypes,
      tokens_earned: poi.tokens,
      instagram_shared: false,
    });

    setSavedCheckIn(checkIn);
    setLoading(false);
    setSuccess(true);
    // notify parent to refresh check-ins count/tokens (without closing modal)
    onSuccess?.({ silent: true });
  };

  const handleInstagram = async () => {
    if (savedCheckIn && !shared) {
      const newTokens = (savedCheckIn.tokens_earned || 0) + SHARE_BONUS;
      await base44.entities.CheckIn.update(savedCheckIn.id, {
        instagram_shared: true,
        tokens_earned: newTokens,
      });
      setShared(true);
      onSuccess?.({ ...savedCheckIn, instagram_shared: true, tokens_earned: newTokens });
    }
    const shareText = encodeURIComponent(
      `🗺️ Acabo de explorar ${poi.name} em Brasília!\n\n${poi.mission}\n\n+${poi.tokens} tokens BSB ganhos! 🏆\n\n#ExploraBSB #Brasília #${axis.name?.replace(/\s/g, '')}`
    );
    window.open(`https://www.instagram.com/create/story?text=${shareText}`, '_blank');
  };

  if (success) {
    return (
      <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-end justify-center p-4">
        <div className="w-full max-w-md card-glass rounded-3xl border border-white/10 p-6 text-center">
          <div className="text-6xl mb-3 float-anim">🎉</div>
          <h2 className="text-white font-black text-2xl mb-1">Check-in Feito!</h2>
          <p className="text-gray-400 text-sm mb-5">Você explorou <span className="text-white font-bold">{poi.name}</span> com sucesso!</p>

          {/* Tokens earned */}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 mb-4">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Zap className="w-5 h-5 text-amber-400" />
              <span className="text-amber-400 font-black text-3xl">
                +{shared ? poi.tokens + SHARE_BONUS : poi.tokens}
              </span>
            </div>
            <p className="text-amber-600 text-sm font-semibold">Tokens BSB ganhos!</p>
            {shared && (
              <p className="text-pink-400 text-xs font-bold mt-1">
                🎉 +{SHARE_BONUS} bônus por compartilhar!
              </p>
            )}
          </div>

          {/* Share CTA */}
          {!shared ? (
            <div className="bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-orange-400/10 border border-pink-500/20 rounded-2xl p-4 mb-4">
              <p className="text-white font-bold text-sm text-center mb-1">
                📸 Compartilhe e ganhe +{SHARE_BONUS} tokens BSB!
              </p>
              <p className="text-gray-400 text-xs text-center mb-3">
                Compartilhe no Instagram Stories e ganhe tokens de bônus.
              </p>
              <button
                onClick={handleInstagram}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 text-white font-bold py-3 rounded-xl hover:brightness-110 transition-all"
              >
                <Instagram className="w-4 h-4" />
                Compartilhar no Instagram
              </button>
            </div>
          ) : (
            <div className="bg-pink-500/10 border border-pink-500/20 rounded-2xl p-3 mb-4 flex items-center gap-2 justify-center">
              <Instagram className="w-4 h-4 text-pink-400" />
              <span className="text-pink-300 font-bold text-sm">Compartilhado! Bônus aplicado ✓</span>
            </div>
          )}

          <div className="space-y-2">
            <button
              onClick={onClose}
              className="w-full py-3 text-gray-500 font-semibold text-sm hover:text-gray-300 transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showAR) {
    return (
      <>
        <AROverlay
          poi={poi}
          onClose={() => setShowAR(false)}
          onCheckInSuccess={() => { setShowAR(false); setArSuccess(true); onSuccess?.(); }}
        />
      </>
    );
  }

  if (arSuccess) {
    return <ARSuccessModal poi={poi} onClose={onClose} />;
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-end justify-center p-4">
      <div className="w-full max-w-md card-glass rounded-3xl border border-white/10 overflow-hidden">
        {/* Header */}
        <div className={`p-5 bg-gradient-to-r ${axis.gradient} relative`}>
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-black/30 hover:bg-black/50 transition-colors">
            <X className="w-4 h-4 text-white" />
          </button>
          <div className="text-2xl mb-2">{axis.icon}</div>
          <h2 className="text-white font-black text-xl leading-tight">{poi.name}</h2>
          <p className="text-white/70 text-xs mt-1">{poi.mission}</p>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-yellow-300" />
              <span className="text-yellow-200 font-bold text-sm">+{poi.tokens} BSB ao completar</span>
            </div>
            {hasAR && (
              <button
                onClick={() => setShowAR(true)}
                className="flex items-center gap-1.5 bg-black/30 hover:bg-black/50 text-white text-xs font-bold px-3 py-1.5 rounded-full border border-white/20 transition-all"
              >
                <Scan className="w-3.5 h-3.5 text-amber-300" />
                <span className="text-amber-300">AR</span>
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/5">
          {MEDIA_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-semibold transition-all ${
                activeTab === tab.id ? 'text-amber-400 border-b-2 border-amber-400 -mb-px bg-amber-500/5' : 'text-gray-600 hover:text-gray-400'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-5">
          {activeTab === 'text' && (
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Descreva sua experiência neste local... O que você viu, sentiu ou aprendeu?"
              rows={5}
              className="w-full bg-gray-900 border border-white/10 rounded-2xl p-4 text-sm text-white placeholder-gray-600 resize-none focus:outline-none focus:border-amber-500/50 transition-colors"
            />
          )}

          {activeTab === 'photo' && (
            <div>
              <input ref={photoRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoChange} className="hidden" />
              <button
                onClick={() => photoRef.current?.click()}
                className="w-full border-2 border-dashed border-white/10 rounded-2xl p-8 text-center hover:border-amber-500/30 transition-all group"
              >
                <Camera className="w-10 h-10 text-gray-600 group-hover:text-amber-500 mx-auto mb-2 transition-colors" />
                <p className="text-gray-500 text-sm">{photoFile ? photoFile.name : 'Tirar foto ou selecionar da galeria'}</p>
              </button>
              {photoFile && (
                <div className="mt-3 rounded-xl overflow-hidden border border-white/10">
                  <img src={URL.createObjectURL(photoFile)} alt="preview" className="w-full h-40 object-cover" />
                </div>
              )}
            </div>
          )}

          {activeTab === 'video' && (
            <div>
              <input ref={videoRef} type="file" accept="video/*" capture="environment" onChange={handleVideoChange} className="hidden" />
              <button
                onClick={() => videoRef.current?.click()}
                className="w-full border-2 border-dashed border-white/10 rounded-2xl p-8 text-center hover:border-violet-500/30 transition-all group"
              >
                <Video className="w-10 h-10 text-gray-600 group-hover:text-violet-500 mx-auto mb-2 transition-colors" />
                <p className="text-gray-500 text-sm">{videoFile ? videoFile.name : 'Gravar vídeo ou selecionar'}</p>
              </button>
            </div>
          )}

          {activeTab === 'audio' && (
            <div className="text-center py-6">
              <div className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center transition-all ${isRecording ? 'bg-red-500/20 border-2 border-red-500 animate-pulse' : 'bg-gray-800 border-2 border-white/10'}`}>
                <Mic className={`w-8 h-8 ${isRecording ? 'text-red-400' : 'text-gray-500'}`} />
              </div>
              {audioFile ? (
                <div>
                  <p className="text-emerald-400 text-sm font-semibold mb-2">✅ Áudio gravado!</p>
                  <audio controls src={URL.createObjectURL(audioFile)} className="w-full rounded-xl" />
                </div>
              ) : (
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`px-8 py-3 rounded-full font-bold text-sm transition-all ${isRecording ? 'bg-red-500 text-white' : 'bg-gray-800 text-white hover:bg-gray-700'}`}
                >
                  {isRecording ? '⏹ Parar Gravação' : '⏺ Iniciar Gravação'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="px-5 pb-5">
          <button
            onClick={handleSubmit}
            disabled={loading || (!text && !photoFile && !videoFile && !audioFile)}
            className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-sm rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 transition-all flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            {loading ? 'Salvando...' : `Fazer Check-in • +${poi.tokens} BSB`}
          </button>
          <p className="text-gray-600 text-xs text-center mt-2">Adicione ao menos um tipo de conteúdo</p>
        </div>
      </div>
    </div>
  );
}