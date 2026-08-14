/**
 * Motor Generador y Validador de Ejercicios Ortográficos (Corregido y Optimizado)
 */

window.ExerciseTypes = {
  COMPLETE_LETTER: 'COMPLETE_LETTER',       // Ejercicio 1: Completa la letra (h_elo)
  SELECT_CORRECT: 'SELECT_CORRECT',         // Ejercicio 2: Selecciona la correcta (A. viaje, B. biaje...)
  CORRECT_WORD: 'CORRECT_WORD',             // Ejercicio 3: Corrige la palabra en una oración
  COMPLETE_SENTENCE: 'COMPLETE_SENTENCE',   // Ejercicio 4: Completa la frase ("El _ está congelado")
  DETECT_ERROR: 'DETECT_ERROR',             // Ejercicio 5: Detecta el error en una oración
  TILDES: 'TILDES',                         // Ejercicio 7: Coloca la tilde (musica -> música)
  CLASSIFY_ACCENT: 'CLASSIFY_ACCENT'        // Ejercicio 8: Clasificación (Aguda, Grave, Esdrújula)
};

/**
 * Conserva la API anterior, pero delega la clasificación al motor silábico.
 */
function classifyAccentWord(word) {
  const analysis = window.OrthographyEngine.analyzeWord(word);
  return {
    ...analysis,
    rule: window.OrthographyEngine.getAccentRule(analysis)
  };
}

window.ExerciseEngine = class ExerciseEngine {
  /**
   * Extrae palabras ortográficamente relevantes de un texto
   */
  static extractWordsFromText(text) {
    const rawWords = window.OrthographyEngine.tokenize(text)
      .map(word => window.OrthographyEngine.normalizeWord(word))
      .filter(word => word.length >= 3);
    const frequencies = rawWords.reduce((map, word) => {
      map.set(word, (map.get(word) || 0) + 1);
      return map;
    }, new Map());
    const uniqueWords = [...frequencies.keys()];
    const officialMap = new Map(
      (window.WORDS_DATA || []).map(item => [item.word.toLocaleLowerCase('es'), item])
    );

    const extracted = uniqueWords.map((word, firstIndex) => {
      const official = officialMap.get(word);
      if (official) {
        return {
          ...official,
          occurrences: frequencies.get(word),
          score: 100 + Math.min(frequencies.get(word) * 3, 15),
          firstIndex
        };
      }

      const detected = this.detectRule(word);
      if (!detected) return null;
      return {
        word,
        ruleId: detected.ruleId,
        difficulty: detected.difficulty || 2,
        category: 'Texto analizado',
        distractors: this.generateDistractors(word, detected.ruleId),
        example: this.findContextSentence(text, word),
        explanation: detected.explanation,
        occurrences: frequencies.get(word),
        score: detected.score + Math.min(frequencies.get(word) * 3, 15),
        firstIndex
      };
    }).filter(Boolean);

    return extracted.sort((a, b) => b.score - a.score || a.firstIndex - b.firstIndex);
  }

  static detectRule(word) {
    const analysis = window.OrthographyEngine.analyzeWord(word);
    if (analysis.hasWrittenAccent) {
      return {
        ruleId: 'TILDES',
        score: analysis.hiatuses.length ? 55 : 45,
        explanation: window.OrthographyEngine.explainAccent(word)
      };
    }
    if (/ü/i.test(word)) {
      return {
        ruleId: 'DIERESIS', score: 44,
        explanation: 'La diéresis indica que la u se pronuncia en las combinaciones güe y güi.'
      };
    }
    if (/^h(?:ie|ue|ui)/i.test(word)) {
      return {
        ruleId: 'H', score: 42,
        explanation: 'Las palabras que comienzan por hie-, hue- o hui- se escriben con h.'
      };
    }
    if (/m[bp]/i.test(word)) {
      return {
        ruleId: 'MB_MP', score: 40,
        explanation: 'Antes de b y p se escribe m.'
      };
    }
    if (/nv/i.test(word)) {
      return {
        ruleId: 'BV', score: 38,
        explanation: 'Después de n se escribe v.'
      };
    }
    if (/(?:aba|abas|ábamos|abais|aban)$/i.test(word)) {
      return {
        ruleId: 'BV', score: 36,
        explanation: 'Las terminaciones -aba del pretérito imperfecto se escriben con b.'
      };
    }
    if (/(?:illo|illa|illos|illas)$/i.test(word)) {
      return {
        ruleId: 'LL_Y', score: 35,
        explanation: 'Las terminaciones -illo e -illa se escriben con ll.'
      };
    }
    if (/(?:aje|ajes|eje|ejes)$/i.test(word)) {
      return {
        ruleId: 'GJ', score: 34,
        explanation: 'Las palabras terminadas en -aje o -eje se escriben con j.'
      };
    }
    if (/rr/i.test(word)) {
      return {
        ruleId: 'R_RR', score: 32,
        explanation: 'Entre vocales se escribe rr para representar el sonido fuerte.'
      };
    }
    return null;
  }

  static findContextSentence(text, word) {
    const sentences = String(text || '').split(/(?<=[.!?¡¿])\s+/);
    const match = sentences.find(sentence =>
      window.OrthographyEngine.tokenize(sentence)
        .some(token => window.OrthographyEngine.normalizeWord(token) === word)
    );
    return (match || `En el texto aparece la palabra "${word}".`).trim().slice(0, 240);
  }

  static stripAccent(word) {
    return word.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
  }

  static generateDistractors(word, ruleId) {
    const candidates = [];
    const add = value => {
      if (value && value.toLocaleLowerCase('es') !== word.toLocaleLowerCase('es')) candidates.push(value);
    };

    add(this.stripAccent(word));
    if (ruleId === 'H') {
      add(word.replace(/^h/i, ''));
      add(word.replace(/^h/i, 'g'));
    }
    if (ruleId === 'DIERESIS') {
      add(word.replace(/ü/i, 'u'));
      add(word.replace(/gü/i, 'gu'));
    }
    if (ruleId === 'BV' || ruleId === 'MB_MP') {
      add(word.replace(/b/i, 'v'));
      add(word.replace(/v/i, 'b'));
      add(word.replace(/mb/i, 'nb').replace(/mp/i, 'np'));
    }
    if (ruleId === 'GJ') {
      add(word.replace(/g/i, 'j'));
      add(word.replace(/j/i, 'g'));
    }
    if (ruleId === 'LL_Y') {
      add(word.replace(/ll/i, 'y'));
      add(word.replace(/y/i, 'll'));
    }
    if (ruleId === 'R_RR') {
      add(word.replace(/rr/i, 'r'));
      add(word.replace(/([^r])r([^r])/i, '$1rr$2'));
    }

    const accentable = ['a', 'e', 'i', 'o', 'u'];
    for (const vowel of accentable) {
      if (candidates.length >= 3) break;
      const accented = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }[vowel];
      add(word.replace(new RegExp(vowel, 'i'), accented));
    }

    return [...new Set(candidates)].slice(0, 3);
  }

  /**
   * Construye opciones sin permitir que el recorte aleatorio elimine la
   * respuesta correcta. La respuesta se añade después de seleccionar los
   * distractores y se mezcla al final.
   */
  static buildOptions(wordObj, limit = 4) {
    const correctAnswer = String(wordObj.word || '').normalize('NFC').trim();
    const correctKey = correctAnswer.toLocaleLowerCase('es');
    const seen = new Set([correctKey]);
    const uniqueDistractors = values => values.reduce((items, value) => {
      const clean = String(value || '').normalize('NFC').trim();
      const key = clean.toLocaleLowerCase('es');
      if (!clean || seen.has(key)) return items;
      seen.add(key);
      items.push(clean);
      return items;
    }, []);

    // Primero se usan alternativas revisadas del banco pedagógico. Las
    // generadas automáticamente solo completan los espacios que falten.
    const curated = uniqueDistractors(wordObj.distractors || []);
    const generated = uniqueDistractors(this.generateDistractors(correctAnswer, wordObj.ruleId));
    const requestedDistractors = Math.max(0, limit - 1);
    const selectedDistractors = this.shuffle(curated).slice(0, requestedDistractors);
    if (selectedDistractors.length < requestedDistractors) {
      selectedDistractors.push(
        ...this.shuffle(generated).slice(0, requestedDistractors - selectedDistractors.length)
      );
    }
    return this.shuffle([correctAnswer, ...selectedDistractors]);
  }

  static shuffle(items) {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled;
  }

  static getAdaptivePool() {
    const bank = [...(window.WORDS_DATA || [])];
    const errors = window.state?.errorNotebook || [];
    const accuracy = window.state?.stats?.ruleAccuracy || {};
    return this.shuffle(bank).sort((first, second) => {
      const firstErrors = errors.filter(item => !item.fixed && item.word === first.word).length;
      const secondErrors = errors.filter(item => !item.fixed && item.word === second.word).length;
      const firstPriority = firstErrors * 100 + (100 - (accuracy[first.ruleId] ?? 100));
      const secondPriority = secondErrors * 100 + (100 - (accuracy[second.ruleId] ?? 100));
      return secondPriority - firstPriority;
    });
  }

  static generateSet({ ruleId = null, readingContent = null, wordPool = null, count = 10 }) {
    let pool = wordPool ? [...wordPool] : this.getAdaptivePool();

    if (ruleId) {
      pool = pool.filter(w => w.ruleId === ruleId);
    } else if (readingContent) {
      const customExtracted = this.extractWordsFromText(readingContent);
      pool = customExtracted.length >= 3 ? customExtracted : pool;
    }

    if (pool.length === 0) pool = [...(window.WORDS_DATA || [])];
    pool = this.shuffle(pool);
    const exercises = [];

    for (let i = 0; i < count; i++) {
      const wordObj = pool[i % pool.length];
      let compatibleTypes = [window.ExerciseTypes.SELECT_CORRECT, window.ExerciseTypes.COMPLETE_LETTER];
      if (wordObj.example && wordObj.example.toLocaleLowerCase('es').includes(wordObj.word.toLocaleLowerCase('es'))) {
        compatibleTypes.push(window.ExerciseTypes.COMPLETE_SENTENCE);
      }
      if (wordObj.ruleId === 'TILDES' || /[áéíóú]/i.test(wordObj.word)) {
        compatibleTypes.push(window.ExerciseTypes.TILDES, window.ExerciseTypes.CLASSIFY_ACCENT);
      }
      const selectedType = compatibleTypes[Math.floor(Math.random() * compatibleTypes.length)];
      exercises.push(this.createExercise(wordObj, selectedType));
    }

    return exercises;
  }

  static createExercise(wordObj, type) {
    const rule = window.RuleEngine.getRuleById(wordObj.ruleId);
    
    // Si se solicitó TILDES pero la palabra NO tiene tilde, forzar a SELECT_CORRECT o CLASSIFY_ACCENT
    if (type === window.ExerciseTypes.TILDES && !/[áéíóú]/i.test(wordObj.word)) {
      type = window.ExerciseTypes.SELECT_CORRECT;
    }

    switch (type) {
      case window.ExerciseTypes.COMPLETE_LETTER: {
        const patterns = {
          H: /^h/i,
          BV: /[bv]/i,
          GJ: /[gj]/i,
          CSZ: /[csz]/i,
          LL_Y: /ll|y/i,
          MB_MP: /m(?=[bp])/i,
          R_RR: /rr|r/i,
          TILDES: /[áéíóú]/i,
          DIERESIS: /ü/i
        };
        const pattern = patterns[wordObj.ruleId] || /\p{L}/u;
        let masked = wordObj.word.replace(pattern, match => '_'.repeat(match.length));
        if (masked === wordObj.word) {
          const fallbackIndex = Math.max(1, Math.floor(wordObj.word.length / 2));
          masked = wordObj.word.slice(0, fallbackIndex) + '_' + wordObj.word.slice(fallbackIndex + 1);
        }
          
        return {
          id: 'ex_' + Math.random().toString(36).substr(2, 6),
          type: window.ExerciseTypes.COMPLETE_LETTER,
          title: 'Completa la letra faltante',
          question: `Escribe la palabra completa corrigiendo el espacio en blanco: "${masked}"`,
          correctAnswer: wordObj.word,
          wordObj,
          rule,
          hint: wordObj.example
        };
      }

      case window.ExerciseTypes.SELECT_CORRECT: {
        const options = this.buildOptions(wordObj, 4);
        return {
          id: 'ex_' + Math.random().toString(36).substr(2, 6),
          type: window.ExerciseTypes.SELECT_CORRECT,
          title: 'Selecciona la opción escrita correctamente',
          question: `¿Cuál de las siguientes opciones está escrita de forma correcta?`,
          options,
          correctAnswer: wordObj.word,
          wordObj,
          rule
        };
      }

      case window.ExerciseTypes.COMPLETE_SENTENCE: {
        const escapedWord = wordObj.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const sentenceWithBlank = (wordObj.example || '').replace(new RegExp(`\\b${escapedWord}\\b`, 'giu'), '_____');
        const options = this.buildOptions(wordObj, 4);
        return {
          id: 'ex_' + Math.random().toString(36).substr(2, 6),
          type: window.ExerciseTypes.COMPLETE_SENTENCE,
          title: 'Completa la oración',
          question: sentenceWithBlank || `Completa la palabra: _____`,
          options,
          correctAnswer: wordObj.word,
          wordObj,
          rule
        };
      }

      case window.ExerciseTypes.TILDES: {
        const unaccented = this.stripAccent(wordObj.word);
        const accentInfo = classifyAccentWord(wordObj.word);

        return {
          id: 'ex_' + Math.random().toString(36).substr(2, 6),
          type: window.ExerciseTypes.TILDES,
          title: 'Coloca la tilde correctamente',
          question: `Añade la tilde donde corresponda en la palabra: "${unaccented}"`,
          correctAnswer: wordObj.word,
          wordObj: {
            ...wordObj,
            explanation: window.OrthographyEngine.explainAccent(wordObj.word)
          },
          rule: window.RuleEngine.getRuleById('TILDES') || rule
        };
      }

      case window.ExerciseTypes.CLASSIFY_ACCENT: {
        const accentInfo = classifyAccentWord(wordObj.word);

        return {
          id: 'ex_' + Math.random().toString(36).substr(2, 6),
          type: window.ExerciseTypes.CLASSIFY_ACCENT,
          title: 'Clasificación de Acentuación',
          question: `¿Qué tipo de palabra es "${wordObj.word}" según su acento?`,
          options: ['Monosílaba', 'Aguda', 'Grave', 'Esdrújula', 'Sobresdrújula'],
          correctAnswer: accentInfo.category,
          wordObj: {
            ...wordObj,
            explanation: window.OrthographyEngine.explainAccent(wordObj.word)
          },
          rule: window.RuleEngine.getRuleById('TILDES') || rule
        };
      }

      default: {
        const options = this.buildOptions(wordObj, 4);
        return {
          id: 'ex_' + Math.random().toString(36).substr(2, 6),
          type: window.ExerciseTypes.SELECT_CORRECT,
          title: 'Práctica Ortográfica',
          question: `Selecciona la escritura correcta para esta palabra:`,
          options,
          correctAnswer: wordObj.word,
          wordObj,
          rule
        };
      }
    }
  }

  static validateAnswer(exercise, userInput) {
    const cleanUser = String(userInput || '').trim();
    const cleanCorrect = String(exercise.correctAnswer).trim();

    let isCorrect = false;

    if (exercise.type === window.ExerciseTypes.TILDES) {
      isCorrect = cleanUser === cleanCorrect;
    } else {
      isCorrect = cleanUser.toLowerCase() === cleanCorrect.toLowerCase();
    }

    return {
      isCorrect,
      userAnswer: cleanUser,
      correctAnswer: cleanCorrect,
      explanation: exercise.wordObj?.explanation || exercise.rule?.tip || 'Revisa la regla ortográfica correspondiente.',
      rule: exercise.rule,
      wordObj: exercise.wordObj
    };
  }
};
