import { useState, useEffect, useRef, useCallback } from 'react';

// Haversine distance in meters
export function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ETA estimator: distance (m) + travel mode → minutes
export function calcETA(distanceMeters, mode = 'walking') {
  const speeds = { walking: 80, cycling: 250, driving: 500 }; // m/min approx
  const speedFactor = { walking: 1.3, cycling: 1.2, driving: 1.5 }; // urban detour factor
  const base = distanceMeters / (speeds[mode] || 80);
  const mins = Math.ceil(base * (speedFactor[mode] || 1.3));
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

const PROXIMITY_THRESHOLD = 300; // meters

export function useRouteGeo({ activeRoute, visitedIds, onProximityAlert }) {
  const [userPos, setUserPos] = useState(null);
  const [geoError, setGeoError] = useState(null);
  const [geoPermission, setGeoPermission] = useState('unknown'); // unknown | granted | denied
  const watchIdRef = useRef(null);
  const alertedPoisRef = useRef(new Set());
  const notifRef = useRef(onProximityAlert);
  notifRef.current = onProximityAlert;

  const requestGeo = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoError('Geolocalização não suportada neste dispositivo.');
      setGeoPermission('denied');
      return;
    }

    // Clear previous watch
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setGeoPermission('granted');
        setGeoError(null);
        const { latitude, longitude } = pos.coords;
        setUserPos({ lat: latitude, lng: longitude });

        // Proximity check for active route
        if (activeRoute) {
          activeRoute.pois.forEach((poi) => {
            if (visitedIds.has(poi.id)) return;
            if (alertedPoisRef.current.has(poi.id)) return;
            const dist = haversine(latitude, longitude, poi.lat, poi.lng);
            if (dist <= PROXIMITY_THRESHOLD) {
              alertedPoisRef.current.add(poi.id);
              notifRef.current?.({ poi, distance: Math.round(dist) });
            }
          });
        }
      },
      (err) => {
        setGeoPermission('denied');
        setGeoError(
          err.code === 1
            ? 'Permissão de localização negada. Habilite nas configurações do navegador.'
            : 'Não foi possível obter sua localização.'
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }
    );
  }, [activeRoute, visitedIds]);

  // Reset alerted cache when route changes
  useEffect(() => {
    alertedPoisRef.current = new Set();
  }, [activeRoute?.id]);

  // Auto-start watching when route is active
  useEffect(() => {
    if (activeRoute) requestGeo();
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [activeRoute?.id]);

  // Browser Notification API (for background-ish alerts)
  const requestNotifPermission = useCallback(async () => {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    const result = await Notification.requestPermission();
    return result === 'granted';
  }, []);

  const sendBrowserNotif = useCallback((title, body, icon = '📍') => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    new Notification(title, { body, icon: '/favicon.ico', tag: 'explora-bsb-proximity' });
  }, []);

  return { userPos, geoError, geoPermission, requestGeo, requestNotifPermission, sendBrowserNotif };
}

// Sort POIs by proximity to a given position
export function sortPoisByProximity(pois, userLat, userLng) {
  return [...pois].sort((a, b) => {
    const da = haversine(userLat, userLng, a.lat, a.lng);
    const db = haversine(userLat, userLng, b.lat, b.lng);
    return da - db;
  });
}