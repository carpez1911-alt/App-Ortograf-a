/**
 * Sistema de Gamificación (XP, Niveles, Rachas e Insignias)
 */

window.Gamification = {
  addXp(amount, reason = '') {
    const currentStats = window.state.stats;
    const oldXp = currentStats.xp || 0;
    const newXp = oldXp + amount;

    const oldLevelObj = this.getLevelForXp(oldXp);
    const newLevelObj = this.getLevelForXp(newXp);

    window.state.updateStats({
      xp: newXp,
      level: newLevelObj.level
    });

    window.showToast(`+${amount} XP ${reason}`, 'success', '⭐');

    if (newLevelObj.level > oldLevelObj.level) {
      window.playSound('level_up');
      window.triggerConfetti();
      window.showToast(`🎉 ¡FELICIDADES! Subiste al Nivel ${newLevelObj.level}: ${newLevelObj.name}`, 'success', '🏆');
    }

    this.checkAchievements();
  },

  getLevelForXp(xp) {
    const levels = window.CONFIG.LEVELS;
    for (let i = levels.length - 1; i >= 0; i--) {
      if (xp >= levels[i].minXp) {
        return levels[i];
      }
    }
    return levels[0];
  },

  getNextLevelInfo(xp) {
    const currentLevel = this.getLevelForXp(xp);
    const nextLevel = window.CONFIG.LEVELS.find(l => l.level === currentLevel.level + 1);

    if (!nextLevel) {
      return { currentXp: xp, nextMinXp: currentLevel.minXp, progressPercent: 100 };
    }

    const xpInLevel = xp - currentLevel.minXp;
    const neededInLevel = nextLevel.minXp - currentLevel.minXp;
    const progressPercent = Math.min(100, Math.floor((xpInLevel / neededInLevel) * 100));

    return {
      currentLevel,
      nextLevel,
      progressPercent
    };
  },

  updateStreak() {
    const today = window.getLocalDateKey();
    const stats = window.state.stats;
    const lastDate = stats.lastPracticeDate;

    if (lastDate === today) return;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = window.getLocalDateKey(yesterday);

    let newStreak = stats.streak || 1;
    if (lastDate === yesterdayKey) {
      newStreak += 1;
    } else {
      newStreak = 1;
    }

    const bestStreak = Math.max(newStreak, stats.bestStreak || 1);

    window.state.updateStats({
      streak: newStreak,
      bestStreak: bestStreak,
      lastPracticeDate: today
    });

    if (newStreak > 1) {
      window.showToast(`🔥 ¡Mantienes una racha de ${newStreak} días!`, 'info', '🔥');
    }
  },

  checkAchievements() {
    const stats = window.state.stats;
    (window.ACHIEVEMENTS_DATA || []).forEach(ach => {
      if (!window.state.unlockedAchievements.includes(ach.id)) {
        if (ach.condition(stats)) {
          if (window.state.unlockAchievement(ach.id)) {
            window.playSound('achievement');
            window.triggerConfetti();
            window.showToast(`🏆 ¡NUEVA INSIGNIA!: ${ach.title}`, 'success', ach.icon);
          }
        }
      }
    });
  }
};
