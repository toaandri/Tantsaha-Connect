export const STORAGE_KEYS = {
  // Auth
  AUTH_TOKEN: 'authToken',
  USER: 'user',
  LANGUAGE: 'langue',

  // Data
  CULTURES: 'cultures',
  OBSERVATIONS: 'observations',
  ADVICE: 'advice',
  WEATHER: 'meteo',

  // Localisation
  LOCATION: 'localisation',

  // Offline
  OFFLINE_QUEUE: 'tachesOffline',

  // Cache
  CACHE_PREFIX: 'cache_',

  // Settings
  THEME: 'theme',
  NOTIFICATIONS_ENABLED: 'notificationsEnabled',
  AUTO_SYNC_ENABLED: 'autoSyncEnabled',
};

export const getCacheKey = (key) => {
  return `${STORAGE_KEYS.CACHE_PREFIX}${key}`;
};

export const getCultureCacheKey = (cultureId) => {
  return getCacheKey(`culture_${cultureId}`);
};

export const getObservationCacheKey = (cultureId) => {
  return getCacheKey(`observations_${cultureId}`);
};

export default STORAGE_KEYS;