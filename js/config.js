/**
 * Configuración global de Ortografía Inteligente
 */
window.CONFIG = {
  APP_NAME: 'Ortografía Inteligente',
  APP_SUBTITLE: 'Tu entrenador personal de ortografía',
  VERSION: '2.0.0',
  
  // URL de la Web App desplegada en Google Apps Script
  GOOGLE_SCRIPT_URL: localStorage.getItem('oi_script_url') || '',
  
  // Tiempos y límites
  SPACED_REPETITION_MAX_LEVEL: 5,
  MAX_DAILY_XP: 1000,
  
  // Banderas de características
  FEATURE_FLAGS: {
    ENABLE_SOUNDS: true,
    ENABLE_SPEECH: true,
    ENABLE_OFFLINE_SYNC: true,
    ENABLE_DIAGNOSTIC: true
  },
  
  // Recompensas de Experiencia (XP)
  XP_REWARDS: {
    CORRECT_ANSWER: 10,
    COMPLETE_EXERCISE: 5,
    COMPLETE_READING: 20,
    COMPLETE_CHALLENGE: 50,
    FIX_PREVIOUS_ERROR: 15,
    DIAGNOSTIC_COMPLETED: 30
  },
  
  // Niveles y XP requerida
  LEVELS: [
    { level: 1, name: 'Explorador de Palabras', minXp: 0 },
    { level: 2, name: 'Aprendiz Ortográfico', minXp: 100 },
    { level: 3, name: 'Constructor de Palabras', minXp: 250 },
    { level: 4, name: 'Guardián de las Letras', minXp: 500 },
    { level: 5, name: 'Maestro Ortográfico', minXp: 1000 },
    { level: 6, name: 'Experto en Ortografía', minXp: 1800 },
    { level: 7, name: 'Campeón de la Escritura', minXp: 2800 },
    { level: 8, name: 'Gran Sabio de las Letras', minXp: 4000 }
  ]
};
