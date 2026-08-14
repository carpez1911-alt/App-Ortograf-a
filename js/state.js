/**
 * Estado Centralizado Reactivo
 */

const createInitialStats = () => ({
  xp: 0,
  level: 1,
  streak: 1,
  bestStreak: 1,
  lastPracticeDate: window.getLocalDateKey(),
  totalExercises: 0,
  correctAnswers: 0,
  incorrectAnswers: 0,
  readingsCompleted: 0,
  errorsFixed: 0,
  perfectSessions: 0,
  ruleAccuracy: {},
  ruleCount: {}
});

class StateManager {
  constructor() {
    this.listeners = [];
    this.user = window.Storage.get('USER_PROFILE', null);
    this.loadUserState(this.user?.username);
    this.currentView = 'dashboard';
  }

  loadUserState(username) {
    this.stats = window.Storage.getForUser('USER_STATS', username, createInitialStats());
    this.errorNotebook = window.Storage.getForUser('ERROR_NOTEBOOK', username, []);
    this.unlockedAchievements = window.Storage.getForUser('ACHIEVEMENTS', username, ['FIRST_EXERCISE']);
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(fn => fn(this));
  }

  setUser(user) {
    this.user = user;
    window.Storage.set('USER_PROFILE', user);
    this.loadUserState(user?.username);
    this.notify();
  }

  updateStats(updater) {
    this.stats = typeof updater === 'function' ? updater(this.stats) : { ...this.stats, ...updater };
    window.Storage.setForUser('USER_STATS', this.user?.username, this.stats);
    this.notify();
  }

  addError(errorItem) {
    const existingIdx = this.errorNotebook.findIndex(e => e.word === errorItem.word && !e.fixed);
    if (existingIdx >= 0) {
      this.errorNotebook[existingIdx].attempts = (this.errorNotebook[existingIdx].attempts || 1) + 1;
      this.errorNotebook[existingIdx].lastDate = new Date().toISOString();
    } else {
      this.errorNotebook.unshift({
        id: 'err_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        word: errorItem.word,
        ruleId: errorItem.ruleId,
        userAnswer: errorItem.userAnswer,
        correctAnswer: errorItem.correctAnswer,
        explanation: errorItem.explanation,
        date: window.getLocalDateKey(),
        attempts: 1,
        fixed: false,
        priority: 3
      });
    }
    window.Storage.setForUser('ERROR_NOTEBOOK', this.user?.username, this.errorNotebook);
    this.notify();
  }

  markErrorFixed(errorId) {
    const error = this.errorNotebook.find(e => e.id === errorId);
    if (error) {
      error.fixed = true;
      window.Storage.setForUser('ERROR_NOTEBOOK', this.user?.username, this.errorNotebook);
      this.updateStats(s => ({ ...s, errorsFixed: (s.errorsFixed || 0) + 1 }));
    }
  }

  unlockAchievement(achievementId) {
    if (!this.unlockedAchievements.includes(achievementId)) {
      this.unlockedAchievements.push(achievementId);
      window.Storage.setForUser('ACHIEVEMENTS', this.user?.username, this.unlockedAchievements);
      this.notify();
      return true;
    }
    return false;
  }

  setView(viewName) {
    this.currentView = viewName;
    this.notify();
  }
}

window.state = new StateManager();
