/**
 * Motor lingüístico determinista para palabras en español.
 *
 * Separa núcleos vocálicos según las convenciones ortográficas del español,
 * localiza la sílaba tónica y reconoce hiatos, diptongos y triptongos.
 */
(function () {
  const OPEN_VOWELS = new Set(['a', 'á', 'e', 'é', 'o', 'ó']);
  const CLOSED_VOWELS = new Set(['i', 'í', 'u', 'ú', 'ü', 'y']);
  const ACCENTED_CLOSED = new Set(['í', 'ú']);
  const ACCENTED_VOWELS = /[áéíóú]/i;
  const ALLOWED_ONSETS = new Set([
    'bl', 'br', 'ch', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr',
    'kl', 'kr', 'll', 'pl', 'pr', 'tl', 'tr'
  ]);

  function normalizeWord(value) {
    return String(value || '')
      .normalize('NFC')
      .toLocaleLowerCase('es')
      .replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
  }

  function isSilentU(word, index) {
    if (word[index] !== 'u') return false;
    const previous = word[index - 1];
    const next = word[index + 1];
    return (previous === 'q' || previous === 'g') && /[eéií]/.test(next || '');
  }

  function isVowelAt(word, index) {
    const char = word[index];
    if (OPEN_VOWELS.has(char)) return true;
    if (char === 'y') return index === word.length - 1;
    if (!CLOSED_VOWELS.has(char)) return false;
    return !isSilentU(word, index);
  }

  function isOpen(char) {
    return OPEN_VOWELS.has(char);
  }

  function formsDiphthong(first, second) {
    if (isOpen(first) && isOpen(second)) return false;
    if (isOpen(first) && ACCENTED_CLOSED.has(second)) return false;
    if (ACCENTED_CLOSED.has(first) && isOpen(second)) return false;
    return true;
  }

  function collectVowelUnits(word) {
    const units = [];
    for (let index = 0; index < word.length; index++) {
      if (isVowelAt(word, index)) units.push({ char: word[index], index });
    }
    return units;
  }

  function areLinkedByVowelsOrH(word, previous, current) {
    const between = word.slice(previous.index + 1, current.index);
    return between === '' || /^h+$/.test(between);
  }

  function buildNuclei(word) {
    const units = collectVowelUnits(word);
    const nuclei = [];

    units.forEach(unit => {
      const last = nuclei[nuclei.length - 1];
      const previousUnit = last?.units[last.units.length - 1];

      if (
        last &&
        areLinkedByVowelsOrH(word, previousUnit, unit) &&
        formsDiphthong(previousUnit.char, unit.char)
      ) {
        last.units.push(unit);
        last.end = unit.index;
      } else {
        nuclei.push({ start: unit.index, end: unit.index, units: [unit] });
      }
    });

    return { nuclei, units };
  }

  function onsetCodaLength(cluster) {
    if (cluster.length <= 1) return 0;
    const lastTwo = cluster.slice(-2);
    if (cluster.length === 2) return ALLOWED_ONSETS.has(lastTwo) ? 0 : 1;
    return ALLOWED_ONSETS.has(lastTwo) ? cluster.length - 2 : cluster.length - 1;
  }

  function syllabify(value) {
    const word = normalizeWord(value);
    if (!word) return [];

    const { nuclei } = buildNuclei(word);
    if (nuclei.length <= 1) return [word];

    const boundaries = [];
    for (let index = 0; index < nuclei.length - 1; index++) {
      const current = nuclei[index];
      const next = nuclei[index + 1];
      const clusterStart = current.end + 1;
      const cluster = word.slice(clusterStart, next.start);
      boundaries.push(clusterStart + onsetCodaLength(cluster));
    }

    const syllables = [];
    let start = 0;
    boundaries.forEach(boundary => {
      syllables.push(word.slice(start, boundary));
      start = boundary;
    });
    syllables.push(word.slice(start));
    return syllables.filter(Boolean);
  }

  function classifySequence(first, second) {
    if (formsDiphthong(first.char, second.char)) return 'diptongo';
    if (
      (ACCENTED_CLOSED.has(first.char) && isOpen(second.char)) ||
      (isOpen(first.char) && ACCENTED_CLOSED.has(second.char))
    ) {
      return 'hiato_cerrada_tonica';
    }
    return 'hiato';
  }

  function findSequences(word, units, nuclei) {
    const nucleusByUnit = new Map();
    nuclei.forEach((nucleus, nucleusIndex) => {
      nucleus.units.forEach(unit => nucleusByUnit.set(unit.index, nucleusIndex));
    });

    const sequences = [];
    for (let index = 1; index < units.length; index++) {
      const first = units[index - 1];
      const second = units[index];
      if (!areLinkedByVowelsOrH(word, first, second)) continue;
      const sameNucleus = nucleusByUnit.get(first.index) === nucleusByUnit.get(second.index);
      sequences.push({
        text: word.slice(first.index, second.index + 1),
        type: sameNucleus ? 'diptongo' : classifySequence(first, second),
        first,
        second
      });
    }

    nuclei.forEach(nucleus => {
      if (nucleus.units.length === 3) {
        sequences.push({
          text: word.slice(nucleus.start, nucleus.end + 1),
          type: 'triptongo',
          first: nucleus.units[0],
          second: nucleus.units[2]
        });
      }
    });

    return sequences;
  }

  function analyzeWord(value) {
    const word = normalizeWord(value);
    if (!word) {
      return {
        word: '', syllables: [], category: 'Sin clasificar',
        stressedSyllableIndex: -1, tonicSyllable: '', sequences: []
      };
    }

    const { nuclei, units } = buildNuclei(word);
    const syllables = syllabify(word);
    let stressedNucleusIndex = nuclei.findIndex(nucleus =>
      nucleus.units.some(unit => ACCENTED_VOWELS.test(unit.char))
    );

    if (stressedNucleusIndex < 0) {
      const regularEnding = /[aeiouáéíóúüns]$/i.test(word);
      stressedNucleusIndex = regularEnding && nuclei.length > 1
        ? nuclei.length - 2
        : nuclei.length - 1;
    }

    const distanceFromEnd = nuclei.length - 1 - stressedNucleusIndex;
    let category = 'Aguda';
    if (nuclei.length <= 1) category = 'Monosílaba';
    else if (distanceFromEnd === 1) category = 'Grave';
    else if (distanceFromEnd === 2) category = 'Esdrújula';
    else if (distanceFromEnd >= 3) category = 'Sobresdrújula';

    const sequences = findSequences(word, units, nuclei);
    return {
      word,
      syllables,
      category,
      stressedSyllableIndex: stressedNucleusIndex,
      tonicSyllable: syllables[stressedNucleusIndex] || '',
      hasWrittenAccent: ACCENTED_VOWELS.test(word),
      sequences,
      hiatuses: sequences.filter(item => item.type.startsWith('hiato')),
      diphthongs: sequences.filter(item => item.type === 'diptongo'),
      triphthongs: sequences.filter(item => item.type === 'triptongo')
    };
  }

  function getAccentRule(analysis) {
    if (analysis.category === 'Monosílaba') {
      return 'Es monosílaba. Los monosílabos no se clasifican como agudos, graves o esdrújulos.';
    }

    if (analysis.hiatuses.some(item => item.type === 'hiato_cerrada_tonica')) {
      return 'La tilde marca un hiato: la vocal cerrada tónica í o ú se separa de la vocal abierta.';
    }

    const rules = {
      Aguda: 'La sílaba tónica es la última. Las agudas llevan tilde cuando terminan en vocal, n o s.',
      Grave: 'La sílaba tónica es la penúltima. Las graves llevan tilde cuando no terminan en vocal, n o s.',
      Esdrújula: 'La sílaba tónica es la antepenúltima. Todas las esdrújulas llevan tilde.',
      Sobresdrújula: 'La sílaba tónica está antes de la antepenúltima. Todas las sobresdrújulas llevan tilde.'
    };
    return rules[analysis.category] || 'Revisa la posición de la sílaba tónica.';
  }

  function explainAccent(value) {
    const analysis = analyzeWord(value);
    const division = analysis.syllables.join('-');
    return `La palabra "${analysis.word}" se divide ${division}. Es ${analysis.category.toLowerCase()} y su sílaba tónica es "${analysis.tonicSyllable}". ${getAccentRule(analysis)}`;
  }

  function tokenize(text) {
    return String(text || '').normalize('NFC').match(/\p{L}+(?:[’'-]\p{L}+)*/gu) || [];
  }

  window.OrthographyEngine = {
    normalizeWord,
    tokenize,
    syllabify,
    analyzeWord,
    explainAccent,
    getAccentRule
  };
})();
