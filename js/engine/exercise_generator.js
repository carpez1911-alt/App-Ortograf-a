window.ExerciseGenerator = {
  generateSet(options) {
    const { count = 10, ruleId, difficulty, adaptiveMode, username } = options;
    const exercises = [];
    let sourceWords = window.WORDS_BANK || [];
    
    if (ruleId) {
      sourceWords = sourceWords.filter(w => w.rules && w.rules.includes(ruleId));
    }
    if (difficulty) {
      sourceWords = sourceWords.filter(w => w.difficulty === difficulty);
    }
    
    if (sourceWords.length === 0) return [];
    
    const types = ['MULTIPLE_CHOICE', 'FILL_BLANK', 'CLASSIFY_ACCENT', 'COMPLETE_WORD', 'TRUE_FALSE'];
    
    for (let i = 0; i < count; i++) {
      const wordObj = sourceWords[Math.floor(Math.random() * sourceWords.length)];
      const type = types[Math.floor(Math.random() * types.length)];
      exercises.push(this.createExercise(wordObj, type, i));
    }
    
    return exercises;
  },

  createExercise(wordObj, type, index) {
    const id = `ex_${Date.now()}_${index}`;
    const ruleName = wordObj.rules ? wordObj.rules[0] : 'Ortografía General';
    
    if (type === 'MULTIPLE_CHOICE') {
      const options = [wordObj.word, ...wordObj.distractors].sort(() => 0.5 - Math.random());
      return {
        id, type,
        question: `¿Cuál es la escritura correcta?`,
        options,
        correctAnswer: wordObj.word,
        ruleId: ruleName, ruleName,
        difficulty: wordObj.difficulty,
        wordData: wordObj,
        explanation: wordObj.explanation,
        hint: `Recuerda la regla de ${ruleName}`
      };
    } else if (type === 'FILL_BLANK') {
      const blanked = wordObj.word.replace(/[aeiouáéíóú]/gi, '_');
      return {
        id, type,
        question: `Completa las vocales: ${blanked}`,
        options: null,
        correctAnswer: wordObj.word,
        ruleId: ruleName, ruleName,
        difficulty: wordObj.difficulty,
        wordData: wordObj,
        explanation: wordObj.explanation,
        hint: null
      };
    } else if (type === 'CLASSIFY_ACCENT') {
      return {
        id, type,
        question: `¿Qué tipo de palabra es '${wordObj.word}' según su acento?`,
        options: ['aguda', 'grave', 'esdrújula', 'sobresdrújula'],
        correctAnswer: wordObj.accentType || 'aguda',
        ruleId: 'ACENTUACION', ruleName: 'Acentuación',
        difficulty: wordObj.difficulty,
        wordData: wordObj,
        explanation: wordObj.explanation,
        hint: null
      };
    } else if (type === 'TRUE_FALSE') {
      const isTrue = Math.random() > 0.5;
      const testWord = isTrue ? wordObj.word : (wordObj.distractors[0] || wordObj.word);
      return {
        id, type,
        question: `La palabra "${testWord}" está escrita correctamente. ¿Verdadero o Falso?`,
        options: ['Verdadero', 'Falso'],
        correctAnswer: isTrue ? 'Verdadero' : 'Falso',
        ruleId: ruleName, ruleName,
        difficulty: wordObj.difficulty,
        wordData: wordObj,
        explanation: wordObj.explanation,
        hint: null
      };
    } else {
      // COMPLETE_WORD
      return {
        id, type: 'COMPLETE_WORD',
        question: `Escribe la palabra correctamente: ${wordObj.example ? wordObj.example.replace(wordObj.word, '_____') : '______'}`,
        options: null,
        correctAnswer: wordObj.word,
        ruleId: ruleName, ruleName,
        difficulty: wordObj.difficulty,
        wordData: wordObj,
        explanation: wordObj.explanation,
        hint: `La palabra es de la familia de: ${wordObj.family ? wordObj.family.join(', ') : 'desconocida'}`
      };
    }
  },
  
  generateFromReading(readingContent, count) {
    return this.generateSet({ count });
  },
  
  generateReinforcement(username, count) {
    return this.generateSet({ count, adaptiveMode: true, username });
  }
};
