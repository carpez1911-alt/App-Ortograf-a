window.GamificationEngine = {
  LEVELS: [
    { level: 1, name: "Aprendiz de las Letras", minXp: 0, maxXp: 100 },
    { level: 2, name: "Buscador de Tildes", minXp: 101, maxXp: 300 },
    { level: 3, name: "Explorador Ortográfico", minXp: 301, maxXp: 600 },
    { level: 4, name: "Cazador de Palabras", minXp: 601, maxXp: 1000 },
    { level: 5, name: "Guardián del Diccionario", minXp: 1001, maxXp: 1500 },
    { level: 6, name: "Caballero de la Gramática", minXp: 1501, maxXp: 2100 },
    { level: 7, name: "Mago de las Sílabas", minXp: 2101, maxXp: 2800 },
    { level: 8, name: "Héroe de la Escritura", minXp: 2801, maxXp: 3600 },
    { level: 9, name: "Defensor del Lenguaje", minXp: 3601, maxXp: 4500 },
    { level: 10, name: "Maestro de las Vocales", minXp: 4501, maxXp: 5500 },
    { level: 11, name: "Sabio de las Consonantes", minXp: 5501, maxXp: 6600 },
    { level: 12, name: "Erudito de los Acentos", minXp: 6601, maxXp: 7800 },
    { level: 13, name: "Alquimista de Frases", minXp: 7801, maxXp: 9100 },
    { level: 14, name: "Comandante de Textos", minXp: 9101, maxXp: 10500 },
    { level: 15, name: "Genio de la Ortografía", minXp: 10501, maxXp: 12000 },
    { level: 16, name: "Oráculo del Idioma", minXp: 12001, maxXp: 13600 },
    { level: 17, name: "Titán de las Letras", minXp: 13601, maxXp: 15300 },
    { level: 18, name: "Leyenda Literaria", minXp: 15301, maxXp: 17100 },
    { level: 19, name: "Emperador del Español", minXp: 17101, maxXp: 19000 },
    { level: 20, name: "Dios de la Ortografía", minXp: 19001, maxXp: 999999 }
  ],
  ACHIEVEMENTS: [
    { id: "first_blood", name: "Primera Sangre", description: "Completa tu primer ejercicio", xp: 50 },
    { id: "perfect_score", name: "Perfección", description: "Saca 100% en un set", xp: 100 },
    { id: "streak_3", name: "Racha Inicial", description: "Mantén una racha de 3 días", xp: 150 },
    { id: "streak_7", name: "Racha Semanal", description: "Mantén una racha de 7 días", xp: 300 },
    { id: "master_b", name: "Maestro de la B", description: "Domina 50 palabras con B", xp: 200 }
  ],
  
  getXp(username) {
    return parseInt(localStorage.getItem(`oi2_xp_${username}`) || '0');
  },
  
  addXp(username, amount, reason) {
    let xp = this.getXp(username);
    const oldLevel = this.getLevel(username).level;
    xp += amount;
    localStorage.setItem(`oi2_xp_${username}`, xp);
    const newLevelInfo = this.getLevel(username);
    return {
      newTotal: xp,
      levelUp: newLevelInfo.level > oldLevel,
      newLevel: newLevelInfo.level
    };
  },
  
  getLevel(username) {
    const xp = this.getXp(username);
    const levelInfo = this.LEVELS.find(l => xp >= l.minXp && xp <= l.maxXp) || this.LEVELS[this.LEVELS.length - 1];
    return {
      level: levelInfo.level,
      name: levelInfo.name,
      minXp: levelInfo.minXp,
      maxXp: levelInfo.maxXp,
      progress: ((xp - levelInfo.minXp) / (levelInfo.maxXp - levelInfo.minXp)) * 100
    };
  },
  
  getStreak(username) {
    return parseInt(localStorage.getItem(`oi2_streak_${username}`) || '0');
  },
  
  updateStreak(username) {
    const lastLogin = localStorage.getItem(`oi2_last_login_${username}`);
    const today = new Date().toDateString();
    let streak = this.getStreak(username);
    
    if (lastLogin !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (lastLogin === yesterday.toDateString()) {
        streak += 1;
      } else {
        streak = 1;
      }
      localStorage.setItem(`oi2_streak_${username}`, streak);
      localStorage.setItem(`oi2_last_login_${username}`, today);
    }
    
    const maxStreak = parseInt(localStorage.getItem(`oi2_max_streak_${username}`) || '0');
    const isNewRecord = streak > maxStreak;
    if (isNewRecord) localStorage.setItem(`oi2_max_streak_${username}`, streak);
    
    return { currentStreak: streak, isNewRecord };
  },
  
  getAchievements(username) {
    const unlockedIds = JSON.parse(localStorage.getItem(`oi2_achievements_${username}`) || '[]');
    const unlocked = this.ACHIEVEMENTS.filter(a => unlockedIds.includes(a.id));
    const locked = this.ACHIEVEMENTS.filter(a => !unlockedIds.includes(a.id));
    return { unlocked, locked };
  },
  
  checkAchievements(username) {
    return [];
  },
  
  getDailyMissions(username) {
    return [
      { id: "m1", title: "Practica hoy", progress: 0, target: 1 },
      { id: "m2", title: "Acierta 10 palabras", progress: 0, target: 10 }
    ];
  },
  
  checkMissionProgress(username) {
    return [];
  },
  
  getCollections(username) {
    return [];
  },
  
  addToCollection(username, word, collection) {},
  
  getLeaderboard() {
    return [
      { username: "JuanPérez", xp: 15400 },
      { username: "AnaGarcía", xp: 12200 }
    ];
  }
};
