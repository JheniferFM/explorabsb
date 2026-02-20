import React from 'react';
import { MapPin, Instagram, Star, ChevronRight } from 'lucide-react';
import { SDG_INFO } from '../shared/poisData';

export default function PartnerCard({ partner, onClick }) {
  return (
    <button
      onClick={() => onClick(partner)}
      className="w-full text-left card-glass rounded-2xl border border-white/8 hover:border-white/20 transition-all overflow-hidden group"
    >
      <div className={`h-1 w-full bg-gradient-to-r ${partner.gradient}`} />
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 bg-gradient-to-br ${partner.gradient} shadow-md`}>
            {partner.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-bold text-sm leading-snug">{partner.name}</h3>
              <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 flex-shrink-0 transition-colors" />
            </div>
            <p className="text-gray-500 text-xs mt-0.5">{partner.category}</p>
            <p className="text-gray-400 text-xs mt-1.5 line-clamp-2 leading-snug">{partner.description}</p>
            <div className="flex items-center gap-2 mt-2.5 flex-wrap">
              {partner.sdgs.map(sdg => (
                <span key={sdg} className={`text-xs font-bold px-2 py-0.5 rounded-full border ${SDG_INFO[sdg]?.bgClass} ${SDG_INFO[sdg]?.borderClass} ${SDG_INFO[sdg]?.textClass}`}>
                  ODS {sdg}
                </span>
              ))}
              {partner.rewards.length > 0 && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  🎁 {partner.rewards.length} recompensa{partner.rewards.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 mt-2">
              <MapPin className="w-3 h-3 text-gray-600 flex-shrink-0" />
              <p className="text-gray-600 text-xs truncate">{partner.address}</p>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}