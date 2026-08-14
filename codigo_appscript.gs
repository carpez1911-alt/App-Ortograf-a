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

function doGet(e) {
  return createJsonResponse({
    status: 'success',
    message: 'Backend de Ortografía Inteligente operativo',
    version: '1.2.0',
    timestamp: new Date().toISOString()
  });
}

function doPost(e) {
  try {
    const contents = JSON.parse(e.postData.contents);
    const action = contents.action;
    const payload = contents.payload || {};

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
  }
}

function handleUserLogin(payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEETS.USUARIOS);
  
  if (!sheet) {
    sheet = ss.insertSheet(SHEETS.USUARIOS);
    sheet.appendRow(['Username', 'Nombre', 'Avatar', 'Rol', 'FechaInicio', 'UltimaConexion']);
  }

  const username = payload.username;
  const data = sheet.getDataRange().getValues();
  let userFound = false;

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === username) {
      userFound = true;
      sheet.getRange(i + 1, 3).setValue(payload.avatar || data[i][2]);
      sheet.getRange(i + 1, 6).setValue(new Date());
      break;
    }
  }

  if (!userFound) {
    sheet.appendRow([
      username,
      payload.name,
      payload.avatar || 'student_m',
      payload.role || 'student',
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
    payload.username || 'anon',
    payload.ruleId || 'GENERAL',
    payload.isCorrect ? 'SI' : 'NO',
    payload.userAnswer || '',
    payload.correctAnswer || ''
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
    payload.username || 'anon',
    payload.word,
    payload.ruleId,
    payload.userAnswer,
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

  const username = payload.username;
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
    sheet.getRange(rowIdx, 2).setValue(stats.xp || 0);
    sheet.getRange(rowIdx, 3).setValue(stats.level || 1);
    sheet.getRange(rowIdx, 4).setValue(stats.streak || 1);
    sheet.getRange(rowIdx, 5).setValue(stats.totalExercises || 0);
    sheet.getRange(rowIdx, 6).setValue(stats.correctAnswers || 0);
    sheet.getRange(rowIdx, 7).setValue(new Date());
  } else {
    sheet.appendRow([
      username,
      stats.xp || 0,
      stats.level || 1,
      stats.streak || 1,
      stats.totalExercises || 0,
      stats.correctAnswers || 0,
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

  const readingId = 'rec_' + Date.now();
  sheet.appendRow([
    readingId,
    payload.title,
    payload.level || 'Básico',
    payload.content,
    payload.author || 'Anónimo',
    payload.reference || 'Lectura de la comunidad',
    payload.sourceUrl || '',
    payload.image || '📖',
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

  const readingId = payload.readingId;
  const username = payload.username;
  const rating = parseInt(payload.rating) || 5;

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
