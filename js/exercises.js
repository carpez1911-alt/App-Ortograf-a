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
 * Determina algorítmicamente la clasificación de acentuación (Aguda, Grave, Esdrújula)
 */
function classifyAccentWord(word) {
  const clean = word.toLowerCase().trim();

  // Si tiene tilde explícita
  if (/[áéíóú]/.test(clean)) {
    if (/[áéíóú][^aeiouáéíóú]*[aeiouáéíóú][^aeiouáéíóú]*$/i.test(clean)) {
      // Tilde en la antepenúltima sílaba -> Esdrújula (ej. música, pájaro, plátano)
      return { category: 'Esdrújula', rule: 'Palabra Esdrújula: La fuerza de voz está en la antepenúltima sílaba y TODAS llevan tilde.' };
    }
    if (/[áéíóú][^aeiouáéíóú]*[aeiouáéíóú]?$/i.test(clean) && !/[áéíóú]$/i.test(clean) && !/[áéíóú][ns]?$/i.test(clean)) {
      // Tilde en la penúltima sílaba -> Grave (ej. árbol, lápiz, día, frío)
      return { category: 'Grave', rule: 'Palabra Grave: La fuerza de voz está en la penúltima sílaba.' };
    }
    // Tilde en la última sílaba -> Aguda (ej. canción, café, volvió, compás)
    if (/[áéíóú][ns]?$/i.test(clean) || /[áéíóú]$/i.test(clean)) {
      return { category: 'Aguda', rule: 'Palabra Aguda: La fuerza de voz está en la última sílaba y termina en N, S o vocal.' };
    }
  }

  // Sin tilde: si termina en n, s o vocal -> Grave por defecto (ej. casa, perro, libro)
  if (/[aeiousn]$/i.test(clean)) {
    return { category: 'Grave', rule: 'Palabra Grave: Lleva la fuerza de voz en la penúltima sílaba.' };
  }

  // Sin tilde: termina en otra consonante (r, l, z, d...) -> Aguda (ej. tambor, relator, verdad)
  return { category: 'Aguda', rule: 'Palabra Aguda: Lleva la fuerza de voz en la última sílaba.' };
}

window.ExerciseEngine = class ExerciseEngine {
  /**
   * Extrae palabras ortográficamente relevantes de un texto
   */
  static extractWordsFromText(text) {
    const rawWords = text.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, ' ').split(/\s+/);
    const uniqueWords = [...new Set(rawWords.map(w => w.toLowerCase()))].filter(w => w.length >= 3);

    const extracted = [];
    uniqueWords.forEach(word => {
      // Buscar primero en el banco oficial
      const official = (window.WORDS_BANK || []).find(w => w.word.toLowerCase() === word);
      if (official) {
        extracted.push(official);
        return;
      }

      // Si no existe en el banco oficial, clasificar por su característica ortográfica principal
      let ruleId = null;
      let distractors = [];
      let explanation = `Palabra extraída de la lectura. Revisa su escritura correcta: "${word}".`;

      if (/[áéíóú]/i.test(word)) {
        ruleId = 'TILDES';
        const unaccented = word.normalize("NFD").replace(/[\u0300-\u066f]/g, "");
        distractors = [unaccented];
        const accentInfo = classifyAccentWord(word);
        explanation = `Lleva tilde. Es una palabra ${accentInfo.category}. ${accentInfo.rule}`;
      } else if (/^hie|^hue|^hui/i.test(word) || /^h/i.test(word)) {
        ruleId = 'H';
        distractors = [word.replace(/^h/i, ''), 'j' + word];
        explanation = 'Se escribe con H inicial según la regla de los diptongos hie-, hue-, hui-.';
      } else if (/b/i.test(word) && !/m/i.test(word)) {
        ruleId = 'BV';
        distractors = [word.replace(/b/gi, 'v')];
        explanation = `La palabra "${word}" se escribe con B.`;
      } else if (/mb/i.test(word)) {
        ruleId = 'BV';
        distractors = [word.replace(/mb/gi, 'nb')];
        explanation = 'Siempre se escribe B después de M (como en tambor).';
      } else if (/nv/i.test(word) || /v/i.test(word)) {
        ruleId = 'BV';
        distractors = [word.replace(/v/gi, 'b')];
        explanation = /nv/i.test(word) ? 'Siempre se escribe V después de N (como en enviar).' : `La palabra "${word}" se escribe con V.`;
      } else if (/ll/i.test(word)) {
        ruleId = 'LL_Y';
        distractors = [word.replace(/ll/gi, 'y')];
        explanation = 'Se escribe con LL.';
      } else if (/g/i.test(word)) {
        ruleId = 'GJ';
        distractors = [word.replace(/g/gi, 'j')];
        explanation = 'Se escribe con G.';
      }

      if (ruleId && distractors.length > 0 && distractors[0] !== word) {
        extracted.push({
          word,
          ruleId,
          difficulty: 2,
          category: 'Lectura',
          distractors: distractors.slice(0, 3),
          example: `En la lectura aparece la palabra "${word}".`,
          explanation
        });
      }
    });

    return extracted;
  }

  static generateSet({ ruleId = null, readingContent = null, count = 10 }) {
    const poolBase = window.WORDS_BANK || [];
    let pool = [...poolBase];

    if (ruleId) {
      pool = pool.filter(w => w.rules && w.rules.includes(ruleId));
    } else if (readingContent) {
      const customExtracted = this.extractWordsFromText(readingContent);
      if (customExtracted.length >= 3) {
        pool = customExtracted;
      } else {
        const textLower = readingContent.toLowerCase();
        pool = pool.filter(w => textLower.includes(w.word.toLowerCase()));
      }
    }

    if (pool.length === 0) pool = [...poolBase];

    // SHUFFLE THE POOL to avoid repeating the first N elements!
    pool.sort(() => 0.5 - Math.random());

    const exercises = [];

    for (let i = 0; i < count; i++) {
      const wordObj = pool[i % pool.length];
      
      // Seleccionar un tipo de ejercicio ADECUADO para la palabra específica
      let compatibleTypes = [window.ExerciseTypes.SELECT_CORRECT, window.ExerciseTypes.COMPLETE_LETTER, window.ExerciseTypes.COMPLETE_SENTENCE];
      
      if (wordObj.ruleId === 'TILDES' || /[áéíóú]/i.test(wordObj.word)) {
        compatibleTypes.push(window.ExerciseTypes.TILDES, window.ExerciseTypes.CLASSIFY_ACCENT);
      }

      const selectedType = compatibleTypes[i % compatibleTypes.length];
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
        let masked = wordObj.word;
        if (/^h/i.test(wordObj.word)) {
          masked = '_' + wordObj.word.substring(1);
        } else {
          masked = wordObj.word.replace(/[bvgjczsñáéíóú]/i, '_');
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
        const options = [wordObj.word, ...(wordObj.distractors || ['opcion2', 'opcion3'])].filter(Boolean).sort(() => 0.5 - Math.random());
        return {
          id: 'ex_' + Math.random().toString(36).substr(2, 6),
          type: window.ExerciseTypes.SELECT_CORRECT,
          title: 'Selecciona la opción escrita correctamente',
          question: `¿Cuál de las siguientes opciones está escrita de forma correcta?`,
          options: [...new Set(options)],
          correctAnswer: wordObj.word,
          wordObj,
          rule
        };
      }

      case window.ExerciseTypes.COMPLETE_SENTENCE: {
        const sentenceWithBlank = (wordObj.example || '').replace(new RegExp(wordObj.word, 'gi'), '_____');
        const options = [wordObj.word, ...(wordObj.distractors || [])].filter(Boolean).sort(() => 0.5 - Math.random());
        return {
          id: 'ex_' + Math.random().toString(36).substr(2, 6),
          type: window.ExerciseTypes.COMPLETE_SENTENCE,
          title: 'Completa la oración',
          question: sentenceWithBlank || `Completa la palabra: _____`,
          options: [...new Set(options)],
          correctAnswer: wordObj.word,
          wordObj,
          rule
        };
      }

      case window.ExerciseTypes.TILDES: {
        const unaccented = wordObj.word.normalize("NFD").replace(/[\u0300-\u066f]/g, "");
        const accentInfo = classifyAccentWord(wordObj.word);

        return {
          id: 'ex_' + Math.random().toString(36).substr(2, 6),
          type: window.ExerciseTypes.TILDES,
          title: 'Coloca la tilde correctamente',
          question: `Añade la tilde donde corresponda en la palabra: "${unaccented}"`,
          correctAnswer: wordObj.word,
          wordObj: {
            ...wordObj,
            explanation: wordObj.explanation || `La palabra "${wordObj.word}" es una palabra ${accentInfo.category}. ${accentInfo.rule}`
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
          options: ['Aguda', 'Grave', 'Esdrújula'],
          correctAnswer: accentInfo.category,
          wordObj: {
            ...wordObj,
            explanation: `La palabra "${wordObj.word}" es una palabra ${accentInfo.category}. ${accentInfo.rule}`
          },
          rule: window.RuleEngine.getRuleById('TILDES') || rule
        };
      }

      default: {
        const options = [wordObj.word, ...(wordObj.distractors || [])].sort(() => 0.5 - Math.random());
        return {
          id: 'ex_' + Math.random().toString(36).substr(2, 6),
          type: window.ExerciseTypes.SELECT_CORRECT,
          title: 'Práctica Ortográfica',
          question: `Selecciona la escritura correcta para esta palabra:`,
          options: [...new Set(options)],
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
