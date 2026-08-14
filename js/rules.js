/**
 * Motor de Reglas Ortográficas
 */

window.RuleEngine = {
  getAllRules() {
    return (window.RULES_DATA || []).filter(r => r.active);
  },

  getRuleById(id) {
    return (window.RULES_DATA || []).find(r => r.id === id) || null;
  },

  getExplanation(ruleId, key) {
    const rule = this.getRuleById(ruleId);
    if (!rule) return 'Revisa la ortografía de esta palabra.';
    if (key && rule.explanations && rule.explanations[key]) {
      return rule.explanations[key];
    }
    return rule.description || rule.tip;
  }
};
