export const CHECKIN_MAX_DISTANCE_METERS = 500;

const toRad = (value) => (value * Math.PI) / 180;

const calculateDistanceMeters = (fromLat, fromLng, toLat, toLng) => {
  const earthRadius = 6371000;
  const dLat = toRad(toLat - fromLat);
  const dLng = toRad(toLng - fromLng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(fromLat)) * Math.cos(toRad(toLat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(earthRadius * c);
};

export function validateCheckInProximity(poi, maxDistanceMeters = CHECKIN_MAX_DISTANCE_METERS) {
  return new Promise((resolve) => {
    if (!Number.isFinite(poi?.lat) || !Number.isFinite(poi?.lng)) {
      resolve({
        ok: false,
        distanceMeters: null,
        error: 'Local sem coordenadas válidas para confirmar a proximidade.',
      });
      return;
    }

    if (!navigator.geolocation) {
      resolve({
        ok: false,
        distanceMeters: null,
        error: 'Geolocalização indisponível no seu dispositivo.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const distanceMeters = calculateDistanceMeters(
          position.coords.latitude,
          position.coords.longitude,
          poi.lat,
          poi.lng
        );

        resolve({
          ok: distanceMeters <= maxDistanceMeters,
          distanceMeters,
          error:
            distanceMeters <= maxDistanceMeters
              ? ''
              : `Você está a ${distanceMeters}m. O check-in só é permitido em até ${maxDistanceMeters}m.`,
        });
      },
      () => {
        resolve({
          ok: false,
          distanceMeters: null,
          error: `Ative a localização para validar check-in em até ${maxDistanceMeters}m do local.`,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  });
}
