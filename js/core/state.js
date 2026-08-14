window.AppState = {
  user: null,
  stats: { xp: 0, level: 1, streak: 0, totalExercises: 0, correctAnswers: 0 },
  errorNotebook: [],
  unlockedAchievements: [],
  currentView: 'login',
  settings: {},
  listeners: [],
  
  subscribe(callback) {
    this.listeners.push(callback);
  },
  
  notify() {
    this.listeners.forEach(cb => cb(this));
  },
  
  setView(name) {
    this.currentView = name;
    this.notify();
  },
  
  setUser(user) {
    this.user = user;
    this.save();
    this.notify();
  },
  
  updateStats(updater) {
    this.stats = updater(this.stats);
    this.save();
    this.notify();
  },
  
  addError(error) {
    this.errorNotebook.push(error);
    this.save();
  },
  
  markErrorFixed(id) {
    this.errorNotebook = this.errorNotebook.filter(e => e.id !== id);
    this.save();
    this.notify();
  },
  
  load() {
    const data = window.StorageManager.get('state', null);
    if (data) {
      this.user = data.user;
      this.stats = data.stats || this.stats;
      this.errorNotebook = data.errorNotebook || [];
      this.unlockedAchievements = data.unlockedAchievements || [];
      this.settings = data.settings || {};
    }
  },
  
  save() {
    window.StorageManager.set('state', {
      user: this.user,
      stats: this.stats,
      errorNotebook: this.errorNotebook,
      unlockedAchievements: this.unlockedAchievements,
      settings: this.settings
    });
  }
};
