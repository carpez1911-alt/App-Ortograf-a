/**
 * Pruebas deterministas del motor ortográfico y del generador de ejercicios.
 * Se pueden ejecutar desde la vista Repositorio o desde la consola.
 */
window.AppTestSuite = {
  accentCases: {
    fue: 'Monosílaba', dio: 'Monosílaba', vio: 'Monosílaba', guion: 'Monosílaba',
    sol: 'Monosílaba', pan: 'Monosílaba', hoy: 'Monosílaba', rey: 'Monosílaba', bien: 'Monosílaba',
    canción: 'Aguda', café: 'Aguda', volvió: 'Aguda', compás: 'Aguda', camión: 'Aguda',
    educación: 'Aguda', también: 'Aguda', reloj: 'Aguda', verdad: 'Aguda', tambor: 'Aguda',
    país: 'Aguda', raíz: 'Aguda', baúl: 'Aguda', sofá: 'Aguda', rubí: 'Aguda',
    colibrí: 'Aguda', pared: 'Aguda', motor: 'Aguda', feliz: 'Aguda', doctor: 'Aguda',
    día: 'Grave', frío: 'Grave', río: 'Grave', María: 'Grave', oído: 'Grave',
    caída: 'Grave', reúne: 'Grave', árbol: 'Grave', lápiz: 'Grave', casa: 'Grave',
    examen: 'Grave', joven: 'Grave', perro: 'Grave', guerra: 'Grave', pingüino: 'Grave',
    fácil: 'Grave', césped: 'Grave', azúcar: 'Grave', cárcel: 'Grave', carácter: 'Grave',
    álbum: 'Grave', tórax: 'Grave', crisis: 'Grave', volumen: 'Grave', parecía: 'Grave',
    música: 'Esdrújula', pájaro: 'Esdrújula', plátano: 'Esdrújula', océano: 'Esdrújula',
    aéreo: 'Esdrújula', héroe: 'Esdrújula', murciélago: 'Esdrújula', teléfono: 'Esdrújula',
    mágico: 'Esdrújula', brújula: 'Esdrújula', sábado: 'Esdrújula', matemática: 'Esdrújula',
    esdrújula: 'Esdrújula', sílaba: 'Esdrújula', lámpara: 'Esdrújula', química: 'Esdrújula',
    dígamelo: 'Sobresdrújula', cuéntamelo: 'Sobresdrújula', llévatelo: 'Sobresdrújula',
    devuélvemelo: 'Sobresdrújula', explícaselo: 'Sobresdrújula'
  },

  syllableCases: {
    día: ['dí', 'a'],
    raíz: ['ra', 'íz'],
    música: ['mú', 'si', 'ca'],
    parecía: ['pa', 're', 'cí', 'a'],
    aéreo: ['a', 'é', 're', 'o'],
    búho: ['bú', 'ho'],
    pingüino: ['pin', 'güi', 'no'],
    guerra: ['guer', 'ra'],
    inscribir: ['ins', 'cri', 'bir'],
    perro: ['per', 'ro']
  },

  runAll() {
    const errors = [];
    let passed = 0;
    let total = 0;
    const check = (condition, message) => {
      total++;
      if (condition) passed++;
      else errors.push(message);
    };

    Object.entries(this.accentCases).forEach(([word, expected]) => {
      const result = window.OrthographyEngine.analyzeWord(word);
      check(result.category === expected, `"${word}": se esperaba ${expected} y se obtuvo ${result.category}.`);
    });

    Object.entries(this.syllableCases).forEach(([word, expected]) => {
      const result = window.OrthographyEngine.syllabify(word);
      check(
        JSON.stringify(result) === JSON.stringify(expected),
        `"${word}": se esperaba ${expected.join('-')} y se obtuvo ${result.join('-')}.`
      );
    });

    const unicodeWords = window.OrthographyEngine.tokenize('El pingüino llegó en un día frío.');
    check(unicodeWords.includes('pingüino'), 'El tokenizador debe conservar la diéresis.');

    (window.WORDS_DATA || []).forEach(wordObj => {
      const complete = window.ExerciseEngine.createExercise(wordObj, window.ExerciseTypes.COMPLETE_LETTER);
      check(complete.question.includes('_'), `El ejercicio de "${wordObj.word}" debe ocultar una letra.`);

      const selection = window.ExerciseEngine.createExercise(wordObj, window.ExerciseTypes.SELECT_CORRECT);
      check(selection.options.length >= 3, `"${wordObj.word}" debe tener al menos tres opciones únicas.`);
      check(new Set(selection.options).size === selection.options.length, `"${wordObj.word}" tiene opciones repetidas.`);
      check(selection.options.includes(selection.correctAnswer), `"${wordObj.word}" no aparece entre las opciones de selección.`);

      const sentence = window.ExerciseEngine.createExercise(wordObj, window.ExerciseTypes.COMPLETE_SENTENCE);
      check(sentence.options.includes(sentence.correctAnswer), `"${wordObj.word}" no aparece entre las opciones de la oración.`);
    });

    for (let iteration = 0; iteration < 100; iteration++) {
      (window.WORDS_DATA || []).forEach(wordObj => {
        const selection = window.ExerciseEngine.createExercise(wordObj, window.ExerciseTypes.SELECT_CORRECT);
        check(
          selection.options.includes(selection.correctAnswer),
          `Simulación ${iteration + 1}: falta la respuesta correcta para "${wordObj.word}".`
        );
      });
    }

    const hielo = (window.WORDS_DATA || []).find(item => item.word === 'hielo');
    const hieloOptions = new Set();
    for (let iteration = 0; iteration < 100; iteration++) {
      const exercise = window.ExerciseEngine.createExercise(hielo, window.ExerciseTypes.SELECT_CORRECT);
      exercise.options.forEach(option => hieloOptions.add(option));
    }
    check(hieloOptions.has('hielo'), 'La respuesta "hielo" siempre debe estar disponible.');
    check(!hieloOptions.has('hiélo'), 'La práctica de H no debe mezclar el distractor de tilde "hiélo".');

    const report = { total, passed, failed: total - passed, errors };
    console.log(`Pruebas finalizadas: ${passed}/${total} aprobadas.`);
    if (errors.length) console.error(errors);
    return report;
  },

  run50Simulations() {
    return this.runAll();
  }
};
