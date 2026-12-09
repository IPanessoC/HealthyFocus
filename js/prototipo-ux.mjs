import { createPostureDemo } from './posture-demo.mjs';
import { exercises as catalog, familyNames } from './exercise-families.mjs';

const FIRST_REMINDER = 15 * 60;
const SNOOZE = 5 * 60;
const PREFERENCES_KEY = 'healthyfocus-prototipo-ux-familias';
const GUIDE_KEY = 'healthyfocus-prototipo-ux-guia-v1';
const posture = {
  id: 'posture', title: 'Cambio de posición', seconds: 30,
  instruction: 'Suelta el teclado, cambia de posición con comodidad y aparta la vista de la pantalla.',
};
const exercises = catalog.map((exercise) => ({ ...exercise, seconds: 120 }));
const outcomes = {
  done: 'Hecha', skipped: 'Saltada', snoozed: 'Pospuesta', unconfirmed: 'Sin confirmar',
};

const els = Object.fromEntries(
  [...document.querySelectorAll('[id]')].map((element) => [element.id, element]),
);
const settings = els['preferences-dialog'];
const dialog = els['break-dialog'];
const guide = els['posture-guide'];
const guideDemo = createPostureDemo(els['guide-demo']);
const breakDemo = createPostureDemo(els['break-demo']);
const familyInputs = [...els['preferences-form'].querySelectorAll('[name="family"]')];
let preferences = Object.keys(familyNames);
let guideSeen = false;
try {
  guideSeen = localStorage.getItem(GUIDE_KEY) === 'seen';
  const saved = JSON.parse(localStorage.getItem(PREFERENCES_KEY));
  const valid = Array.isArray(saved) && saved.filter((family) => Object.hasOwn(familyNames, family));
  if (valid.length) preferences = [...new Set(valid)];
} catch { /* Defaults still work when storage is unavailable. */ }

let phase = 'ready';
let focusSeconds = 0;
let startedAt = 0;
let nextAt = FIRST_REMINDER;
let pauseEndsAt = 0;
let currentReminder = null;
let history = [];
let nextExercise = 0;
let returnFocus = null;
let startAfterGuide = false;

const twoDigits = (value) => String(value).padStart(2, '0');
const shortTime = (seconds) => [Math.floor(seconds / 60), seconds % 60].map(twoDigits).join(':');
const focusTime = (seconds) => [Math.floor(seconds / 3600), shortTime(seconds % 3600)].map(twoDigits).join(':');
const now = () => performance.now();
const elapsed = () => focusSeconds + (phase === 'running' ? Math.floor((now() - startedAt) / 1000) : 0);
const selectedExercises = () => exercises.filter(({ family }) => preferences.includes(family));
const duration = ({ seconds }) => seconds < 60 ? `${seconds} s` : `${seconds / 60} min`;

function suggestExercise() {
  const choices = selectedExercises();
  const lastExercise = history.at(-1)?.exercise;
  const choice = choices[nextExercise++ % choices.length];
  return choices.length > 1 && choice === lastExercise
    ? choices[nextExercise++ % choices.length]
    : choice;
}

function renderClock() {
  const seconds = elapsed();
  els['focus-clock'].textContent = focusTime(seconds);
  const starting = phase === 'ready' || phase === 'ended';
  els['next-break'].textContent = starting
    ? 'Primer aviso a los 15 min de enfoque.'
    : `Próximo aviso en ${shortTime(Math.max(0, nextAt - seconds))} de enfoque.`;
}

function renderSession() {
  const labels = {
    ready: ['Listo', 'Iniciar enfoque'],
    running: ['En enfoque', 'Pausar enfoque'],
    paused: ['En pausa manual', 'Reanudar enfoque'],
    offer: ['Aviso de pausa', 'En pausa'],
    exercise: ['Haciendo una pausa', 'En pausa'],
    check: ['Pausa terminada', 'En pausa'],
    ended: ['Sesión terminada', 'Nueva sesión'],
  };
  const [status, action] = labels[phase];
  const busy = ['offer', 'exercise', 'check'].includes(phase);
  els['timer-state'].textContent = status;
  els['focus-action'].textContent = action;
  els['focus-action'].disabled = busy;
  els['end-session'].disabled = phase !== 'running' && phase !== 'paused';
  els.simulate.disabled = phase !== 'running';
  renderClock();
}

function renderBalance() {
  const count = (outcome) => history.filter((entry) => entry.outcome === outcome).length;
  els.score.textContent = history.length
    ? `${count('done')} de ${history.length} pausas confirmadas`
    : 'Todavía no hay pausas';
  els.outcomes.textContent = history.length
    ? `${count('skipped')} saltadas · ${count('snoozed')} pospuestas · ${count('unconfirmed')} sin confirmar`
    : 'Aquí verás qué pasó con cada aviso.';
  els.history.hidden = history.length === 0;
  els.history.replaceChildren(...history.map(({ exercise, outcome }) => {
    const row = document.createElement('li');
    row.textContent = `${exercise.title} · ${outcomes[outcome]}`;
    return row;
  }));
}

function startFocus() {
  phase = 'running';
  startedAt = now();
  renderSession();
}

function beginSession() {
  focusSeconds = 0;
  nextAt = FIRST_REMINDER;
  history = [];
  nextExercise = 0;
  currentReminder = null;
  renderBalance();
  startFocus();
}

function openGuide(startOnContinue) {
  startAfterGuide = startOnContinue;
  els['guide-continue'].textContent = startOnContinue ? 'Empezar enfoque' : 'Volver';
  guide.showModal();
  guide.scrollTop = 0;
  guideDemo.play({ delay: 400 });
}

function focusAction() {
  if (phase === 'running') {
    focusSeconds = elapsed();
    phase = 'paused';
    renderSession();
    return;
  }
  if (phase === 'ready' || phase === 'ended') {
    if (guideSeen) beginSession();
    else openGuide(true);
    return;
  }
  startFocus();
}

function showBreakView(view) {
  const { exercise } = currentReminder;
  const choosing = view === 'choose';
  const offer = view === 'offer';
  const checking = view === 'check';
  const active = view === 'exercise';
  const postureOffer = offer && exercise.id === posture.id;
  const postureExercise = active && exercise.id === posture.id;
  els['posture-label'].hidden = !postureOffer;
  els['break-demo'].hidden = !postureOffer && !postureExercise;
  if (!postureExercise) breakDemo.reset();
  if (postureOffer) els['posture-label'].textContent = `Pausa breve · ${duration(exercise)}`;
  els['break-title'].textContent = choosing ? 'Elige un ejercicio'
    : checking ? '¿Hiciste la pausa?'
      : exercise.title;
  els['break-description'].textContent = choosing ? 'Este cambio se aplica a la pausa de ahora.'
    : checking ? 'Confírmala para que cuente como hecha en tu balance.'
      : postureOffer ? exercise.instruction
        : `${duration(exercise)} · ${exercise.instruction}`;
  els['break-clock'].hidden = !active;
  els['exercise-form'].hidden = !choosing;
  els['offer-actions'].hidden = !offer;
  els['complete-actions'].hidden = !active && !checking;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  els['break-title'].focus({ preventScroll: true });
}

function openReminder() {
  if (phase !== 'running' || settings.open || guide.open) return;
  focusSeconds = elapsed();
  phase = 'offer';
  if (!currentReminder) {
    const isFirst = history.length === 0;
    const exercise = isFirst ? posture : suggestExercise();
    currentReminder = { exercise, isFirst, outcome: null };
  }
  returnFocus = document.activeElement === els.simulate ? els.simulate : els['focus-action'];
  renderSession();
  showBreakView('offer');
}

function resolveReminder(outcome) {
  breakDemo.reset();
  currentReminder.outcome = outcome;
  if (!history.includes(currentReminder)) history.push(currentReminder);
  if (outcome === 'snoozed') {
    nextAt = focusSeconds + SNOOZE;
  } else {
    currentReminder = null;
    nextAt = focusSeconds + FIRST_REMINDER;
  }
  dialog.close();
  renderBalance();
  startFocus();
  returnFocus?.focus({ preventScroll: true });
}

function update() {
  if (phase === 'running') {
    renderClock();
    if (elapsed() >= nextAt) openReminder();
  }
  if (phase === 'exercise') {
    const remaining = Math.max(0, Math.ceil((pauseEndsAt - now()) / 1000));
    els['break-clock'].textContent = shortTime(remaining);
    if (remaining === 0) {
      phase = 'check';
      renderSession();
      showBreakView('check');
    }
  }
}

function renderPreferences() {
  els['preferences-summary'].textContent = preferences.map((family) => familyNames[family]).join(' · ');
}

els.mode.addEventListener('click', () => {
  const dark = els.mode.getAttribute('aria-pressed') !== 'true';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  els.mode.setAttribute('aria-pressed', String(dark));
});
els['focus-action'].addEventListener('click', focusAction);
els['open-guide'].addEventListener('click', () => openGuide(false));
els['guide-replay'].addEventListener('click', () => guideDemo.play({ delay: 240 }));
els['guide-continue'].addEventListener('click', () => {
  const start = startAfterGuide;
  guideSeen = true;
  try { localStorage.setItem(GUIDE_KEY, 'seen'); } catch { /* The guide is still available during this visit. */ }
  guide.close();
  if (start) beginSession();
});
guide.addEventListener('close', () => guideDemo.reset());
els['end-session'].addEventListener('click', () => {
  focusSeconds = elapsed();
  phase = 'ended';
  renderSession();
  els['balance-title'].focus();
});
els.simulate.addEventListener('click', () => {
  focusSeconds = Math.max(elapsed(), nextAt);
  startedAt = now();
  openReminder();
});
els['open-preferences'].addEventListener('click', () => {
  for (const choice of familyInputs) choice.checked = preferences.includes(choice.value);
  els['save-preferences'].disabled = false;
  settings.showModal();
});
els['preferences-form'].addEventListener('change', () => {
  els['save-preferences'].disabled = !familyInputs.some(({ checked }) => checked);
});
els['preferences-form'].addEventListener('submit', (event) => {
  event.preventDefault();
  const chosen = familyInputs.filter(({ checked }) => checked).map(({ value }) => value);
  if (!chosen.length) return;
  preferences = chosen;
  try { localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences)); } catch { /* In-memory choice remains available. */ }
  renderPreferences();
  settings.close();
});
els['cancel-preferences'].addEventListener('click', () => settings.close());
els['change-exercise'].addEventListener('click', () => {
  const options = els['exercise-options'];
  const legend = document.createElement('legend');
  legend.textContent = 'Opciones para esta pausa';
  legend.className = 'sr-only';
  const available = currentReminder.isFirst ? [posture, ...exercises] : exercises;
  options.replaceChildren(legend, ...available.map((exercise) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'exercise';
    input.value = exercise.id;
    input.checked = exercise.id === currentReminder.exercise.id;
    label.className = 'choice';
    label.append(input, `${exercise.title} · ${duration(exercise)}`);
    return label;
  }));
  showBreakView('choose');
});
els['exercise-form'].addEventListener('submit', (event) => {
  event.preventDefault();
  const choice = new FormData(event.currentTarget).get('exercise');
  const exercise = [posture, ...exercises].find(({ id }) => id === choice);
  if (exercise) currentReminder.exercise = exercise;
  showBreakView('offer');
});
els['cancel-exercise'].addEventListener('click', () => showBreakView('offer'));
els['accept-break'].addEventListener('click', () => {
  phase = 'exercise';
  pauseEndsAt = now() + currentReminder.exercise.seconds * 1000;
  update();
  renderSession();
  showBreakView('exercise');
  if (currentReminder.exercise.id === posture.id) breakDemo.play();
});
els.snooze.addEventListener('click', () => resolveReminder('snoozed'));
els['skip-break'].addEventListener('click', () => resolveReminder('skipped'));
els['confirm-break'].addEventListener('click', () => resolveReminder('done'));
els['without-confirming'].addEventListener('click', () => resolveReminder('unconfirmed'));
dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  if (!els['exercise-form'].hidden) showBreakView('offer');
  else resolveReminder(phase === 'offer' ? 'skipped' : 'unconfirmed');
});

renderPreferences();
renderBalance();
renderSession();
setInterval(update, 250);
