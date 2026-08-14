/**
 * Logros / Insignias gamificadas
 */
window.ACHIEVEMENTS_DATA = [
  {
    id: 'FIRST_EXERCISE',
    title: 'Primer Paso',
    description: 'Completa tu primer ejercicio ortográfico.',
    icon: '🏅',
    category: 'Progreso',
    condition: (stats) => stats.totalExercises >= 1
  },
  {
    id: 'CORRECT_10',
    title: 'Ojo de Águila',
    description: 'Responde correctamente 10 preguntas.',
    icon: '🎯',
    category: 'Precisión',
    condition: (stats) => stats.correctAnswers >= 10
  },
  {
    id: 'EXERCISES_50',
    title: 'Estudiante Constante',
    description: 'Realiza 50 ejercicios ortográficos.',
    icon: '📚',
    category: 'Progreso',
    condition: (stats) => stats.totalExercises >= 50
  },
  {
    id: 'EXERCISES_100',
    title: 'Centenario de la Ortografía',
    description: 'Llega a 100 ejercicios completados.',
    icon: '💯',
    category: 'Progreso',
    condition: (stats) => stats.totalExercises >= 100
  },
  {
    id: 'FIRST_READING',
    title: 'Lector Apasionado',
    description: 'Lee tu primera lectura educativa completa.',
    icon: '📖',
    category: 'Lectura',
    condition: (stats) => stats.readingsCompleted >= 1
  },
  {
    id: 'STREAK_3',
    title: 'Chispa de Enfoque',
    description: 'Mantén una racha de práctica de 3 días seguidos.',
    icon: '🔥',
    category: 'Racha',
    condition: (stats) => stats.streak >= 3
  },
  {
    id: 'STREAK_7',
    title: 'Fuego Imparable',
    description: 'Alcanza una racha de 7 días consecutivos.',
    icon: '⚡',
    category: 'Racha',
    condition: (stats) => stats.streak >= 7
  },
  {
    id: 'MASTER_BV',
    title: 'Maestro de la B y V',
    description: 'Logra 90% de precisión en ejercicios de B y V.',
    icon: '🛡️',
    category: 'Dominio',
    condition: (stats) => stats.ruleAccuracy?.BV >= 90 && (stats.ruleCount?.BV || 0) >= 10
  },
  {
    id: 'MASTER_TILDES',
    title: 'Guardián del Acento',
    description: 'Domina las tildes con 90% de precisión.',
    icon: '👑',
    category: 'Dominio',
    condition: (stats) => stats.ruleAccuracy?.TILDES >= 90 && (stats.ruleCount?.TILDES || 0) >= 10
  },
  {
    id: 'ERROR_HUNTER',
    title: 'Cazador de Errores',
    description: 'Corrige 10 errores desde tu Cuaderno de Errores.',
    icon: '🏹',
    category: 'Superación',
    condition: (stats) => stats.errorsFixed >= 10
  },
  {
    id: 'PERFECTIONIST',
    title: 'Perfeccionista',
    description: 'Completa una práctica rápida de 10 preguntas sin cometer fallos.',
    icon: '💎',
    category: 'Precisión',
    condition: (stats) => stats.perfectSessions >= 1
  }
];
