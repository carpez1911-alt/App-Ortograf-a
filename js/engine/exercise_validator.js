window.ExerciseValidator = {
  validate(exercise) {
    const errors = [];
    if (!exercise.id) errors.push("Falta ID");
    if (!exercise.type) errors.push("Falta tipo de ejercicio");
    if (!exercise.question) errors.push("Falta la pregunta");
    if (!exercise.correctAnswer) errors.push("Falta la respuesta correcta");
    
    if (exercise.type === 'MULTIPLE_CHOICE') {
      if (!exercise.options || exercise.options.length < 2) {
        errors.push("Opciones insuficientes para MULTIPLE_CHOICE");
      } else {
        if (!exercise.options.includes(exercise.correctAnswer)) {
          errors.push("La respuesta correcta no está entre las opciones");
        }
        const uniqueOptions = new Set(exercise.options);
        if (uniqueOptions.size !== exercise.options.length) {
          errors.push("Hay opciones duplicadas");
        }
      }
    }
    
    return { valid: errors.length === 0, errors };
  },
  
  validateSet(exercises) {
    const errors = [];
    const cleaned = [];
    const seenIds = new Set();
    const seenQuestions = new Set();
    
    exercises.forEach((ex, idx) => {
      const val = this.validate(ex);
      if (!val.valid) {
        errors.push(`Ejercicio ${idx} inválido: ${val.errors.join(', ')}`);
        return;
      }
      
      if (seenIds.has(ex.id)) {
        errors.push(`ID duplicado: ${ex.id}`);
        return;
      }
      if (seenQuestions.has(ex.question)) {
        errors.push(`Pregunta duplicada: ${ex.question}`);
        return;
      }
      
      seenIds.add(ex.id);
      seenQuestions.add(ex.question);
      cleaned.push(ex);
    });
    
    return { valid: errors.length === 0, errors, cleaned };
  },
  
  verifyAnswer(exercise, userAnswer) {
    const isCorrect = String(exercise.correctAnswer).trim().toLowerCase() === String(userAnswer).trim().toLowerCase();
    return {
      isCorrect,
      correctAnswer: exercise.correctAnswer,
      explanation: exercise.explanation || 'Explicación no disponible.'
    };
  }
};
