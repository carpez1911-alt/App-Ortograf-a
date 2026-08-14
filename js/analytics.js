/**
 * Motor de Analítica Adaptativa e Inteligencia Pedagógica
 */

window.AnalyticsEngine = {
  recordExerciseResult(ruleId, isCorrect) {
    const stats = window.state.stats;
    const ruleCount = { ...(stats.ruleCount || {}) };
    const ruleAccuracy = { ...(stats.ruleAccuracy || {}) };

    const totalForRule = (ruleCount[ruleId] || 0) + 1;
    ruleCount[ruleId] = totalForRule;

    const previousAccuracy = ruleAccuracy[ruleId] || 100;
    const currentSuccess = isCorrect ? 100 : 0;
    const newAccuracy = Math.round(((previousAccuracy * (totalForRule - 1)) + currentSuccess) / totalForRule);
    ruleAccuracy[ruleId] = newAccuracy;

    window.state.updateStats({
      totalExercises: (stats.totalExercises || 0) + 1,
      correctAnswers: (stats.correctAnswers || 0) + (isCorrect ? 1 : 0),
      incorrectAnswers: (stats.incorrectAnswers || 0) + (isCorrect ? 0 : 1),
      ruleCount,
      ruleAccuracy
    });
  },

  getWeakestRule() {
    const stats = window.state.stats;
    const ruleAccuracy = stats.ruleAccuracy || {};

    let lowestRuleId = null;
    let minAccuracy = 101;

    Object.keys(ruleAccuracy).forEach(ruleId => {
      if (ruleAccuracy[ruleId] < minAccuracy) {
        minAccuracy = ruleAccuracy[ruleId];
        lowestRuleId = ruleId;
      }
    });

    const rules = window.RULES_DATA || [];
    if (!lowestRuleId) {
      return rules[0];
    }

    return rules.find(r => r.id === lowestRuleId) || rules[0];
  },

  getOverallAccuracy() {
    const stats = window.state.stats;
    if (!stats.totalExercises || stats.totalExercises === 0) return 100;
    return Math.round((stats.correctAnswers / stats.totalExercises) * 100);
  }
};
