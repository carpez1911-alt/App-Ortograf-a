/**
 * Banco y Repositorio Ampliado de Palabras Pedagógicas
 */
window.WORDS_DATA = [
  // Regla H
  {
    word: 'hielo',
    ruleId: 'H',
    difficulty: 1,
    category: 'Naturaleza',
    distractors: ['ielo', 'jielo', 'yelo'],
    example: 'El agua se convirtió en hielo en el congelador.',
    explanation: 'La palabra "hielo" se escribe con H inicial por empezar con la combinación "hie-".'
  },
  {
    word: 'hueso',
    ruleId: 'H',
    difficulty: 1,
    category: 'Cuerpo humano',
    distractors: ['ueso', 'gueso', 'weso'],
    example: 'El perro escondió un hueso en el jardín.',
    explanation: 'La palabra "hueso" se escribe con H inicial por empezar con el diptongo "hue-".'
  },
  {
    word: 'huir',
    ruleId: 'H',
    difficulty: 2,
    category: 'Acciones',
    distractors: ['uir', 'guir', 'juir'],
    example: 'Los conejos corrieron para huir del zorro.',
    explanation: 'La palabra "huir" se escribe con H inicial por empezar con la combinación "hui-".'
  },
  {
    word: 'huevo',
    ruleId: 'H',
    difficulty: 1,
    category: 'Alimentos',
    distractors: ['uevo', 'guevo', 'juevo'],
    example: 'La gallina puso un huevo esta mañana.',
    explanation: 'Se escribe con H inicial por comenzar con la combinación "hue-".'
  },

  // Regla B / V
  {
    word: 'viaje',
    ruleId: 'BV',
    difficulty: 1,
    category: 'Acciones',
    distractors: ['biaje', 'biage', 'viage'],
    example: 'Hicimos un viaje fantástico a las montañas.',
    explanation: 'La palabra "viaje" se escribe con V al inicio y termina en -aje (que lleva J).'
  },
  {
    word: 'volvió',
    ruleId: 'BV',
    difficulty: 2,
    category: 'Acciones',
    distractors: ['bolvió', 'bolvio', 'volvio'],
    example: 'Mi hermano volvió a casa sano y salvo.',
    explanation: 'La palabra "volvió" se escribe con V. Es una palabra Aguda terminada en vocal por lo que lleva tilde en la Ó.'
  },
  {
    word: 'tambor',
    ruleId: 'BV',
    difficulty: 1,
    category: 'Música',
    distractors: ['tanbor', 'tamvor', 'tanvor'],
    example: 'El músico toca el tambor con mucho ritmo.',
    explanation: 'Siempre se escribe B después de M (como en tambor). Nunca se escribe N antes de B.'
  },
  {
    word: 'enviar',
    ruleId: 'BV',
    difficulty: 2,
    category: 'Acciones',
    distractors: ['embiar', 'embar', 'enbiar'],
    example: 'Voy a enviar una carta a mi abuela.',
    explanation: 'Siempre se escribe V después de N (como en enviar).'
  },
  {
    word: 'pueblo',
    ruleId: 'BV',
    difficulty: 1,
    category: 'Lugares',
    distractors: ['puevlo'],
    example: 'Mi familia vive en un hermoso pueblo.',
    explanation: 'La palabra "pueblo" se escribe con B.'
  },

  // Regla G / J
  {
    word: 'girar',
    ruleId: 'GJ',
    difficulty: 1,
    category: 'Acciones',
    distractors: ['jirar', 'girart'],
    example: 'Debes girar a la derecha en la esquina.',
    explanation: 'El verbo girar se escribe con G.'
  },
  {
    word: 'garaje',
    ruleId: 'GJ',
    difficulty: 2,
    category: 'Lugares',
    distractors: ['garage', 'garaghe'],
    example: 'El automóvil está guardado en el garaje.',
    explanation: 'Las palabras que terminan en el sufijo -aje se escriben con J.'
  },

  // Regla C / S / Z
  {
    word: 'peces',
    ruleId: 'CSZ',
    difficulty: 1,
    category: 'Animales',
    distractors: ['peses', 'pezes'],
    example: 'Los peces nadan alegremente en el acuario.',
    explanation: 'El plural del sustantivo singular "pez" cambia la Z por C antes de -es.'
  },
  {
    word: 'canción',
    ruleId: 'CSZ',
    difficulty: 2,
    category: 'Música',
    distractors: ['cansión', 'canzión', 'cancion'],
    example: 'Cantamos una hermosa canción en el coro.',
    explanation: 'La terminación -ción en "canción" lleva C. Además es una palabra Aguda terminada en N.'
  },

  // Regla LL / Y
  {
    word: 'castillo',
    ruleId: 'LL_Y',
    difficulty: 1,
    category: 'Lugares',
    distractors: ['castiyo', 'castijo'],
    example: 'El rey vive en un enorme castillo de piedra.',
    explanation: 'Todas las palabras terminadas en los sufijos diminutivos -illo / -illa se escriben con LL.'
  },
  {
    word: 'playa',
    ruleId: 'LL_Y',
    difficulty: 1,
    category: 'Naturaleza',
    distractors: ['plalla', 'plaja'],
    example: 'Nos gusta hacer castillos de arena en la playa.',
    explanation: 'La palabra "playa" se escribe con Y.'
  },

  // Regla Tildes & Acentuación
  {
    word: 'música',
    ruleId: 'TILDES',
    difficulty: 2,
    category: 'Música',
    distractors: ['musica', 'mùsica'],
    example: 'Me encanta escuchar música alegre por las mañanas.',
    explanation: 'La palabra "música" es una palabra Esdrújula (su fuerza de voz está en la antepenúltima sílaba) y TODAS las esdrújulas llevan tilde.'
  },
  {
    word: 'día',
    ruleId: 'TILDES',
    difficulty: 2,
    category: 'Tiempo',
    distractors: ['dia'],
    example: 'Hoy es un hermoso día soleado.',
    explanation: 'La palabra "día" es una palabra Grave. Lleva tilde en la Í por hiato de vocal cerrada tónica.'
  },
  {
    word: 'árbol',
    ruleId: 'TILDES',
    difficulty: 2,
    category: 'Naturaleza',
    distractors: ['arbol', 'árvol'],
    example: 'El árbol tiene muchas hojas verdes y manzanas.',
    explanation: 'La palabra "árbol" es una palabra Grave que no termina en N, S ni vocal, por lo que lleva tilde en la Á.'
  },
  {
    word: 'pájaro',
    ruleId: 'TILDES',
    difficulty: 2,
    category: 'Animales',
    distractors: ['pajaro', 'págaro'],
    example: 'Un pájaro construyó su nido en la rama alta.',
    explanation: 'La palabra "pájaro" es una palabra Esdrújula, por lo que lleva tilde en la antepenúltima sílaba.'
  },
  {
    word: 'plátano',
    ruleId: 'TILDES',
    difficulty: 2,
    category: 'Alimentos',
    distractors: ['platano', 'platáno'],
    example: 'El mono come un dulce plátano.',
    explanation: 'La palabra "plátano" es una palabra Esdrújula y TODAS las palabras esdrújulas llevan tilde.'
  },

  // M antes de B y P
  {
    word: 'campo',
    ruleId: 'MB_MP',
    difficulty: 1,
    category: 'Naturaleza',
    distractors: ['canpo', 'camppo'],
    example: 'Fuimos a correr al campo los fines de semana.',
    explanation: 'Antes de la letra P siempre se escribe M (como en campo).'
  },
  {
    word: 'sombrilla',
    ruleId: 'MB_MP',
    difficulty: 1,
    category: 'Objetos',
    distractors: ['sonbrilla', 'sombrilya'],
    example: 'Llevamos una sombrilla a la playa.',
    explanation: 'Antes de la letra B siempre se escribe M (como en sombrilla).'
  },

  // R y RR
  {
    word: 'perro',
    ruleId: 'R_RR',
    difficulty: 1,
    category: 'Animales',
    distractors: ['pero', 'perrro'],
    example: 'El perro ladra para cuidar la casa.',
    explanation: 'Se escribe doble R (RR) entre dos vocales cuando el sonido es fuerte.'
  },
  {
    word: 'carro',
    ruleId: 'R_RR',
    difficulty: 1,
    category: 'Objetos',
    distractors: ['caro', 'carrro'],
    example: 'El carro rojo viaja por la carretera.',
    explanation: 'Se escribe doble R (RR) entre dos vocales para el sonido fuerte.'
  }
];
