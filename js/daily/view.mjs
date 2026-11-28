import {
  dateKey,
  formatDate,
  formatDuration,
  formatNumber,
  groupSessionsByWeek,
  mondayOf,
  parseDate,
  scoreLevel,
  summarizeSessions,
  todayUtcDate,
  WEEK_MS,
  weekIndex,
} from './model.mjs?v=2';

const $ = (id) => document.getElementById(id);

const els = {
  currentDate: $('currentDate'),
  weeklyQuote: $('weeklyQuote'),
  balanceTitle: $('balance-title'),
  weekProgress: $('weekProgress'),
  healthScore: $('healthScore'),
  healthDescription: $('healthDescription'),
  liveStatus: $('liveStatus'),
  totalSessions: $('totalSessions'),
  focusTime: $('focusTime'),
  completedPauses: $('completedPauses'),
  skippedPauses: $('skippedPauses'),
  currentBalance: $('currentBalance'),
  overallBalance: $('overallBalance'),
  lastSessionTime: $('lastSessionTime'),
  lastSessionSummary: $('lastSessionSummary'),
  sessionHistoryTitle: $('sessionHistoryTitle'),
  sessionHistoryEmpty: $('sessionHistoryEmpty'),
  sessionHistory: $('sessionHistory'),
  calendarMeta: $('calendarMeta'),
  calendarAxis: $('calendarAxis'),
  lifeGrid: $('lifeGrid'),
  calendarEmpty: $('calendarEmpty'),
  weekCount: $('weekCount'),
  projectionText: $('projectionText'),
  remainingWeeks: $('remainingWeeks'),
  projectedPauses: $('projectedPauses'),
};

const QUOTES = [
  'Esta semana no vuelve.',
  'Hazle sitio a lo que te hace bien.',
  'El progreso también sabe ir despacio.',
  'Cada pausa también cuenta.',
  'Tu atención es una forma de cuidado.',
  'Lo que repites, te construye.',
  'Vuelve a empezar. Todas las veces que haga falta.',
];

export function setStatus(message) {
  els.liveStatus.textContent = message;
}

function renderQuote(currentWeek) {
  const weekNumber = Math.floor(currentWeek.getTime() / WEEK_MS);
  els.weeklyQuote.textContent = QUOTES[((weekNumber % QUOTES.length) + QUOTES.length) % QUOTES.length];
  els.currentDate.textContent = new Intl.DateTimeFormat('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date()).toLocaleUpperCase('es');
}

function pauseSummary(session) {
  const done = session.pausesDone || 0;
  const skipped = session.pausesSkipped || 0;
  const postponed = session.pausesPostponed || 0;
  const parts = [
    `${done} ${done === 1 ? 'realizada' : 'realizadas'}`,
    `${skipped} ${skipped === 1 ? 'saltada' : 'saltadas'}`,
  ];
  if (postponed > 0) parts.push(`${postponed} ${postponed === 1 ? 'pospuesta' : 'pospuestas'}`);
  return `Pausas: ${parts.join(' · ')}`;
}

function renderSessionHistory(sessions) {
  const entries = [...sessions].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const latest = entries[0];
  els.sessionHistoryTitle.textContent = `HISTORIAL DE SESIONES · ${entries.length}`;
  els.sessionHistoryEmpty.hidden = entries.length > 0;
  els.sessionHistory.replaceChildren(...entries.slice(0, 8).map((session) => {
    const item = document.createElement('li');
    const heading = document.createElement('div');
    heading.className = 'history-entry-heading';
    const title = document.createElement('strong');
    title.textContent = 'Sesión de enfoque';
    const duration = document.createElement('time');
    duration.textContent = formatDuration(session.durationSec);
    heading.append(title, duration);

    const date = document.createElement('span');
    date.className = 'history-entry-date';
    const started = new Date(session.date);
    date.textContent = Number.isNaN(started.getTime()) ? '' : new Intl.DateTimeFormat('es', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(started);

    const pauses = document.createElement('span');
    pauses.className = 'history-entry-pauses';
    pauses.textContent = pauseSummary(session);
    item.append(heading, date, pauses);
    return item;
  }));

  if (latest) {
    els.lastSessionTime.textContent = formatDuration(latest.durationSec);
    els.lastSessionSummary.textContent = pauseSummary(latest);
  } else {
    els.lastSessionTime.textContent = 'Todavía no hay sesiones';
    els.lastSessionSummary.textContent = 'Termina una sesión para guardar sus pausas.';
  }
}

function scoreDescription(score) {
  if (score === null) return 'El balance aparecerá al registrar una sesión.';
  if (score >= 75) return 'Buen ritmo de pausas respecto al tiempo de enfoque registrado.';
  if (score >= 50) return 'Hay espacio para hacer más de las pausas que te propone el cronómetro.';
  return 'El cronómetro registró pocas pausas realizadas frente a las oportunidades de esta semana.';
}

export function renderOverview({
  sessions,
  trackedSessions,
  currentWeekKey,
  remainingWeeks,
  projectedPauses,
}) {
  const all = summarizeSessions(sessions);
  const tracked = summarizeSessions(trackedSessions);
  const current = summarizeSessions(sessions.filter((session) => session.week === currentWeekKey));
  const currentScore = current.sessionCount ? current.score : null;
  const overallScore = all.sessionCount ? all.score : null;
  const focusDuration = formatDuration(current.durationSec);

  els.balanceTitle.textContent = currentScore === null
    ? 'El equilibrio también se entrena.'
    : `Balance semanal: ${currentScore}%`;
  els.healthScore.textContent = currentScore === null ? '—' : `${currentScore}%`;
  els.healthDescription.textContent = scoreDescription(currentScore);
  els.weekProgress.textContent = current.sessionCount
    ? `${focusDuration} de enfoque · ${current.completed} de ${current.expected} pausas realizadas · ${current.skipped} saltadas`
    : 'Esta semana aún no hay sesiones registradas. El cronómetro contará las pausas realizadas y saltadas.';

  els.totalSessions.textContent = formatNumber(all.sessionCount);
  els.focusTime.textContent = formatDuration(all.durationSec);
  els.completedPauses.textContent = formatNumber(all.completed);
  els.skippedPauses.textContent = formatNumber(all.skipped);
  els.currentBalance.textContent = currentScore === null ? '—' : `${currentScore}%`;
  els.overallBalance.textContent = overallScore === null ? '—' : `${overallScore}%`;

  els.remainingWeeks.textContent = remainingWeeks === null ? '—' : formatNumber(remainingWeeks);
  els.projectedPauses.textContent = projectedPauses === null ? '—' : formatNumber(projectedPauses);
  if (remainingWeeks === null) {
    els.projectionText.textContent = 'Añade tu fecha de nacimiento para ver tu horizonte. La proyección de pausas se basará en tus sesiones y registros reales.';
  } else if (!tracked.sessionCount) {
    els.projectionText.textContent = 'Cuando registres sesiones, estimaremos cuántas pausas podrías realizar a tu ritmo actual. Es una proyección, no una meta.';
  } else {
    els.projectionText.textContent = `En las semanas que quedan hasta tu horizonte, tu ritmo actual proyecta unas ${formatNumber(projectedPauses)} pausas realizadas. Es una estimación, no una meta.`;
  }

  renderSessionHistory(sessions);
  return {
    current,
    tracked,
    averageScore: tracked.sessionCount ? tracked.score : null,
  };
}

function weekCell(index, startDate, currentIndex, trackStartIndex, weeklySummaries, projectedScore) {
  const date = new Date(startDate.getTime() + index * WEEK_MS);
  const key = dateKey(date);
  const summary = weeklySummaries.get(key);
  const isCurrent = index === currentIndex;
  const isFuture = index > currentIndex;
  const isTracked = index >= trackStartIndex;
  const tile = document.createElement('span');
  tile.className = 'week-cell';

  if (isFuture) {
    if (projectedScore !== null) {
      tile.classList.add('week-projection', `projection-level-${scoreLevel(projectedScore)}`);
    } else {
      tile.classList.add('week-projection');
    }
    tile.setAttribute('aria-label', `Semana futura, ${formatDate(date)}. Proyección tenue basada en tus pausas registradas.`);
    tile.title = `Semana proyectada · ${formatDate(date)}`;
  } else if (!isTracked) {
    tile.classList.add('week-untracked');
    tile.setAttribute('aria-label', `Semana anterior al registro, ${formatDate(date)}.`);
    tile.title = `Antes de empezar a registrar · ${formatDate(date)}`;
  } else if (!summary?.sessionCount) {
    tile.classList.add('week-empty');
    tile.setAttribute('aria-label', `${formatDate(date)}: sin sesiones registradas.`);
    tile.title = `${formatDate(date)} · sin sesiones`;
  } else {
    tile.classList.add(`week-level-${scoreLevel(summary.score)}`);
    tile.setAttribute(
      'aria-label',
      `${formatDate(date)}: ${summary.score}% de balance, ${summary.completed} pausas realizadas de ${summary.expected} esperadas, ${formatDuration(summary.durationSec)} de enfoque.`,
    );
    tile.title = `${formatDate(date)} · ${summary.score}% · ${summary.completed}/${summary.expected} pausas`;
  }

  if (isCurrent) tile.classList.add('week-current');
  tile.dataset.week = key;
  return tile;
}

function clearCalendar() {
  els.lifeGrid.replaceChildren();
  els.lifeGrid.hidden = true;
  els.calendarAxis.hidden = true;
  els.calendarEmpty.hidden = false;
  els.calendarMeta.textContent = '52 semanas × años de vida';
  els.weekCount.textContent = 'Añade tu fecha de nacimiento';
}

export function renderCalendar({ birthDate, lifeExpectancy, trackingStart, sessions, averageScore }) {
  const birthDateValue = parseDate(birthDate);
  if (!birthDateValue) {
    clearCalendar();
    return;
  }

  const currentWeek = mondayOf(todayUtcDate());
  const birth = mondayOf(birthDateValue);
  const currentIndex = weekIndex(birth, currentWeek);
  const trackStartDate = mondayOf(parseDate(trackingStart) ?? currentWeek);
  const trackStartIndex = weekIndex(birth, trackStartDate);
  const lifeWeeks = Math.max(Math.round(lifeExpectancy * 52), currentIndex + 1);
  const rows = Math.ceil(lifeWeeks / 52);
  const weeklySummaries = new Map(
    [...groupSessionsByWeek(sessions)].map(([key, entries]) => [key, summarizeSessions(entries)]),
  );
  const gridFragment = document.createDocumentFragment();
  const axisFragment = document.createDocumentFragment();
  const axisLabel = document.createElement('span');
  axisLabel.className = 'axis-year';
  axisLabel.textContent = 'AÑO';
  axisFragment.append(axisLabel);

  for (let week = 1; week <= 52; week += 1) {
    const label = document.createElement('span');
    label.className = 'axis-week';
    if ([1, 13, 26, 39, 52].includes(week)) label.textContent = String(week).padStart(2, '0');
    axisFragment.append(label);
  }

  for (let year = 0; year < rows; year += 1) {
    const row = document.createElement('div');
    row.className = 'life-year';
    const yearLabel = document.createElement('span');
    yearLabel.className = 'year-label';
    yearLabel.textContent = year % 5 === 0 ? String(year).padStart(2, '0') : '';
    yearLabel.setAttribute('aria-hidden', 'true');
    row.append(yearLabel);

    for (let week = 0; week < 52; week += 1) {
      const index = year * 52 + week;
      if (index >= lifeWeeks) break;
      row.append(weekCell(index, birth, currentIndex, trackStartIndex, weeklySummaries, averageScore));
    }
    gridFragment.append(row);
  }

  els.calendarAxis.replaceChildren(axisFragment);
  els.lifeGrid.replaceChildren(gridFragment);
  els.calendarEmpty.hidden = true;
  els.lifeGrid.hidden = false;
  els.calendarAxis.hidden = false;
  els.calendarMeta.textContent = `52 semanas × ${lifeExpectancy} años`;
  els.weekCount.textContent = `${formatNumber(currentIndex + 1)} semanas vividas · ${formatNumber(Math.max(0, currentIndex - trackStartIndex + 1))} desde que empezaste`;

  const calendar = $('calendarScroll');
  const currentTile = calendar.querySelector('.week-current');
  if (currentTile && !calendar.dataset.positioned) {
    const tileRect = currentTile.getBoundingClientRect();
    const calendarRect = calendar.getBoundingClientRect();
    if (tileRect.left < calendarRect.left || tileRect.right > calendarRect.right) {
      calendar.scrollLeft += tileRect.left - calendarRect.left - (calendar.clientWidth / 2);
    }
    calendar.dataset.positioned = 'true';
  }
}

export function renderAll({ state, sessions, trackingStart, currentWeekKey }) {
  const firstSessionWeek = sessions.reduce(
    (first, session) => (!first || session.week < first ? session.week : first),
    '',
  );
  const effectiveTrackingStart = firstSessionWeek && (!trackingStart || firstSessionWeek < trackingStart)
    ? firstSessionWeek
    : trackingStart;
  const trackedSessions = sessions.filter((session) => (
    !effectiveTrackingStart || (session.week >= effectiveTrackingStart && session.week <= currentWeekKey)
  ));
  const currentWeek = mondayOf(todayUtcDate());
  const birth = parseDate(state.birthDate);
  let remainingWeeks = null;
  let trackedWeeks = 0;
  let projectedPauses = null;

  if (birth) {
    const birthMonday = mondayOf(birth);
    const currentIndex = weekIndex(birthMonday, currentWeek);
    const start = mondayOf(parseDate(effectiveTrackingStart) ?? currentWeek);
    const startIndex = weekIndex(birthMonday, start);
    trackedWeeks = Math.max(1, currentIndex - startIndex + 1);
    remainingWeeks = Math.max(0, Math.round(state.lifeExpectancy * 52) - currentIndex - 1);
    const trackedSummary = summarizeSessions(trackedSessions);
    projectedPauses = Math.round((trackedSummary.completed / trackedWeeks) * remainingWeeks);
  }

  const overview = renderOverview({
    sessions,
    trackedSessions,
    currentWeekKey,
    remainingWeeks,
    projectedPauses,
  });
  renderQuote(currentWeek);
  renderCalendar({
    birthDate: state.birthDate,
    lifeExpectancy: state.lifeExpectancy,
    trackingStart: effectiveTrackingStart,
    sessions,
    averageScore: overview.averageScore,
  });
}
