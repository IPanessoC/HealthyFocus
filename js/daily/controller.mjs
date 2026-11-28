import { dateKey, mondayOf, parseDate, todayUtcDate } from './model.mjs?v=2';
import { createInitialState, loadState, saveState } from './storage.mjs';
import { initProgressTransfer } from './transfer-controller.mjs';
import { renderAll, setStatus } from './view.mjs?v=3';

const $ = (id) => document.getElementById(id);

const els = {
  settingsPanel: $('settingsPanel'),
  settingsForm: $('settingsForm'),
  birthDate: $('birthDate'),
  lifeExpectancy: $('lifeExpectancy'),
};

const pauseCounts = {
  realizada: 0,
  saltada: 0,
  pospuesta: 0,
};

function currentWeekStart() {
  return mondayOf(todayUtcDate());
}

function currentWeekKey() {
  return dateKey(currentWeekStart());
}

function persist() {
  const error = saveState(state);
  if (error) {
    setStatus('No se pudieron guardar los cambios en este dispositivo. Revisa los permisos de almacenamiento.');
    return false;
  }
  return true;
}

let state = createInitialState();

function render() {
  renderAll({
    state,
    sessions: state.sessionDetails,
    trackingStart: state.trackingStart,
    currentWeekKey: currentWeekKey(),
  });
}

function resetPauseCounts() {
  pauseCounts.realizada = 0;
  pauseCounts.saltada = 0;
  pauseCounts.pospuesta = 0;
}

function pauseSummary(session) {
  const done = session.pausesDone;
  const skipped = session.pausesSkipped;
  const postponed = session.pausesPostponed;
  const parts = [
    `${done} ${done === 1 ? 'realizada' : 'realizadas'}`,
    `${skipped} ${skipped === 1 ? 'saltada' : 'saltadas'}`,
  ];
  if (postponed) parts.push(`${postponed} ${postponed === 1 ? 'pospuesta' : 'pospuestas'}`);
  return `Pausas: ${parts.join(' · ')}`;
}

function recordSession(detail = {}) {
  const elapsedMs = Number(detail.elapsedMs);
  const elapsedSec = Number(detail.elapsedSec);
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0 || !Number.isFinite(elapsedSec) || elapsedSec < 0) {
    setStatus('No se pudo registrar la sesión porque el cronómetro envió una duración inválida.');
    resetPauseCounts();
    return;
  }

  const session = {
    date: new Date().toISOString(),
    week: currentWeekKey(),
    durationSec: Math.floor(elapsedSec),
    durationMs: elapsedMs,
    pausesDone: pauseCounts.realizada,
    pausesSkipped: pauseCounts.saltada,
    pausesPostponed: pauseCounts.pospuesta,
  };
  state.sessionDetails.push(session);
  const saved = persist();
  resetPauseCounts();
  render();
  if (saved) {
    setStatus(`Sesión guardada: ${pauseSummary(session)}. Se evaluará frente a las pausas previstas para su duración.`);
  }
}

function saveSettings(event) {
  event.preventDefault();
  if (!els.settingsForm.reportValidity()) return;

  const birth = parseDate(els.birthDate.value);
  const expectancy = Number(els.lifeExpectancy.value);
  const today = new Date();
  const todayUTC = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  if (!birth || birth > todayUTC) {
    els.birthDate.setCustomValidity('La fecha debe ser válida y no puede estar en el futuro.');
    els.birthDate.reportValidity();
    els.birthDate.setCustomValidity('');
    return;
  }
  if (!Number.isInteger(expectancy) || expectancy < 1 || expectancy > 120) {
    els.lifeExpectancy.reportValidity();
    return;
  }

  const firstSave = !state.trackingStart;
  state.birthDate = els.birthDate.value;
  state.lifeExpectancy = expectancy;
  if (firstSave) state.trackingStart = dateKey(currentWeekStart());
  $('calendarScroll').dataset.positioned = '';
  if (persist()) {
    setStatus('Calendario guardado. El balance se calcula con el tiempo y las pausas registradas.');
    els.settingsPanel.open = false;
  }
  render();
}

function applyLoadedState() {
  const result = loadState();
  state = result.state;
  if (result.error) {
    setStatus('No se pudieron leer los datos guardados. Revisa el almacenamiento del navegador; se mostrará un registro nuevo.');
  }
  els.birthDate.value = state.birthDate;
  els.lifeExpectancy.value = String(state.lifeExpectancy);
  if (!state.birthDate) els.settingsPanel.open = true;
}

function replaceImportedState(importedState) {
  const error = saveState(importedState);
  if (error) {
    setStatus('No se pudo guardar la copia importada. El avance actual se conserva.');
    return false;
  }

  state = importedState;
  els.birthDate.value = state.birthDate;
  els.lifeExpectancy.value = String(state.lifeExpectancy);
  els.settingsPanel.open = !state.birthDate;
  $('calendarScroll').dataset.positioned = '';
  resetPauseCounts();
  render();
  setStatus('El avance importado ya está guardado en este navegador.');
  return true;
}

function bindEvents() {
  els.settingsForm.addEventListener('submit', saveSettings);
  els.birthDate.addEventListener('input', () => els.birthDate.setCustomValidity(''));
  window.addEventListener('cronometro:reset', resetPauseCounts);
  window.addEventListener('cronometro:inicio', resetPauseCounts);
  window.addEventListener('pausa:terminada', (event) => {
    const result = event.detail?.resultado;
    if (Object.hasOwn(pauseCounts, result)) pauseCounts[result] += 1;
  });
  window.addEventListener('cronometro:sesion-fin', (event) => recordSession(event.detail));
}

export function initDaily() {
  applyLoadedState();
  bindEvents();
  initProgressTransfer({
    getState: () => state,
    replaceState: replaceImportedState,
  });
  render();
}
