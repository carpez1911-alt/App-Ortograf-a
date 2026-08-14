/**
 * ============================================================================
 * ORTOGRAFÍA INTELIGENTE - BACKEND GOOGLE APPS SCRIPT
 * ============================================================================
 * Copia este código dentro del editor de Google Apps Script vinculado a tu
 * Google Sheet de almacenamiento.
 */

const SHEETS = {
  USUARIOS: 'USUARIOS',
  RESULTADOS: 'RESULTADOS',
  ERRORES: 'ERRORES',
  PROGRESO: 'PROGRESO',
  INSIGNIAS: 'INSIGNIAS',
  REGLAS: 'REGLAS',
  PALABRAS: 'PALABRAS',
  LECTURAS_COMUNIDAD: 'LECTURAS_COMUNIDAD',
  VALORACIONES: 'VALORACIONES'
};

const LIMITS = {
  USERNAME: 40,
  NAME: 80,
  SHORT_TEXT: 160,
  READING: 20000,
  URL: 500
};

function cleanCell(value, maxLength) {
  let clean = String(value == null ? '' : value)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength);
  if (/^[=+\-@]/.test(clean)) clean = "'" + clean;
  return clean;
}

function cleanUsername(value) {
  return cleanCell(value, LIMITS.USERNAME)
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '') || 'anon';
}

function cleanNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function cleanUrl(value) {
  const url = cleanCell(value, LIMITS.URL);
  return /^https?:\/\//i.test(url) ? url : '';
}

function isDuplicateEvent(eventId) {
  if (!eventId) return false;
  const key = 'event_' + cleanCell(eventId, 120);
  const cache = CacheService.getScriptCache();
  if (cache.get(key)) return true;
  cache.put(key, '1', 21600);
  return false;
}

function doGet(e) {
  return createJsonResponse({
    status: 'success',
    message: 'Backend de Ortografía Inteligente operativo',
    version: '2.0.0',
    timestamp: new Date().toISOString()
  });
}

function doPost(e) {
  let lock = null;
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error('Solicitud vacía');
    }
    const contents = JSON.parse(e.postData.contents);
    const action = cleanCell(contents.action, 40);
    const payload = contents.payload || {};

    if (action !== 'get_readings') {
      lock = LockService.getScriptLock();
      if (!lock.tryLock(5000)) {
        return createJsonResponse({ status: 'error', message: 'Servicio ocupado. Intenta nuevamente.' });
      }
    }

    if (isDuplicateEvent(payload.eventId)) {
      return createJsonResponse({ status: 'success', duplicate: true, message: 'Evento ya procesado' });
    }

    let responseData = {};

    switch (action) {
      case 'login_user':
        responseData = handleUserLogin(payload);
        break;

      case 'record_exercise':
        responseData = handleRecordExercise(payload);
        break;

      case 'record_error':
        responseData = handleRecordError(payload);
        break;

      case 'sync_progress':
        responseData = handleSyncProgress(payload);
        break;

      case 'add_reading':
        responseData = handleAddReading(payload);
        break;

      case 'get_readings':
        responseData = handleGetReadings();
        break;

      case 'rate_reading':
        responseData = handleRateReading(payload);
        break;

      default:
        responseData = { status: 'error', message: 'Acción no reconocida' };
    }

    return createJsonResponse(responseData);
  } catch (error) {
    return createJsonResponse({
      status: 'error',
      message: error.toString()
    });
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}

function handleUserLogin(payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEETS.USUARIOS);
  
  if (!sheet) {
    sheet = ss.insertSheet(SHEETS.USUARIOS);
    sheet.appendRow(['Username', 'Nombre', 'Avatar', 'Rol', 'FechaInicio', 'UltimaConexion']);
  }

  const username = cleanUsername(payload.username);
  const data = sheet.getDataRange().getValues();
  let userFound = false;

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === username) {
      userFound = true;
      sheet.getRange(i + 1, 3).setValue(cleanCell(payload.avatar || data[i][2], 40));
      sheet.getRange(i + 1, 6).setValue(new Date());
      break;
    }
  }

  if (!userFound) {
    sheet.appendRow([
      username,
      cleanCell(payload.name, LIMITS.NAME),
      cleanCell(payload.avatar || 'student_m', 40),
      'student',
      new Date(),
      new Date()
    ]);
  }

  return { status: 'success', message: 'Usuario registrado o actualizado' };
}

function handleRecordExercise(payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEETS.RESULTADOS);

  if (!sheet) {
    sheet = ss.insertSheet(SHEETS.RESULTADOS);
    sheet.appendRow(['Timestamp', 'Username', 'Regla', 'EsCorrecto', 'RespuestaUsuario', 'RespuestaCorrecta']);
  }

  sheet.appendRow([
    new Date(),
    cleanUsername(payload.username),
    cleanCell(payload.ruleId || 'GENERAL', 40),
    payload.isCorrect ? 'SI' : 'NO',
    cleanCell(payload.userAnswer, LIMITS.SHORT_TEXT),
    cleanCell(payload.correctAnswer, LIMITS.SHORT_TEXT)
  ]);

  return { status: 'success', message: 'Ejercicio registrado' };
}

function handleRecordError(payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEETS.ERRORES);

  if (!sheet) {
    sheet = ss.insertSheet(SHEETS.ERRORES);
    sheet.appendRow(['Timestamp', 'Username', 'Palabra', 'Regla', 'RespuestaIncorrecta', 'Estado']);
  }

  sheet.appendRow([
    new Date(),
    cleanUsername(payload.username),
    cleanCell(payload.word, LIMITS.SHORT_TEXT),
    cleanCell(payload.ruleId, 40),
    cleanCell(payload.userAnswer, LIMITS.SHORT_TEXT),
    payload.fixed ? 'CORREGIDO' : 'PENDIENTE'
  ]);

  return { status: 'success', message: 'Error registrado' };
}

function handleSyncProgress(payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEETS.PROGRESO);

  if (!sheet) {
    sheet = ss.insertSheet(SHEETS.PROGRESO);
    sheet.appendRow(['Username', 'XP', 'Nivel', 'Racha', 'EjerciciosTotales', 'Aciertos', 'UltimaSincronizacion']);
  }

  const username = cleanUsername(payload.username);
  const data = sheet.getDataRange().getValues();
  let rowIdx = -1;

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === username) {
      rowIdx = i + 1;
      break;
    }
  }

  const stats = payload.stats || {};

  if (rowIdx > 0) {
    sheet.getRange(rowIdx, 2).setValue(cleanNumber(stats.xp, 0, 10000000, 0));
    sheet.getRange(rowIdx, 3).setValue(cleanNumber(stats.level, 1, 100, 1));
    sheet.getRange(rowIdx, 4).setValue(cleanNumber(stats.streak, 0, 10000, 0));
    sheet.getRange(rowIdx, 5).setValue(cleanNumber(stats.totalExercises, 0, 10000000, 0));
    sheet.getRange(rowIdx, 6).setValue(cleanNumber(stats.correctAnswers, 0, 10000000, 0));
    sheet.getRange(rowIdx, 7).setValue(new Date());
  } else {
    sheet.appendRow([
      username,
      cleanNumber(stats.xp, 0, 10000000, 0),
      cleanNumber(stats.level, 1, 100, 1),
      cleanNumber(stats.streak, 0, 10000, 0),
      cleanNumber(stats.totalExercises, 0, 10000000, 0),
      cleanNumber(stats.correctAnswers, 0, 10000000, 0),
      new Date()
    ]);
  }

  return { status: 'success', message: 'Progreso sincronizado' };
}

/**
 * Añade una nueva lectura creada por un usuario con Créditos, Referencia y URL
 */
function handleAddReading(payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEETS.LECTURAS_COMUNIDAD);

  if (!sheet) {
    sheet = ss.insertSheet(SHEETS.LECTURAS_COMUNIDAD);
    sheet.appendRow(['ID', 'Titulo', 'Nivel', 'Contenido', 'Autor', 'Referencia', 'SourceUrl', 'Imagen', 'PuntajeTotal', 'VotosTotales', 'Fecha']);
  }

  const title = cleanCell(payload.title, LIMITS.SHORT_TEXT);
  const content = cleanCell(payload.content, LIMITS.READING);
  if (title.length < 3 || content.length < 20) {
    return { status: 'error', message: 'La lectura necesita título y al menos 20 caracteres.' };
  }
  const allowedLevels = ['Básico', 'Intermedio', 'Avanzado'];
  const level = allowedLevels.includes(payload.level) ? payload.level : 'Básico';
  const readingId = 'rec_' + Utilities.getUuid();
  sheet.appendRow([
    readingId,
    title,
    level,
    content,
    cleanCell(payload.author || 'Anónimo', LIMITS.NAME),
    cleanCell(payload.reference || 'Lectura de la comunidad', LIMITS.SHORT_TEXT),
    cleanUrl(payload.sourceUrl),
    cleanCell(payload.image || '📖', 8),
    5,
    1,
    new Date()
  ]);

  return { status: 'success', message: 'Lectura guardada con créditos', readingId };
}

/**
 * Obtiene todas las lecturas de la comunidad con sus créditos y referencias
 */
function handleGetReadings() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEETS.LECTURAS_COMUNIDAD);

  if (!sheet) {
    return { status: 'success', readings: [] };
  }

  const data = sheet.getDataRange().getValues();
  const readings = [];

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const totalScore = parseFloat(row[8]) || 0;
    const totalVotes = parseInt(row[9]) || 1;
    const ratingAvg = (totalScore / totalVotes).toFixed(1);

    readings.push({
      id: row[0],
      title: row[1],
      level: row[2],
      content: row[3],
      author: row[4],
      reference: row[5],
      sourceUrl: row[6],
      image: row[7],
      totalScore: totalScore,
      totalVotes: totalVotes,
      ratingAvg: parseFloat(ratingAvg),
      date: row[10]
    });
  }

  readings.sort((a, b) => b.ratingAvg - a.ratingAvg);

  return { status: 'success', readings };
}

function handleRateReading(payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let valSheet = ss.getSheetByName(SHEETS.VALORACIONES);

  if (!valSheet) {
    valSheet = ss.insertSheet(SHEETS.VALORACIONES);
    valSheet.appendRow(['ReadingID', 'Username', 'Rating', 'Fecha']);
  }

  const readingId = cleanCell(payload.readingId, 120);
  const username = cleanUsername(payload.username);
  const rating = cleanNumber(payload.rating, 1, 5, 5);

  const votes = valSheet.getDataRange().getValues();
  const alreadyRated = votes.slice(1).some(row => row[0] === readingId && row[1] === username);
  if (alreadyRated) {
    return { status: 'error', message: 'Este usuario ya valoró la lectura.' };
  }

  valSheet.appendRow([readingId, username, rating, new Date()]);

  let recSheet = ss.getSheetByName(SHEETS.LECTURAS_COMUNIDAD);
  if (recSheet) {
    const data = recSheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === readingId) {
        const currentScore = parseFloat(data[i][8]) || 0;
        const currentVotes = parseInt(data[i][9]) || 0;
        recSheet.getRange(i + 1, 9).setValue(currentScore + rating);
        recSheet.getRange(i + 1, 10).setValue(currentVotes + 1);
        break;
      }
    }
  }

  return { status: 'success', message: 'Valoración guardada' };
}

function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
