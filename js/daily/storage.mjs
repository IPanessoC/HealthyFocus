import { dateKey, mondayOf, parseDate } from './model.mjs?v=2';

export const STORAGE_KEY = 'daily-memento-v1';

export function createInitialState() {
  return {
    birthDate: '',
    lifeExpectancy: 80,
    trackingStart: '',
    sessionDetails: [],
  };
}

function normalizeSession(session) {
  const date = typeof session.date === 'string' ? new Date(session.date) : null;
  const durationSec = Number(session.durationSec);
  const durationMs = Number(session.durationMs ?? durationSec * 1000);
  if (!date || Number.isNaN(date.getTime())
    || !Number.isFinite(durationSec) || durationSec < 0
    || !Number.isFinite(durationMs) || durationMs < 0) {
    throw new TypeError('Una sesión guardada tiene datos inválidos.');
  }

  const weekDate = parseDate(session.week) ?? mondayOf(date);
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
  };
}

export function loadState() {
  const state = createInitialState();
  try {
    const saved = globalThis.localStorage.getItem(STORAGE_KEY);
    if (!saved) return { state, error: null };
    const data = JSON.parse(saved);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new TypeError('Los datos guardados no tienen el formato esperado.');
    }

    if (typeof data.birthDate === 'string' && parseDate(data.birthDate)) {
      state.birthDate = data.birthDate;
    }
    const expectancy = Number(data.lifeExpectancy);
    if (Number.isInteger(expectancy) && expectancy >= 1 && expectancy <= 120) {
      state.lifeExpectancy = expectancy;
    }
    if (typeof data.trackingStart === 'string' && parseDate(data.trackingStart)) {
      state.trackingStart = data.trackingStart;
    }

    if (data.sessionDetails !== undefined && !Array.isArray(data.sessionDetails)) {
      throw new TypeError('El historial guardado no tiene el formato esperado.');
    }
    state.sessionDetails = (data.sessionDetails ?? []).map(normalizeSession);
    return { state, error: null };
  } catch (error) {
    return { state, error };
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
