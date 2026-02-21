import React, { useEffect, useState, useRef } from 'react';
import { X, Camera, Video, Mic, FileText, Zap, Instagram, CheckCircle2, Loader2, Scan } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { appParams } from '@/lib/app-params';
import { getDeviceProfile, getLocalCheckIns, saveLocalCheckIns } from '@/lib/localProfile';
import { CHECKIN_MAX_DISTANCE_METERS, validateCheckInProximity } from '@/lib/checkInDistance';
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

const IG_ONLY_MISSIONS = {
  'estadio-augustinho-lima': {
    profile: '@arena_tech2026',
    profileUrl: 'https://www.instagram.com/arena_tech2026/',
    reward: 70,
  },
};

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
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [showIgMissionNotice, setShowIgMissionNotice] = useState(false);
  const [success, setSuccess] = useState(false);
  const [savedCheckIn, setSavedCheckIn] = useState(null);
  const [showAR, setShowAR] = useState(false);
  const [arSuccess, setArSuccess] = useState(false);
  const [shared, setShared] = useState(false);
  const [distanceMeters, setDistanceMeters] = useState(null);
  const [geoError, setGeoError] = useState('');
  const [checkingDistance, setCheckingDistance] = useState(true);
  const SHARE_BONUS = 15;
  const photoRef = useRef(null);
  const videoRef = useRef(null);
  const axis = AXES[poi.axis] || {};
  const hasAR = AR_ENABLED_POIS.has(poi.id);
  const igOnlyMission = IG_ONLY_MISSIONS[poi.id] || null;
  const baseTokens = igOnlyMission ? 0 : poi.tokens;
  const hasAnyContent = Boolean(text || photoFile || videoFile || audioFile);
  const canSubmit = igOnlyMission ? true : hasAnyContent;
  const [igWarningAcknowledged, setIgWarningAcknowledged] = useState(false);

  const validateDistance = async () => {
    setCheckingDistance(true);
    setGeoError('');

    const result = await validateCheckInProximity(poi, CHECKIN_MAX_DISTANCE_METERS);
    setDistanceMeters(result.distanceMeters);
    setGeoError(result.error || '');
    setCheckingDistance(false);
  };

  useEffect(() => {
    validateDistance();
  }, [poi?.id]);

  const isWithinAllowedDistance = distanceMeters !== null && distanceMeters <= CHECKIN_MAX_DISTANCE_METERS;
  const isDistanceBlocked = checkingDistance || !isWithinAllowedDistance;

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

  const handleSubmit = async ({ fromInstagramClick = false } = {}) => {
    if (checkingDistance) {
      setError('Validando sua localização. Tente novamente em instantes.');
      return;
    }

    if (!isWithinAllowedDistance) {
      if (distanceMeters === null) {
        setError('Não foi possível confirmar sua localização. Ative o GPS para continuar.');
      } else {
        setError('');
      }
      return;
    }

    if (igOnlyMission && !igWarningAcknowledged && !fromInstagramClick) {
      setWarning(`Antes de concluir: para ganhar os +${igOnlyMission.reward} BSB, você precisa postar a foto no Instagram marcando ${igOnlyMission.profile}.`);
      setShowIgMissionNotice(true);
      return;
    }
    if (igOnlyMission && !photoFile) {
      setError('Para esta missão, adicione uma foto antes de continuar.');
      return;
    }
    if (!igOnlyMission && !hasAnyContent) return;
    if (!appParams?.appId || !appParams?.appBaseUrl) {
      setError('Configuração ausente: defina VITE_BASE44_APP_ID e VITE_BASE44_APP_BASE_URL no .env.local.');
      return;
    }

    setLoading(true);
    setError('');
    setWarning('');

    try {
      const instagramSharedByMission = igOnlyMission && (igWarningAcknowledged || fromInstagramClick);
      const tokensEarned = instagramSharedByMission ? igOnlyMission.reward : baseTokens;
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
        tokens_earned: tokensEarned,
        instagram_shared: instagramSharedByMission,
      });

      setSavedCheckIn(checkIn);
      setShared(Boolean(checkIn.instagram_shared));
      setSuccess(true);
      onSuccess?.({ silent: true });
    } catch (err) {
      console.error('Erro ao salvar check-in:', err);
      const instagramSharedByMission = igOnlyMission && (igWarningAcknowledged || fromInstagramClick);
      const tokensEarned = instagramSharedByMission ? igOnlyMission.reward : baseTokens;
      const fallbackMediaTypes = [];
      if (text) fallbackMediaTypes.push('text');
      if (photoFile) fallbackMediaTypes.push('photo');
      if (videoFile) fallbackMediaTypes.push('video');
      if (audioFile) fallbackMediaTypes.push('audio');
      const localCheckIn = {
        id: `local_${Date.now()}`,
        created_by: getDeviceProfile().id,
        author_name: getDeviceProfile().name,
        poi_id: poi.id,
        poi_name: poi.name,
        poi_axis: poi.axis,
        text_description: text,
        photo_url: null,
        video_url: null,
        audio_url: null,
        media_types: fallbackMediaTypes.length ? fallbackMediaTypes : ['text'],
        tokens_earned: tokensEarned,
        instagram_shared: instagramSharedByMission,
        created_date: new Date().toISOString(),
      };
      const current = getLocalCheckIns();
      saveLocalCheckIns([localCheckIn, ...current]);
      setSavedCheckIn(localCheckIn);
      setShared(Boolean(localCheckIn.instagram_shared));
      setSuccess(true);
      setError('');
      onSuccess?.({ silent: true, localCheckIn });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenMissionInstagram = async () => {
    if (!igOnlyMission) return;
    window.open(igOnlyMission.profileUrl, '_blank');
    setIgWarningAcknowledged(true);
    setShowIgMissionNotice(false);
    setWarning('');
    await handleSubmit({ fromInstagramClick: true });
  };

  const handleInstagram = async () => {
    if (savedCheckIn && !shared) {
      const newTokens = igOnlyMission ? igOnlyMission.reward : (savedCheckIn.tokens_earned || 0) + SHARE_BONUS;
      if (!savedCheckIn.id?.startsWith('local_')) {
        await base44.entities.CheckIn.update(savedCheckIn.id, {
          instagram_shared: true,
          tokens_earned: newTokens,
        });
      } else {
        const current = getLocalCheckIns();
        const updated = current.map((item) =>
          item.id === savedCheckIn.id
            ? { ...item, instagram_shared: true, tokens_earned: newTokens }
            : item
        );
        saveLocalCheckIns(updated);
      }
      setShared(true);
      onSuccess?.({ ...savedCheckIn, instagram_shared: true, tokens_earned: newTokens });
    }
    const shareText = encodeURIComponent(
      igOnlyMission
        ? `📸 Missão concluída em ${poi.name}!\n\nPostei uma foto marcando ${igOnlyMission.profile} para liberar +${igOnlyMission.reward} BSB no Explora BSB!\n\n${igOnlyMission.profileUrl}\n\n#ExploraBSB #Brasília #${axis.name?.replace(/\s/g, '')}`
        : `🗺️ Acabo de explorar ${poi.name} em Brasília!\n\n${poi.mission}\n\n+${poi.tokens} tokens BSB ganhos! 🏆\n\n#ExploraBSB #Brasília #${axis.name?.replace(/\s/g, '')}`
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
                +{shared ? (igOnlyMission ? igOnlyMission.reward : poi.tokens + SHARE_BONUS) : baseTokens}
              </span>
            </div>
            <p className="text-amber-600 text-sm font-semibold">Tokens BSB ganhos!</p>
            {shared && !igOnlyMission && (
              <p className="text-pink-400 text-xs font-bold mt-1">
                🎉 +{SHARE_BONUS} bônus por compartilhar!
              </p>
            )}
            {!shared && igOnlyMission && (
              <p className="text-pink-400 text-xs font-bold mt-1">
                Missão pendente: compartilhe no Instagram marcando {igOnlyMission.profile} para liberar +{igOnlyMission.reward} BSB.
              </p>
            )}
          </div>

          {/* Share CTA */}
          {!shared ? (
            <div className="bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-orange-400/10 border border-pink-500/20 rounded-2xl p-4 mb-4">
              <p className="text-white font-bold text-sm text-center mb-1">
                📸 {igOnlyMission
                  ? `Missão Instagram: marque ${igOnlyMission.profile} e ganhe +${igOnlyMission.reward} BSB!`
                  : `Compartilhe e ganhe +${SHARE_BONUS} tokens BSB!`}
              </p>
              <p className="text-gray-400 text-xs text-center mb-3">
                {igOnlyMission
                  ? `Poste uma foto no Instagram marcando ${igOnlyMission.profile}.`
                  : 'Compartilhe no Instagram Stories e ganhe tokens de bônus.'}
              </p>
              <button
                onClick={handleInstagram}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 text-white font-bold py-3 rounded-xl hover:brightness-110 transition-all"
              >
                <Instagram className="w-4 h-4" />
                {igOnlyMission ? 'Postar e marcar @arena_tech2026' : 'Compartilhar no Instagram'}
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
            onClick={() => handleSubmit()}
            disabled={loading || (!igOnlyMission && !hasAnyContent) || isDistanceBlocked}
            className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-black text-sm rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 transition-all flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            {loading
              ? 'Salvando...'
              : igOnlyMission
                ? 'Fazer Check-in • missão Instagram'
                : `Fazer Check-in • +${poi.tokens} BSB`}
          </button>
          {error && <p className="text-red-400 text-xs text-center mt-2">{error}</p>}
          {warning && <p className="text-amber-400 text-xs text-center mt-2">{warning}</p>}
          {checkingDistance && <p className="text-gray-500 text-xs text-center mt-2">Validando sua distância até o local...</p>}
          {!checkingDistance && distanceMeters !== null && (
            <p className={`text-xs text-center mt-2 ${isWithinAllowedDistance ? 'text-emerald-400' : 'text-red-400'}`}>
              Você está a {distanceMeters}m do ponto. Check-in permitido até {CHECKIN_MAX_DISTANCE_METERS}m.
            </p>
          )}
          {!checkingDistance && geoError && <p className="text-red-400 text-xs text-center mt-2">{geoError}</p>}
          {!checkingDistance && !isWithinAllowedDistance && (
            <button
              onClick={validateDistance}
              className="mt-2 w-full py-2.5 text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-xl hover:bg-amber-500/20 transition-colors"
            >
              Atualizar localização
            </button>
          )}
          {igOnlyMission && !photoFile && (
            <p className="text-gray-600 text-xs text-center mt-2">Para esta missão, adicione uma foto para continuar.</p>
          )}
          {!igOnlyMission && !hasAnyContent && <p className="text-gray-600 text-xs text-center mt-2">Adicione ao menos um tipo de conteúdo</p>}
        </div>
      </div>

      {showIgMissionNotice && igOnlyMission && (
        <div className="absolute inset-0 z-[110] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm card-glass rounded-3xl border border-pink-500/30 p-5">
            <p className="text-pink-400 text-xs font-black uppercase tracking-wider mb-2">Missão obrigatória</p>
            <h3 className="text-white font-black text-xl leading-tight mb-2">Poste no Instagram para liberar +{igOnlyMission.reward} BSB</h3>
            <p className="text-gray-300 text-sm leading-relaxed mb-4">
              Para pontuar no {poi.name}, publique uma foto e marque <span className="text-pink-400 font-bold">{igOnlyMission.profile}</span>.
            </p>
            <div className="space-y-2">
              <button
                onClick={handleOpenMissionInstagram}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 text-white font-bold py-3 rounded-xl hover:brightness-110 transition-all"
              >
                <Instagram className="w-4 h-4" />
                Ir para o Instagram
              </button>
              <button
                onClick={() => { setIgWarningAcknowledged(true); setShowIgMissionNotice(false); }}
                className="w-full py-2.5 text-gray-400 text-sm font-semibold hover:text-gray-200 transition-colors"
              >
                Já entendi, continuar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}