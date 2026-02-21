import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { ROUTES } from '../components/routes/routesData';
import RouteCard from '../components/routes/RouteCard';
import ActiveRouteMap from '../components/routes/ActiveRouteMap';
import ActiveRoutePanel from '../components/routes/ActiveRoutePanel';
import RouteNotification from '../components/routes/RouteNotification';
import ProximityAlert from '../components/routes/ProximityAlert';
import StartRouteModal from '../components/routes/StartRouteModal';
import PoiDetailSheet from '../components/explore/PoiDetailSheet';
import CheckInModal from '../components/explore/CheckInModal';
import { useRouteGeo } from '../components/routes/useRouteGeo';
import { Map, List, Zap, Route, Plus, Users, Share2, Navigation } from 'lucide-react';
import CreateRouteModal from '../components/social/CreateRouteModal';
import CommunityRouteCard from '../components/social/CommunityRouteCard';
import ShareModal from '../components/social/ShareModal';
import NearbyRouteModal from '../components/routes/NearbyRouteModal';

export default function Routes() {
  const [checkIns, setCheckIns] = useState([]);
  const [activeRoute, setActiveRoute] = useState(null);
  const [activePois, setActivePois] = useState([]);
  const [travelMode, setTravelMode] = useState('walking');
  const [view, setView] = useState('map');
  const [selectedPoi, setSelectedPoi] = useState(null);
  const [selectedPoiIdx, setSelectedPoiIdx] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [notification, setNotification] = useState(false);
  const [proximityAlert, setProximityAlert] = useState(null);
  const [pendingRoute, setPendingRoute] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [user, setUser] = useState(null);
  const [routeTab, setRouteTab] = useState('curated'); // 'curated' | 'community'
  const [communityRoutes, setCommunityRoutes] = useState([]);
  const [showCreateRoute, setShowCreateRoute] = useState(false);
  const [showNearbyRoute, setShowNearbyRoute] = useState(false);
  const [shareData, setShareData] = useState(null); // { type, data }

  useEffect(() => {
    base44.entities.CheckIn.list().then(setCheckIns).catch(() => {});
    base44.auth.me().then(setUser).catch(() => {});
  }, [refreshKey]);

  useEffect(() => {
    base44.entities.CommunityRoute.list('-created_date', 50).then(setCommunityRoutes).catch(() => {});
  }, [refreshKey]);

  const visitedIds = new Set(checkIns.map((c) => c.poi_id));

  // Geo hook
  const { userPos, geoError, requestNotifPermission, sendBrowserNotif } = useRouteGeo({
    activeRoute: activeRoute ? { ...activeRoute, pois: activePois } : null,
    visitedIds,
    onProximityAlert: ({ poi, distance }) => {
      setProximityAlert({ poi, distance });
      sendBrowserNotif(
        `📍 Você está perto de ${poi.name}!`,
        `A apenas ${distance}m — faça o check-in e ganhe +${poi.tokens} BSB.`
      );
    },
  });

  const getNextPoiIdx = (pois) => {
    const idx = pois.findIndex((p) => !visitedIds.has(p.id));
    return idx === -1 ? pois.length - 1 : idx;
  };

  // Show start modal first
  const handleStartRoute = (route) => {
    setPendingRoute(route);
  };

  // Called from StartRouteModal with options
  const handleConfirmStart = (route, { sortedPois, travelMode: mode, userPos: pos }) => {
    const pois = sortedPois && sortedPois.length ? sortedPois : route.pois;
    setActiveRoute({ ...route, pois });
    setActivePois(pois);
    setTravelMode(mode || 'walking');
    setPendingRoute(null);
    setView('map');
    requestNotifPermission();
    const idx = pois.findIndex((p) => !visitedIds.has(p.id));
    if (idx !== -1) {
      setSelectedPoiIdx(idx);
      setTimeout(() => setNotification(true), 800);
    }
  };

  const handleExitRoute = () => {
    setActiveRoute(null);
    setActivePois([]);
    setNotification(false);
    setProximityAlert(null);
    setShowDetail(false);
    setShowCheckIn(false);
    setSelectedPoi(null);
  };

  const handlePoiClick = (poi, idx) => {
    setSelectedPoi(poi);
    setSelectedPoiIdx(idx ?? getNextPoiIdx(activePois));
    setShowDetail(true);
    setNotification(false);
    setProximityAlert(null);
  };

  const handleCheckInOpen = () => {
    setShowDetail(false);
    setShowCheckIn(true);
  };

  const handleCheckInSuccess = () => {
    setRefreshKey((k) => k + 1);
    setShowCheckIn(false);
    setShowDetail(false);
    if (activeRoute) {
      setTimeout(() => {
        const updatedVisited = new Set([...visitedIds, selectedPoi?.id]);
        const nextIdx = activePois.findIndex((p) => !updatedVisited.has(p.id));
        if (nextIdx !== -1) {
          setSelectedPoiIdx(nextIdx);
          setNotification(true);
        }
      }, 600);
    }
  };

  const completedCount = (route) => route.pois.filter((p) => visitedIds.has(p.id)).length;

  // ── ACTIVE ROUTE VIEW ──
  if (activeRoute) {
    const currentPoiIdx = getNextPoiIdx(activePois);
    const notifPoi = activePois[selectedPoiIdx ?? currentPoiIdx];

    return (
      <div className="flex flex-col h-[calc(100vh-56px-64px)] overflow-hidden">
        {/* Map / List toggle */}
        <div className="flex bg-gray-900 border-b border-white/5 flex-shrink-0">
          <button
            onClick={() => setView('map')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold transition-all ${view === 'map' ? 'text-amber-400 bg-amber-500/10' : 'text-gray-500 hover:text-white'}`}
          >
            <Map className="w-4 h-4" /> Mapa
          </button>
          <button
            onClick={() => setView('list')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold transition-all ${view === 'list' ? 'text-amber-400 bg-amber-500/10' : 'text-gray-500 hover:text-white'}`}
          >
            <List className="w-4 h-4" /> Pontos
          </button>
        </div>

        {view === 'map' ? (
          <div className="flex-1 relative overflow-hidden">
            <ActiveRouteMap
              route={{ ...activeRoute, pois: activePois }}
              visitedIds={visitedIds}
              currentPoiIdx={currentPoiIdx}
              onPoiClick={handlePoiClick}
              userPos={userPos}
              travelMode={travelMode}
            />
            {/* Overlay panel bottom */}
            <div className="absolute bottom-0 left-0 right-0 bg-gray-950/90 backdrop-blur-md border-t border-white/5 max-h-[38%] overflow-hidden">
              <ActiveRoutePanel
                route={{ ...activeRoute, pois: activePois }}
                visitedIds={visitedIds}
                currentPoiIdx={currentPoiIdx}
                onPoiClick={handlePoiClick}
                onExit={handleExitRoute}
                userPos={userPos}
                travelMode={travelMode}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-hidden">
            <ActiveRoutePanel
              route={{ ...activeRoute, pois: activePois }}
              visitedIds={visitedIds}
              currentPoiIdx={currentPoiIdx}
              onPoiClick={handlePoiClick}
              onExit={handleExitRoute}
              userPos={userPos}
              travelMode={travelMode}
            />
          </div>
        )}

        {/* Next POI notification */}
        <RouteNotification
          poi={notifPoi}
          poiIdx={selectedPoiIdx ?? currentPoiIdx}
          total={activePois.length}
          visible={notification}
          onDismiss={() => setNotification(false)}
          onViewDetails={() => { setShowDetail(true); setNotification(false); setSelectedPoi(notifPoi); }}
        />

        {/* Proximity alert (geo-triggered) */}
        <ProximityAlert
          alert={proximityAlert}
          onDismiss={() => setProximityAlert(null)}
          onCheckIn={(poi) => { setSelectedPoi(poi); setProximityAlert(null); setShowCheckIn(true); }}
        />

        {/* POI Detail Sheet */}
        {showDetail && selectedPoi && (
          <PoiDetailSheet
            poi={selectedPoi}
            isVisited={visitedIds.has(selectedPoi.id)}
            isWishlisted={false}
            onClose={() => setShowDetail(false)}
            onCheckIn={() => handleCheckInOpen()}
            onToggleWishlist={() => {}}
          />
        )}

        {/* Check-in Modal */}
        {showCheckIn && selectedPoi && (
          <CheckInModal
            poi={selectedPoi}
            onClose={() => setShowCheckIn(false)}
            onSuccess={handleCheckInSuccess}
          />
        )}
      </div>
    );
  }

  // Start Route Modal
  if (pendingRoute) {
    return (
      <div className="max-w-xl mx-auto px-4 py-5">
        <StartRouteModal
          route={pendingRoute}
          onClose={() => setPendingRoute(null)}
          onStart={handleConfirmStart}
        />
      </div>
    );
  }

  // ── ROUTES LIST ──
  return (
    <div className="max-w-xl mx-auto px-4 py-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-violet-600 flex items-center justify-center">
            <Route className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-black text-xl">Rotas</h1>
            <p className="text-gray-500 text-xs">Explore Brasília com roteiros incríveis</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNearbyRoute(true)}
            className="flex items-center gap-1.5 bg-violet-500/10 border border-violet-500/30 text-violet-400 text-xs font-bold px-3 py-2 rounded-xl hover:bg-violet-500/20 transition-all"
          >
            <Navigation className="w-3.5 h-3.5" /> Próximos
          </button>
          <button
            onClick={() => setShowCreateRoute(true)}
            className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold px-3 py-2 rounded-xl hover:bg-amber-500/20 transition-all"
          >
            <Plus className="w-3.5 h-3.5" /> Criar
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-900 border border-white/5 rounded-xl overflow-hidden">
        <button
          onClick={() => setRouteTab('curated')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition-all ${routeTab === 'curated' ? 'bg-amber-500/20 text-amber-400' : 'text-gray-500 hover:text-white'}`}
        >
          <Route className="w-3.5 h-3.5" /> Curadas
        </button>
        <button
          onClick={() => setRouteTab('community')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition-all ${routeTab === 'community' ? 'bg-violet-500/20 text-violet-400' : 'text-gray-500 hover:text-white'}`}
        >
          <Users className="w-3.5 h-3.5" /> Comunidade {communityRoutes.length > 0 && <span className="bg-violet-500/30 text-violet-300 text-xs px-1.5 rounded-full">{communityRoutes.length}</span>}
        </button>
      </div>

      {routeTab === 'curated' && (
        <>
          {/* Stats */}
          <div className="flex gap-3">
            {[
              { label: 'Rotas', value: ROUTES.length, color: 'text-amber-400' },
              { label: 'POIs totais', value: ROUTES.reduce((s, r) => s + r.pois.length, 0), color: 'text-violet-400' },
              { label: 'Tokens disp.', value: ROUTES.reduce((s, r) => s + r.pois.reduce((ss, p) => ss + p.tokens, 0), 0), color: 'text-emerald-400' },
            ].map((s) => (
              <div key={s.label} className="flex-1 card-glass rounded-2xl p-3 border border-white/5 text-center">
                <p className={`font-black text-lg ${s.color}`}>{s.value}</p>
                <p className="text-gray-500 text-xs">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="space-y-4">
            {ROUTES.map((route) => (
              <div key={route.id} className="relative">
                <RouteCard
                  route={route}
                  completedCount={completedCount(route)}
                  onStart={handleStartRoute}
                />
                <button
                  onClick={() => setShareData({ type: 'route', data: route })}
                  className="absolute top-4 right-4 p-1.5 rounded-lg bg-black/30 hover:bg-black/50 text-gray-400 hover:text-white transition-all"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {routeTab === 'community' && (
        <div className="space-y-4">
          {communityRoutes.length === 0 ? (
            <div className="card-glass rounded-3xl p-8 border border-white/5 text-center">
              <div className="text-4xl mb-3">🗺️</div>
              <h3 className="text-white font-black text-lg mb-1">Nenhuma rota ainda</h3>
              <p className="text-gray-500 text-sm mb-4">Seja o primeiro a criar uma rota personalizada para a comunidade!</p>
              <button
                onClick={() => setShowCreateRoute(true)}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold text-sm px-5 py-2.5 rounded-xl hover:brightness-110 transition-all"
              >
                <Plus className="w-4 h-4" /> Criar primeira rota
              </button>
            </div>
          ) : (
            communityRoutes.map((route) => (
              <CommunityRouteCard
                key={route.id}
                route={route}
                currentUser={user}
                completedCount={(route.poi_ids || []).filter((id) => visitedIds.has(id)).length}
                onStart={handleStartRoute}
                onShare={(r) => setShareData({ type: 'route', data: r })}
              />
            ))
          )}
        </div>
      )}

      {/* Start modal */}
      {pendingRoute && (
        <StartRouteModal
          route={pendingRoute}
          onClose={() => setPendingRoute(null)}
          onStart={handleConfirmStart}
        />
      )}

      {/* Create route modal */}
      {showCreateRoute && (
        <CreateRouteModal
          currentUser={user}
          onClose={() => setShowCreateRoute(false)}
          onCreated={() => {
            setShowCreateRoute(false);
            setRefreshKey((k) => k + 1);
            setRouteTab('community');
          }}
        />
      )}

      {/* Nearby route modal */}
      {showNearbyRoute && (
        <NearbyRouteModal
          onClose={() => setShowNearbyRoute(false)}
          onStart={(syntheticRoute) => {
            setShowNearbyRoute(false);
            handleStartRoute(syntheticRoute);
          }}
        />
      )}

      {/* Share modal */}
      {shareData && (
        <ShareModal
          type={shareData.type}
          data={shareData.data}
          onClose={() => setShareData(null)}
        />
      )}
    </div>
  );
}