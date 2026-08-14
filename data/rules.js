/**
 * Biblioteca Ampliada de Reglas Ortográficas Pedagógicas
 */
window.RULES_DATA = [
  {
    id: 'BV',
    name: 'Uso de la B y la V',
    category: 'Consonantes',
    description: 'Diferencia gráfica y de posición entre B y V en el idioma español.',
    tip: 'Se escribe siempre B después de la letra M (ej. tambor, sombra) y V después de N (ej. enviar, invento).',
    examples: ['viaje', 'volvió', 'tambor', 'enviar', 'estaba', 'escribir', 'cambio', 'sombra', 'invento'],
    difficulty: 1,
    active: true,
    explanations: {
      'despues_m': 'Se escribe B después de la consonante M: tambor, sombra, cambio, campo.',
      'despues_n': 'Se escribe V después de la consonante N: enviar, invento, tranvía, invitar.',
      'pret_imperfecto': 'Las terminaciones -aba, -abas, -ábamos del pretérito imperfecto llevan B: cantaba, viajaba, jugábamos.',
      'verbos_bir': 'Los verbos terminados en -bir se escriben con B (ej. escribir, recibir) excepto vivir, servir y hervir.'
    }
  },
  {
    id: 'GJ',
    name: 'Uso de la G y la J',
    category: 'Consonantes',
    description: 'Reglas para el uso correcto de G y J antes de las vocales E, I.',
    tip: 'Las palabras que terminan en el sufijo -aje y -eje siempre se escriben con J (ej. viaje, garaje, traje).',
    examples: ['viaje', 'girar', 'garaje', 'jardín', 'geranio', 'relojero', 'caja', 'traje'],
    difficulty: 2,
    active: true,
    explanations: {
      'terminacion_aje': 'Las palabras que terminan en el sufijo -aje o -eje llevan J: viaje, traje, despeje, garaje.',
      'sonido_suave_g': 'La G tiene sonido suave con A, O, U (gato, gota, gusano) y fuerte con E, I (gente, gigante).',
      'verbos_ger_gir': 'Los verbos terminados en -ger y -gir se escriben con G (ej. coger, dirigir) excepto crujir y tejer.'
    }
  },
  {
    id: 'CSZ',
    name: 'Uso de C, S y Z',
    category: 'Consonantes',
    description: 'Identificación correcta de C, S y Z según las terminaciones y plurales de las palabras.',
    tip: 'Los plurales de las palabras que en singular terminan en Z se escriben con C (ej. pez -> peces, luz -> luces).',
    examples: ['casa', 'zapatos', 'peces', 'decidir', 'canción', 'corazón', 'luces', 'lápices'],
    difficulty: 2,
    active: true,
    explanations: {
      'plural_z': 'Palabras terminadas en Z forman su plural cambiando la Z por C: luz -> luces, pez -> peces, lápiz -> lápices.',
      'terminacion_cion': 'Se escriben con C los sustantivos terminados en -ción derivados de palabras con -to o -dor: canción, relación, acción.',
      'diminutivos_cito': 'Los diminutivos terminados en -cito y -cillo se escriben con C: pececito, pancito.'
    }
  },
  {
    id: 'H',
    name: 'Uso de la Letra H',
    category: 'Consonantes',
    description: 'Reglas para palabras que comienzan con H o contienen los diptongos hie-, hue-, hui-.',
    tip: 'Las palabras que empiezan por los diptongos hie-, hue-, hui- SIEMPRE llevan H al inicio.',
    examples: ['hielo', 'hueso', 'huir', 'huevo', 'hermano', 'hacer', 'hablar', 'historia'],
    difficulty: 1,
    active: true,
    explanations: {
      'diptongos_h': 'Palabras que empiezan por hie-, hue-, hui- llevan H obligatoria: hielo, hueso, huir, huevo, huelga.',
      'formas_hacer_haber': 'Todas las formas conjugadas de los verbos haber, hacer, hablar, hallar y habitar llevan H.'
    }
  },
  {
    id: 'LL_Y',
    name: 'Uso de LL y Y',
    category: 'Consonantes',
    description: 'Diferencia gráfica y fonética entre la doble L (LL) y la Y.',
    tip: 'Las palabras terminadas en los diminutivos o sufijos -illo y -illa siempre se escriben con LL.',
    examples: ['lluvia', 'yate', 'castillo', 'silla', 'mayo', 'playa', 'ardilla', 'cepillo'],
    difficulty: 2,
    active: true,
    explanations: {
      'terminaciones_illo': 'Palabras terminadas en -illo, -illa se escriben con LL: amarillo, cepillo, ardilla, castillo.',
      'verbos_y': 'Los verbos que no tienen LL ni Y en el infinitivo llevan Y en sus conjugaciones: leer -> leyó, oír -> oyó, caer -> cayó.'
    }
  },
  {
    id: 'DIERESIS',
    name: 'Uso de la diéresis',
    category: 'Signos ortográficos',
    description: 'Uso de la diéresis sobre la u en las combinaciones güe y güi.',
    tip: 'La diéresis indica que la u debe pronunciarse: pingüino, vergüenza, bilingüe.',
    examples: ['pingüino', 'vergüenza', 'bilingüe', 'cigüeña'],
    difficulty: 2,
    active: true,
    explanations: {
      'gue_gui': 'En güe y güi, la diéresis señala que la u se pronuncia.'
    }
  },
  {
    id: 'TILDES',
    name: 'Acentuación y Tildes',
    category: 'Acentuación',
    description: 'Clasificación de palabras según la posición de su sílaba tónica: Agudas, Graves y Esdrújulas.',
    tip: 'Las palabras Esdrújulas SIEMPRE llevan tilde en la antepenúltima sílaba (ej. música, pájaro, plátano).',
    examples: ['música', 'canción', 'árbol', 'pájaro', 'café', 'lápiz', 'día', 'plátano'],
    difficulty: 3,
    active: true,
    explanations: {
      'agudas': 'Palabras Agudas: Llevan la fuerza de voz en la última sílaba. Llevan tilde cuando terminan en N, S o Vocal (ej. canción, café, volvió).',
      'graves': 'Palabras graves: Llevan la fuerza de voz en la penúltima sílaba. Llevan tilde cuando no terminan en n, s o vocal (árbol, lápiz). En día, la tilde marca el hiato í-a.',
      'esdrujulas': 'Palabras Esdrújulas: Llevan la fuerza de voz en la antepenúltima sílaba. TODAS llevan tilde sin excepción (ej. música, pájaro, plátano).'
    }
  },
  {
    id: 'MB_MP',
    name: 'M antes de B y P',
    category: 'Consonantes',
    description: 'Regla ortográfica de la combinación de la consonante M antes de B y P.',
    tip: 'Nunca se escribe N antes de B ni de P. Siempre debe escribirse M (ej. campo, tambor, compañero).',
    examples: ['tambor', 'campo', 'sombrero', 'campana', 'trompeta', 'impresora'],
    difficulty: 1,
    active: true,
    explanations: {
      'm_antes_b_p': 'Antes de las letras B y P siempre se escribe la consonante M: tambor, campo, trompeta, sombrilla.'
    }
  },
  {
    id: 'R_RR',
    name: 'Uso de R y RR',
    category: 'Consonantes',
    description: 'Diferencia entre el sonido suave y fuerte de la R y el uso de la doble R (RR).',
    tip: 'Se escribe RR solo entre dos vocales para representar el sonido fuerte (ej. perro, carro, ferrocarril).',
    examples: ['rosa', 'perro', 'carro', 'fuerte', 'alrededor', 'sonrisa'],
    difficulty: 2,
    active: true,
    explanations: {
      'rr_entre_vocales': 'La doble R (RR) se usa exclusivamente entre dos vocales cuando el sonido es fuerte: perro, carro, correr.',
      'r_inicial': 'Al principio de una palabra el sonido fuerte se escribe con una sola R: rosa, ratón, rey.'
    }
  }
];
