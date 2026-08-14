window.ErrorEngine = {
  getStorageKey(username) {
    return `oi2_errors_${username}`;
  },
  
  loadErrors(username) {
    const data = localStorage.getItem(this.getStorageKey(username));
    return data ? JSON.parse(data) : [];
  },
  
  saveErrors(username, errors) {
    localStorage.setItem(this.getStorageKey(username), JSON.stringify(errors));
  },
  
  recordError(username, correctWord, userAnswer, ruleId, exerciseType) {
    const errors = this.loadErrors(username);
    errors.push({
      timestamp: Date.now(),
      correctWord,
      userAnswer,
      ruleId,
      exerciseType
    });
    this.saveErrors(username, errors);
  },
  
  getErrors(username) {
    return this.loadErrors(username);
  },
  
  getWordErrorFrequency(username, word) {
    const errors = this.loadErrors(username);
    return errors.filter(e => e.correctWord === word).length;
  },
  
  getWeakestRules(username, topN) {
    const errors = this.loadErrors(username);
    const ruleStats = {};
    
    errors.forEach(e => {
      if (!ruleStats[e.ruleId]) {
        ruleStats[e.ruleId] = { errors: 0, attempts: 0 };
      }
      ruleStats[e.ruleId].errors++;
    });
    
    return Object.keys(ruleStats)
      .map(ruleId => ({
        ruleId,
        errors: ruleStats[ruleId].errors,
        accuracy: 0, // Placeholder
        totalAttempts: ruleStats[ruleId].errors // Placeholder
      }))
      .sort((a, b) => b.errors - a.errors)
      .slice(0, topN);
  },
  
  getReinforcementWords(username) {
    const errors = this.loadErrors(username);
    const wordCounts = {};
    errors.forEach(e => {
      wordCounts[e.correctWord] = (wordCounts[e.correctWord] || 0) + 1;
    });
    
    return Object.keys(wordCounts).filter(word => wordCounts[word] >= 2 && !this.checkMastery(username, word));
  },
  
  checkMastery(username, word) {
    const masteryKey = `oi2_mastery_${username}`;
    const masteryData = JSON.parse(localStorage.getItem(masteryKey) || '{}');
    return !!masteryData[word];
  },

  getErrorPatterns(username) {
    const errors = this.loadErrors(username);
    const patterns = [];
    
    const bvErrors = errors.filter(e => 
      (e.correctWord.includes('b') && e.userAnswer.includes('v')) ||
      (e.correctWord.includes('v') && e.userAnswer.includes('b'))
    );
    
    if (bvErrors.length > 2) {
      patterns.push({
        pattern: 'Confusión b/v',
        frequency: bvErrors.length,
        examples: bvErrors.map(e => e.userAnswer).slice(0, 3)
      });
    }
    
    return patterns;
  }
};
