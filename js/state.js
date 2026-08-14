/**
 * Estado Centralizado Reactivo
 */

const initialStats = {
  xp: 0,
  level: 1,
  streak: 1,
  bestStreak: 1,
  lastPracticeDate: new Date().toISOString().split('T')[0],
  totalExercises: 0,
  correctAnswers: 0,
  incorrectAnswers: 0,
  readingsCompleted: 0,
  errorsFixed: 0,
  perfectSessions: 0,
  ruleAccuracy: {},
  ruleCount: {}
};

class StateManager {
  constructor() {
    this.listeners = [];
    this.user = window.Storage.get('USER_PROFILE', null);
    this.stats = window.Storage.get('USER_STATS', initialStats);
    this.errorNotebook = window.Storage.get('ERROR_NOTEBOOK', []);
    this.unlockedAchievements = window.Storage.get('ACHIEVEMENTS', ['FIRST_EXERCISE']);
    this.currentView = 'dashboard';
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
    this.notify();
  }

  updateStats(updater) {
    this.stats = typeof updater === 'function' ? updater(this.stats) : { ...this.stats, ...updater };
    window.Storage.set('USER_STATS', this.stats);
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
        date: new Date().toISOString().split('T')[0],
        attempts: 1,
        fixed: false,
        priority: 3
      });
    }
    window.Storage.set('ERROR_NOTEBOOK', this.errorNotebook);
    this.notify();
  }

  markErrorFixed(errorId) {
    const error = this.errorNotebook.find(e => e.id === errorId);
    if (error) {
      error.fixed = true;
      window.Storage.set('ERROR_NOTEBOOK', this.errorNotebook);
      this.updateStats(s => ({ ...s, errorsFixed: (s.errorsFixed || 0) + 1 }));
    }
  }

  unlockAchievement(achievementId) {
    if (!this.unlockedAchievements.includes(achievementId)) {
      this.unlockedAchievements.push(achievementId);
      window.Storage.set('ACHIEVEMENTS', this.unlockedAchievements);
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
