window.AccessibilityManager = {
  init() {
    this.applySettings();
  },
  applySettings() {
    document.documentElement.style.setProperty('--font-scale', this.getFontScale());
    document.documentElement.style.setProperty('--btn-scale', this.getButtonScale());
    if (this.isDarkMode()) document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    if (this.isHighContrast()) document.documentElement.setAttribute('data-contrast', 'high');
    else document.documentElement.removeAttribute('data-contrast');
    window.APP_CONFIG.ANIMATIONS_ENABLED = this.getAnimations();
    window.APP_CONFIG.SOUND_ENABLED = this.getVolume() > 0;
  },
  setFontScale(s) { window.StorageManager.set('access_font', s); this.applySettings(); },
  getFontScale() { return window.StorageManager.get('access_font', 1); },
  setButtonScale(s) { window.StorageManager.set('access_btn', s); this.applySettings(); },
  getButtonScale() { return window.StorageManager.get('access_btn', 1); },
  setVolume(v) { window.StorageManager.set('access_vol', v); this.applySettings(); },
  getVolume() { return window.StorageManager.get('access_vol', 1); },
  setAnimations(e) { window.StorageManager.set('access_anim', e); this.applySettings(); },
  getAnimations() { return window.StorageManager.get('access_anim', true); },
  toggleDarkMode() { window.StorageManager.set('access_dark', !this.isDarkMode()); this.applySettings(); },
  isDarkMode() { return window.StorageManager.get('access_dark', false); },
  toggleHighContrast() { window.StorageManager.set('access_hc', !this.isHighContrast()); this.applySettings(); },
  isHighContrast() { return window.StorageManager.get('access_hc', false); },
  setTTSRate(r) { window.StorageManager.set('access_tts', r); },
  getTTSRate() { return window.StorageManager.get('access_tts', 1); }
};
