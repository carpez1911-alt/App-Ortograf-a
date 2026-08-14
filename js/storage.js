/**
 * Gestor de Almacenamiento Local y Persistencia Offline
 */

const STORAGE_KEYS = {
  USER_PROFILE: 'oi_user_profile',
  USER_STATS: 'oi_user_stats',
  ERROR_NOTEBOOK: 'oi_error_notebook',
  ACHIEVEMENTS: 'oi_unlocked_achievements',
  SETTINGS: 'oi_app_settings',
  SYNC_QUEUE: 'oi_sync_queue',
  COMMUNITY_READINGS: 'oi_community_readings',
  USER_RATINGS: 'oi_user_ratings'
};

window.Storage = {
  get(key, defaultValue = null) {
    try {
      const data = localStorage.getItem(STORAGE_KEYS[key] || key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      console.error('Error al leer de localStorage:', e);
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(STORAGE_KEYS[key] || key, JSON.stringify(value));
    } catch (e) {
      console.error('Error al guardar en localStorage:', e);
    }
  },

  remove(key) {
    localStorage.removeItem(STORAGE_KEYS[key] || key);
  },

  clearAll() {
    Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
  },

  addToSyncQueue(action, payload) {
    const queue = this.get('SYNC_QUEUE', []);
    queue.push({ id: Date.now(), action, payload, timestamp: new Date().toISOString() });
    this.set('SYNC_QUEUE', queue);
  },

  getSyncQueue() {
    return this.get('SYNC_QUEUE', []);
  },

  clearSyncQueue() {
    this.set('SYNC_QUEUE', []);
  },

  getForUser(key, username, defaultValue = null) {
    if (!username) return defaultValue;
    return this.get(`${STORAGE_KEYS[key] || key}:${String(username).toLowerCase()}`, defaultValue);
  },

  setForUser(key, username, value) {
    if (!username) return;
    this.set(`${STORAGE_KEYS[key] || key}:${String(username).toLowerCase()}`, value);
  }
};
