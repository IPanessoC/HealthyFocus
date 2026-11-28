import { normalizeState } from './storage.mjs';

const BACKUP_FORMAT = 'healthy-focus-progress';
const BACKUP_VERSION = 1;

export function serializeProgress(state, exportedAt = new Date()) {
  const data = {
    birthDate: state.birthDate,
    lifeExpectancy: state.lifeExpectancy,
    trackingStart: state.trackingStart,
    sessionDetails: state.sessionDetails,
  };
  return JSON.stringify({
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: exportedAt.toISOString(),
    data,
  }, null, 2);
}

export function parseProgress(contents) {
  let backup;
  try {
    backup = JSON.parse(contents);
  } catch {
    throw new TypeError('El archivo no contiene un JSON válido.');
  }

  if (!backup || backup.format !== BACKUP_FORMAT || backup.version !== BACKUP_VERSION) {
    throw new TypeError('El archivo no es una copia de Healthy-Focus compatible.');
  }
  return normalizeState(backup.data, { strict: true });
}
