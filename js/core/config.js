window.APP_CONFIG = {
  VERSION: '2.0.0',
  APP_NAME: 'Ortografía Inteligente',
  STORAGE_PREFIX: 'oi2_',
  AUTO_ADVANCE_DELAY: 1500, // ms after correct answer
  DAILY_GOAL_DEFAULT: 10,
  MAX_EXERCISES_PER_SESSION: 20,
  MASTERY_THRESHOLD: 3, // correct in a row to master
  SPACED_REPETITION_INTERVALS: [1, 3, 7, 14, 30], // days
  SOUND_ENABLED: true,
  ANIMATIONS_ENABLED: true
};

window.AVATARS = [
  { id: 'student_m', icon: '🧑‍🎓', name: 'Estudiante' },
  { id: 'student_f', icon: '👩‍🎓', name: 'Estudiante' },
  { id: 'wizard', icon: '🧙‍♂️', name: 'Mago' },
  { id: 'astronaut', icon: '🧑‍🚀', name: 'Astronauta' },
  { id: 'scientist', icon: '🧑‍🔬', name: 'Científico' },
  { id: 'artist', icon: '🧑‍🎨', name: 'Artista' },
  { id: 'ninja', icon: '🥷', name: 'Ninja' },
  { id: 'robot', icon: '🤖', name: 'Robot' },
  { id: 'dragon', icon: '🐉', name: 'Dragón' },
  { id: 'unicorn', icon: '🦄', name: 'Unicornio' }
];

window.EXERCISE_TYPES = {
  MULTIPLE_CHOICE: 'MULTIPLE_CHOICE',
  FILL_BLANK: 'FILL_BLANK',
  CLASSIFY_ACCENT: 'CLASSIFY_ACCENT',
  COMPLETE_WORD: 'COMPLETE_WORD',
  TRUE_FALSE: 'TRUE_FALSE',
  SPOT_ERROR: 'SPOT_ERROR'
};
