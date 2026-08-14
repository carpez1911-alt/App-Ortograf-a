/**
 * Suite de Pruebas Automatizadas y Simulaciones Ortográficas
 */

window.AppTestSuite = {
  /**
   * Ejecuta 50 simulacros completos de generación y validación de ejercicios
   */
  run50Simulations() {
    console.log('🧪 Iniciando 50 simulacros de verificación ortográfica...');
    let passed = 0;
    let failed = 0;
    const errorsLog = [];

    for (let sim = 1; sim <= 50; sim++) {
      try {
        // Seleccionar aleatoriamente un modo de simulación
        const rules = window.RULES_DATA || [];
        const randomRule = rules[sim % rules.length];
        const readings = window.READINGS_DATA || [];
        const randomReading = readings[sim % readings.length];

        let exerciseSet = [];
        if (sim % 3 === 0) {
          exerciseSet = window.ExerciseEngine.generateSet({ ruleId: randomRule.id, count: 10 });
        } else if (sim % 3 === 1) {
          exerciseSet = window.ExerciseEngine.generateSet({ readingContent: randomReading.content, count: 10 });
        } else {
          exerciseSet = window.ExerciseEngine.generateSet({ count: 10 });
        }

        exerciseSet.forEach((ex, idx) => {
          // 1. Verificar que la respuesta correcta no sea vacía
          if (!ex.correctAnswer || String(ex.correctAnswer).trim() === '') {
            throw new Error(`Simulacro #${sim} Ex #${idx + 1}: Respuesta correcta vacía.`);
          }

          // 2. Si el ejercicio es de TILDES o CLASSIFY_ACCENT, verificar concordancia
          if (ex.type === window.ExerciseTypes.TILDES) {
            if (!/[áéíóú]/i.test(ex.correctAnswer)) {
              throw new Error(`Simulacro #${sim} Ex #${idx + 1}: Ejercicio de Tildes en palabra sin tilde ("${ex.correctAnswer}").`);
            }
          }

          if (ex.type === window.ExerciseTypes.CLASSIFY_ACCENT) {
            const validCategories = ['Aguda', 'Grave', 'Esdrújula'];
            if (!validCategories.includes(ex.correctAnswer)) {
              throw new Error(`Simulacro #${sim} Ex #${idx + 1}: Categoría de acentuación inválida ("${ex.correctAnswer}").`);
            }

            // Verificar palabra específica "música" -> Esdrújula
            if (ex.wordObj?.word?.toLowerCase() === 'música' && ex.correctAnswer !== 'Esdrújula') {
              throw new Error(`Simulacro #${sim}: "música" fue clasificada como "${ex.correctAnswer}" en lugar de Esdrújula.`);
            }

            // Verificar palabra específica "día" -> Grave
            if (ex.wordObj?.word?.toLowerCase() === 'día' && ex.correctAnswer !== 'Grave') {
              throw new Error(`Simulacro #${sim}: "día" fue clasificada como "${ex.correctAnswer}" en lugar de Grave.`);
            }
          }

          // 3. Probar validación de respuesta correcta
          const validationResult = window.ExerciseEngine.validateAnswer(ex, ex.correctAnswer);
          if (!validationResult.isCorrect) {
            throw new Error(`Simulacro #${sim} Ex #${idx + 1}: Fallo al validar la respuesta correcta para "${ex.correctAnswer}".`);
          }
        });

        passed++;
      } catch (err) {
        failed++;
        errorsLog.push(err.message);
        console.error(`❌ Fallo en Simulacro #${sim}:`, err.message);
      }
    }

    const report = {
      total: 50,
      passed,
      failed,
      errors: errorsLog
    };

    console.log(`✅ Simulacros finalizados. Pasados: ${passed}/50. Fallidos: ${failed}/50.`);
    return report;
  }
};
