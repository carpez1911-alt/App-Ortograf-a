window.StorageManager = {
  get(key, defaultVal) {
    const val = localStorage.getItem(window.APP_CONFIG.STORAGE_PREFIX + key);
    return val ? JSON.parse(val) : defaultVal;
  },
  set(key, val) {
    localStorage.setItem(window.APP_CONFIG.STORAGE_PREFIX + key, JSON.stringify(val));
  },
  remove(key) {
    localStorage.removeItem(window.APP_CONFIG.STORAGE_PREFIX + key);
  },
  clear() {
    Object.keys(localStorage).forEach(k => {
      if (k.startsWith(window.APP_CONFIG.STORAGE_PREFIX)) localStorage.removeItem(k);
    });
  },
  getAll() {
    const result = {};
    Object.keys(localStorage).forEach(k => {
      if (k.startsWith(window.APP_CONFIG.STORAGE_PREFIX)) {
        result[k] = JSON.parse(localStorage.getItem(k));
      }
    });
    return result;
  }
};
