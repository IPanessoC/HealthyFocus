import { dateKey, mondayOf, parseDate, todayUtcDate } from './model.mjs?v=2';

export const STORAGE_KEY = 'daily-memento-v1';

export function createInitialState() {
  return {
    birthDate: '',
    lifeExpectancy: 80,
    trackingStart: '',
    sessionDetails: [],
  };
}

function normalizeSession(session, strict = false) {
  if (!session || typeof session !== 'object' || Array.isArray(session)) {
    throw new TypeError('Una sesión guardada no tiene el formato esperado.');
  }
  const date = typeof session.date === 'string' ? new Date(session.date) : null;
  const durationSec = Number(session.durationSec);
  const durationMs = Number(session.durationMs ?? durationSec * 1000);
  if (!date || Number.isNaN(date.getTime())
    || !Number.isFinite(durationSec) || durationSec < 0
    || !Number.isFinite(durationMs) || durationMs < 0) {
    throw new TypeError('Una sesión guardada tiene datos inválidos.');
  }

  const parsedWeek = parseDate(session.week);
  if (strict && !parsedWeek) throw new TypeError('Una sesión importada tiene una semana inválida.');
  const weekDate = parsedWeek ?? mondayOf(date);
  const normalizePauseCount = (value) => {
    const count = Number(value ?? 0);
    if (!Number.isInteger(count) || count < 0) {
      throw new TypeError('Una sesión guardada tiene un conteo de pausas inválido.');
    }
    return count;
  };
  return {
    date: date.toISOString(),
    week: dateKey(mondayOf(weekDate)),
    durationSec,
    durationMs,
    pausesDone: normalizePauseCount(session.pausesDone),
    pausesSkipped: normalizePauseCount(session.pausesSkipped),
    pausesPostponed: normalizePauseCount(session.pausesPostponed),
    pausesUnconfirmed: normalizePauseCount(session.pausesUnconfirmed),
  };
}

export function normalizeState(data, { strict = false } = {}) {
  const state = createInitialState();
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new TypeError('Los datos no tienen el formato esperado.');
  }

  const birthDate = typeof data.birthDate === 'string' ? data.birthDate : '';
  const birth = parseDate(birthDate);
  const today = todayUtcDate();
  if (strict && birthDate && (!birth || birth > today)) {
    throw new TypeError('La fecha de nacimiento importada no es válida.');
  }
  if (birth) state.birthDate = birthDate;

  const expectancy = Number(data.lifeExpectancy);
  if (Number.isInteger(expectancy) && expectancy >= 1 && expectancy <= 120) {
    state.lifeExpectancy = expectancy;
  } else if (strict) {
    throw new TypeError('La expectativa de vida importada debe estar entre 1 y 120 años.');
  }

  const trackingStart = typeof data.trackingStart === 'string' ? data.trackingStart : '';
  if (strict && trackingStart && !parseDate(trackingStart)) {
    throw new TypeError('La fecha de inicio del registro importada no es válida.');
  }
  if (parseDate(trackingStart)) state.trackingStart = trackingStart;

  if (data.sessionDetails !== undefined && !Array.isArray(data.sessionDetails)) {
    throw new TypeError('El historial guardado no tiene el formato esperado.');
  }
  state.sessionDetails = (data.sessionDetails ?? []).map((session) => normalizeSession(session, strict));
  return state;
}

export function loadState() {
  try {
    const saved = globalThis.localStorage.getItem(STORAGE_KEY);
    if (!saved) return { state: createInitialState(), error: null };
    return { state: normalizeState(JSON.parse(saved)), error: null };
  } catch (error) {
    return { state: createInitialState(), error };
  }
}

export function saveState(state) {
  try {
    const data = {
      birthDate: state.birthDate,
      lifeExpectancy: state.lifeExpectancy,
      trackingStart: state.trackingStart,
      sessionDetails: state.sessionDetails,
    };
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return null;
  } catch (error) {
    return error;
  }
}
