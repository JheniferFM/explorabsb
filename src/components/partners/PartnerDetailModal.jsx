import React from 'react';
import { X, MapPin, Instagram, Star, ExternalLink, Zap, Calendar } from 'lucide-react';
import { SDG_INFO } from '../shared/poisData';
import { REWARDS_CATALOG } from '../rewards/rewardsData';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

export default function PartnerDetailModal({ partner, onClose }) {
  const partnerRewards = REWARDS_CATALOG.filter(r => partner.rewards.includes(r.id));

  return (
    <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-sm flex items-end justify-center p-4">
      <div className="w-full max-w-md card-glass rounded-3xl border border-white/10 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className={`p-5 bg-gradient-to-r ${partner.gradient} relative flex-shrink-0`}>
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-black/30 hover:bg-black/50 transition-colors">
            <X className="w-4 h-4 text-white" />
          </button>
          <div className="text-3xl mb-2">{partner.icon}</div>
          <h2 className="text-white font-black text-xl leading-tight">{partner.name}</h2>
          <p className="text-white/70 text-xs mt-0.5">{partner.category} · Parceiro desde {partner.since}</p>
          {partner.highlight && (
            <div className="mt-2 inline-flex items-center gap-1.5 bg-black/20 rounded-full px-3 py-1">
              <Star className="w-3 h-3 text-yellow-300" />
              <span className="text-white/90 text-xs font-semibold">{partner.highlight}</span>
            </div>
          )}
        </div>

        <div className="overflow-y-auto flex-1">
          <div className="p-5 space-y-4">
            {/* Description */}
            <p className="text-gray-300 text-sm leading-relaxed">{partner.description}</p>

            {/* ODS */}
            {partner.sdgs.length > 0 && (
              <div>
                <p className="text-gray-500 text-xs font-semibold uppercase mb-2">ODS Alinhados</p>
                <div className="flex gap-2 flex-wrap">
                  {partner.sdgs.map(sdg => (
                    <div key={sdg} className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${SDG_INFO[sdg]?.bgClass} ${SDG_INFO[sdg]?.borderClass}`}>
                      <span className="text-lg">{SDG_INFO[sdg]?.icon}</span>
                      <div>
                        <p className={`text-xs font-black ${SDG_INFO[sdg]?.textClass}`}>ODS {sdg}</p>
                        <p className="text-white/60 text-xs leading-snug">{SDG_INFO[sdg]?.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rewards */}
            {partnerRewards.length > 0 && (
              <div>
                <p className="text-gray-500 text-xs font-semibold uppercase mb-2">Recompensas Disponíveis</p>
                <div className="space-y-2">
                  {partnerRewards.map(r => (
                    <div key={r.id} className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                      <span className="text-xl">{r.icon}</span>
                      <div className="flex-1">
                        <p className="text-white font-semibold text-sm">{r.title}</p>
                        <p className="text-gray-400 text-xs">{r.description}</p>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Zap className="w-3.5 h-3.5 text-amber-400" />
                        <span className="text-amber-400 font-black text-sm">{r.cost}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Map */}
            <div>
              <p className="text-gray-500 text-xs font-semibold uppercase mb-2">Localização</p>
              <div className="flex items-center gap-1.5 mb-2">
                <MapPin className="w-3.5 h-3.5 text-gray-500" />
                <p className="text-gray-400 text-xs">{partner.address}</p>
              </div>
              <div className="rounded-2xl overflow-hidden border border-white/10 h-40">
                <MapContainer
                  center={[partner.lat, partner.lng]}
                  zoom={15}
                  style={{ height: '100%', width: '100%' }}
                  zoomControl={false}
                  dragging={false}
                  scrollWheelZoom={false}
                >
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution=""
                  />
                  <Marker position={[partner.lat, partner.lng]}>
                    <Popup>{partner.name}</Popup>
                  </Marker>
                </MapContainer>
              </div>
              <a
                href={`https://maps.google.com/?q=${partner.lat},${partner.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-xs font-semibold transition-all"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Abrir no Google Maps
              </a>
            </div>

            {/* Instagram */}
            {partner.instagram && (
              <a
                href={`https://instagram.com/${partner.instagram.replace('@','')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-pink-400 text-sm font-semibold hover:text-pink-300 transition-colors"
              >
                <Instagram className="w-4 h-4" /> {partner.instagram}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}