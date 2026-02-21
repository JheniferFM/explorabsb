const DEVICE_PROFILE_KEY = 'bsb_device_profile';
const LOCAL_CHECKINS_KEY = 'bsb_local_checkins';

const generateId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `device_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
};

export function getDeviceProfile() {
  try {
    const raw = localStorage.getItem(DEVICE_PROFILE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}

  const defaultProfile = {
    id: generateId(),
    name: `Explorador ${Math.floor(1000 + Math.random() * 9000)}`,
    created_date: new Date().toISOString(),
  };

  try {
    localStorage.setItem(DEVICE_PROFILE_KEY, JSON.stringify(defaultProfile));
  } catch {}

  return defaultProfile;
}

export function setDeviceProfileName(name) {
  const current = getDeviceProfile();
  const updated = {
    ...current,
    name: name?.trim() || current.name,
  };
  try {
    localStorage.setItem(DEVICE_PROFILE_KEY, JSON.stringify(updated));
  } catch {}
  return updated;
}

export function getLocalCheckIns() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_CHECKINS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveLocalCheckIns(checkIns) {
  try {
    localStorage.setItem(LOCAL_CHECKINS_KEY, JSON.stringify(checkIns));
  } catch {}
}

export function getLocalTokens() {
  return getLocalCheckIns().reduce((sum, checkIn) => sum + (checkIn.tokens_earned || 0), 0);
}

export { LOCAL_CHECKINS_KEY };
