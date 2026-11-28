(() => {
  'use strict';

  const STORAGE_KEY = 'daily-memento-v1';
  const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  const QUOTES = [
    'Esta semana no vuelve.',
    'Hazle sitio a lo que te hace bien.',
    'El progreso también sabe ir despacio.',
    'Una pequeña promesa, cumplida.',
    'Vuelve a empezar. Todas las veces que haga falta.',
    'Tu atención es una forma de cuidado.',
    'Lo que repites, te construye.',
  ];

  const $ = (id) => document.getElementById(id);
  const els = {
    currentDate: $('currentDate'),
    weeklyQuote: $('weeklyQuote'),
    habitTitle: $('habit-title'),
    weekProgress: $('weekProgress'),
    btnSession: $('btnSession'),
    btnUndo: $('btnUndo'),
    liveStatus: $('liveStatus'),
    totalSessions: $('totalSessions'),
    currentStreak: $('currentStreak'),
    bestStreak: $('bestStreak'),
    completionRate: $('completionRate'),
    completionNote: $('completionNote'),
    calendarMeta: $('calendarMeta'),
    calendarAxis: $('calendarAxis'),
    lifeGrid: $('lifeGrid'),
    calendarEmpty: $('calendarEmpty'),
    weekCount: $('weekCount'),
    projectionText: $('projectionText'),
    remainingWeeks: $('remainingWeeks'),
    projectedSessions: $('projectedSessions'),
    settingsPanel: $('settingsPanel'),
    settingsForm: $('settingsForm'),
    birthDate: $('birthDate'),
    lifeExpectancy: $('lifeExpectancy'),
    activity: $('activity'),
    weeklyGoal: $('weeklyGoal'),
  };

  const state = {
    birthDate: '',
    lifeExpectancy: 80,
    activity: '',
    weeklyGoal: 3,
    trackingStart: '',
    sessions: {},
  };

  function mondayOf(date) {
    const monday = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    const day = monday.getUTCDay();
    monday.setUTCDate(monday.getUTCDate() - ((day + 6) % 7));
    return monday;
  }

  function dateKey(date) {
    return date.toISOString().slice(0, 10);
  }

  function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isNaN(date.getTime()) || dateKey(date) !== value ? null : date;
  }

  function weekIndex(start, date) {
    return Math.max(0, Math.floor((date.getTime() - start.getTime()) / WEEK_MS));
  }

  function currentWeekStart() {
    return mondayOf(new Date());
  }

  function setStatus(message) {
    els.liveStatus.textContent = message;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      setStatus('No se pudieron guardar los cambios en este dispositivo. Revisa los permisos de almacenamiento.');
      return false;
    }
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const data = JSON.parse(saved);
      if (!data || typeof data !== 'object' || !data.sessions || typeof data.sessions !== 'object') {
        throw new TypeError('Los datos guardados no tienen el formato esperado.');
      }

      state.birthDate = typeof data.birthDate === 'string' ? data.birthDate : '';
      state.lifeExpectancy = Number(data.lifeExpectancy) || 80;
      state.activity = typeof data.activity === 'string' ? data.activity : '';
      state.weeklyGoal = Number(data.weeklyGoal) || 3;
      state.trackingStart = typeof data.trackingStart === 'string' ? data.trackingStart : '';
      state.sessions = data.sessions;
    } catch {
      setStatus('No se pudieron leer los datos guardados. Puedes volver a configurar tu calendario.');
    }
  }

  function formatNumber(value) {
    return Math.round(value).toLocaleString('es');
  }

  function formatDate(date) {
    return new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
      .format(date);
  }

  function renderQuote(currentWeek) {
    const weekOfYear = Math.floor(currentWeek.getTime() / WEEK_MS);
    els.weeklyQuote.textContent = QUOTES[((weekOfYear % QUOTES.length) + QUOTES.length) % QUOTES.length];
    els.currentDate.textContent = new Intl.DateTimeFormat('es', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    }).format(new Date()).toLocaleUpperCase('es');
  }

  function intensityClass(count, goal) {
    if (count < 1) return 'week-empty';
    const level = Math.min(4, Math.ceil((count / goal) * 4));
    return `week-level-${level}`;
  }

  function createWeek(index, startDate, currentIndex, trackStartIndex, projectedLevel) {
    const date = new Date(startDate.getTime() + index * WEEK_MS);
    const key = dateKey(date);
    const count = Number(state.sessions[key]) || 0;
    const isCurrent = index === currentIndex;
    const isFuture = index > currentIndex;
    const isTracked = index >= trackStartIndex;
    const tile = document.createElement(isCurrent ? 'button' : 'span');

    tile.className = 'week-cell';
    if (isCurrent) {
      tile.type = 'button';
      tile.classList.add('week-current', intensityClass(count, state.weeklyGoal));
      tile.setAttribute('aria-label', `Semana actual, ${formatDate(date)}. ${count} sesiones de ${state.weeklyGoal}. Pulsa para registrar una sesión.`);
    } else if (isFuture) {
      tile.classList.add('week-projection', `projection-level-${projectedLevel}`);
      tile.setAttribute('aria-label', `Semana futura, ${formatDate(date)}. Proyección según tu ritmo actual.`);
      tile.title = `Semana proyectada · ${formatDate(date)}`;
    } else if (!isTracked) {
      tile.classList.add('week-untracked');
      tile.setAttribute('aria-label', `Semana anterior al registro, ${formatDate(date)}.`);
      tile.title = `Antes de empezar a registrar · ${formatDate(date)}`;
    } else {
      tile.classList.add(intensityClass(count, state.weeklyGoal));
      tile.setAttribute('aria-label', `${formatDate(date)}: ${count} ${count === 1 ? 'sesión' : 'sesiones'}${count >= state.weeklyGoal ? ', meta cumplida' : ''}.`);
      tile.title = `${formatDate(date)} · ${count} ${count === 1 ? 'sesión' : 'sesiones'}`;
    }

    tile.dataset.week = key;
    return tile;
  }

  function renderCalendar(startDate, currentIndex, trackStartIndex, projectedLevel) {
    const lifeWeeks = Math.max(Math.round(state.lifeExpectancy * 52), currentIndex + 1);
    const rows = Math.ceil(lifeWeeks / 52);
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
        row.append(createWeek(index, startDate, currentIndex, trackStartIndex, projectedLevel));
      }
      gridFragment.append(row);
    }

    els.calendarAxis.replaceChildren(axisFragment);
    els.lifeGrid.replaceChildren(gridFragment);
    els.calendarEmpty.hidden = true;
    els.lifeGrid.hidden = false;
    els.calendarAxis.hidden = false;
    els.calendarMeta.textContent = `52 semanas × ${state.lifeExpectancy} años`;
    els.weekCount.textContent = `${formatNumber(currentIndex + 1)} semanas vividas`;
  }

  function renderEmptyCalendar() {
    els.lifeGrid.replaceChildren();
    els.lifeGrid.hidden = true;
    els.calendarAxis.hidden = true;
    els.calendarEmpty.hidden = false;
    els.calendarMeta.textContent = `52 semanas × ${state.lifeExpectancy} años`;
    els.weekCount.textContent = 'Añade tu fecha de nacimiento';
    els.totalSessions.textContent = '0';
    els.currentStreak.textContent = '0';
    els.bestStreak.textContent = '0';
    els.completionRate.textContent = '0%';
    els.completionNote.textContent = 'de las semanas registradas';
    els.remainingWeeks.textContent = '—';
    els.projectedSessions.textContent = '—';
    els.projectionText.textContent = 'Añade tu fecha de nacimiento para calcular tu horizonte. Cuando registres algunas semanas, estimaremos el ritmo de tus sesiones.';
    els.habitTitle.textContent = state.activity ? `Cada sesión cuenta: ${state.activity}.` : 'Todavía estás a tiempo de empezar.';
    els.weekProgress.textContent = state.activity
      ? `${state.activity} · meta de ${state.weeklyGoal} ${state.weeklyGoal === 1 ? 'sesión' : 'sesiones'} por semana`
      : 'Configura tu hábito para comenzar a registrar.';
    els.btnSession.disabled = true;
    els.btnUndo.hidden = true;
  }

  function render() {
    const currentWeek = currentWeekStart();
    renderQuote(currentWeek);
    if (!parseDate(state.birthDate)) {
      renderEmptyCalendar();
      return;
    }

    const birth = mondayOf(parseDate(state.birthDate));
    const currentIndex = weekIndex(birth, currentWeek);
    const trackStartDate = mondayOf(parseDate(state.trackingStart) || currentWeek);
    const trackStartIndex = weekIndex(birth, trackStartDate);
    const currentKey = dateKey(currentWeek);
    const currentSessions = Number(state.sessions[currentKey]) || 0;
    const trackedWeeks = Math.max(1, currentIndex - trackStartIndex + 1);
    const end = new Date(currentWeek.getTime() + WEEK_MS);

    let totalSessions = 0;
    let completedWeeks = 0;
    let currentStreak = 0;
    let bestStreak = 0;
    let streak = 0;

    for (let index = trackStartIndex; index <= currentIndex; index += 1) {
      const date = new Date(birth.getTime() + index * WEEK_MS);
      const count = Number(state.sessions[dateKey(date)]) || 0;
      totalSessions += count;
      if (count >= state.weeklyGoal) {
        completedWeeks += 1;
        streak += 1;
        bestStreak = Math.max(bestStreak, streak);
      } else {
        streak = 0;
      }
    }
    if (currentSessions >= state.weeklyGoal) {
      for (let index = currentIndex; index >= trackStartIndex; index -= 1) {
        const date = new Date(birth.getTime() + index * WEEK_MS);
        if ((Number(state.sessions[dateKey(date)]) || 0) < state.weeklyGoal) break;
        currentStreak += 1;
      }
    }

    const completion = Math.round((completedWeeks / trackedWeeks) * 100);
    const averageSessions = totalSessions / trackedWeeks;
    const remaining = Math.max(0, (state.lifeExpectancy * 52) - currentIndex - 1);
    const projected = Math.round(averageSessions * remaining);
    const projectedLevel = Math.min(4, Math.max(0, Math.ceil((averageSessions / state.weeklyGoal) * 4)));
    const activityText = state.activity || 'tu hábito';

    els.habitTitle.textContent = `Esta semana: ${activityText}.`;
    els.weekProgress.textContent = `${currentSessions} de ${state.weeklyGoal} ${state.weeklyGoal === 1 ? 'sesión registrada' : 'sesiones registradas'} · ${Math.max(0, state.weeklyGoal - currentSessions)} para cumplir tu meta`;
    els.btnSession.disabled = false;
    els.btnUndo.hidden = currentSessions < 1;
    els.totalSessions.textContent = formatNumber(totalSessions);
    els.currentStreak.textContent = `${formatNumber(currentStreak)} sem.`;
    els.bestStreak.textContent = `${formatNumber(bestStreak)} sem.`;
    els.completionRate.textContent = `${completion}%`;
    els.completionNote.textContent = `${completedWeeks} de ${trackedWeeks} semanas`;
    els.remainingWeeks.textContent = formatNumber(remaining);
    els.projectedSessions.textContent = formatNumber(projected);
    els.projectionText.textContent = `A tu ritmo de ${averageSessions.toFixed(1)} ${averageSessions === 1 ? 'sesión' : 'sesiones'} por semana, podrías sumar unas ${formatNumber(projected)} sesiones más. Una estimación, no una obligación.`;
    renderCalendar(birth, currentIndex, trackStartIndex, projectedLevel);

    if (currentIndex >= state.lifeExpectancy * 52) {
      els.projectionText.textContent = `Has alcanzado el horizonte de ${state.lifeExpectancy} años que elegiste. Puedes ajustar tu expectativa de vida cuando quieras.`;
    }

    const calendar = $('calendarScroll');
    const currentTile = calendar.querySelector('.week-current');
    if (currentTile && !calendar.dataset.positioned) {
      currentTile.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      calendar.dataset.positioned = 'true';
    }
    if (currentTile) {
      currentTile.addEventListener('click', addSession, { once: true });
    }
  }

  function addSession() {
    if (!parseDate(state.birthDate)) {
      els.settingsPanel.open = true;
      els.birthDate.focus();
      setStatus('Añade tu fecha de nacimiento y guarda los ajustes antes de registrar.');
      return;
    }
    const key = dateKey(currentWeekStart());
    state.sessions[key] = (Number(state.sessions[key]) || 0) + 1;
    saveState();
    setStatus(`Sesión registrada. Llevas ${state.sessions[key]} esta semana.`);
    render();
  }

  function undoSession() {
    const key = dateKey(currentWeekStart());
    const count = Number(state.sessions[key]) || 0;
    if (count < 1) return;
    if (count === 1) delete state.sessions[key];
    else state.sessions[key] = count - 1;
    saveState();
    setStatus('Se deshizo la última sesión de esta semana.');
    render();
  }

  function saveSettings(event) {
    event.preventDefault();
    if (!els.settingsForm.reportValidity()) return;

    const birth = parseDate(els.birthDate.value);
    const today = new Date();
    const todayUTC = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
    if (!birth || birth > todayUTC) {
      els.birthDate.setCustomValidity('La fecha debe ser válida y no puede estar en el futuro.');
      els.birthDate.reportValidity();
      els.birthDate.setCustomValidity('');
      return;
    }

    const isFirstSave = !state.trackingStart;
    state.birthDate = els.birthDate.value;
    state.lifeExpectancy = Number(els.lifeExpectancy.value);
    state.activity = els.activity.value.trim();
    state.weeklyGoal = Number(els.weeklyGoal.value);
    if (isFirstSave) state.trackingStart = dateKey(currentWeekStart());
    saveState();
    $('calendarScroll').dataset.positioned = '';
    setStatus('Ajustes guardados. Tu calendario ya está listo.');
    render();
    els.settingsPanel.open = false;
  }

  function bind() {
    els.btnSession.addEventListener('click', addSession);
    els.btnUndo.addEventListener('click', undoSession);
    els.settingsForm.addEventListener('submit', saveSettings);
    els.birthDate.addEventListener('input', () => els.birthDate.setCustomValidity(''));
  }

  loadState();
  els.birthDate.value = state.birthDate;
  els.lifeExpectancy.value = String(state.lifeExpectancy);
  els.activity.value = state.activity;
  els.weeklyGoal.value = String(state.weeklyGoal);
  if (!state.birthDate) els.settingsPanel.open = true;
  bind();
  render();
})();
