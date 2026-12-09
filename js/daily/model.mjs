export const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
export const PAUSE_INTERVAL_SEC = 15 * 60;

export function mondayOf(date) {
  const monday = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  return monday;
}

export function todayUtcDate() {
  const today = new Date();
  return new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
}

export function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

export function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || dateKey(date) !== value ? null : date;
}

export function weekIndex(start, date) {
  return Math.max(0, Math.floor((date.getTime() - start.getTime()) / WEEK_MS));
}

export function expectedPauses(durationSec) {
  const seconds = Math.max(0, Number(durationSec) || 0);
  return Math.floor(seconds / PAUSE_INTERVAL_SEC) + 1;
}

export function pauseSummary(session) {
  const done = session.pausesDone ?? 0;
  const skipped = session.pausesSkipped ?? 0;
  const postponed = session.pausesPostponed ?? 0;
  const unconfirmed = session.pausesUnconfirmed ?? 0;
  const parts = [
    `${done} ${done === 1 ? 'confirmada' : 'confirmadas'}`,
    `${skipped} ${skipped === 1 ? 'saltada' : 'saltadas'}`,
  ];
  if (unconfirmed) parts.push(`${unconfirmed} sin confirmar`);
  if (postponed) parts.push(`${postponed} ${postponed === 1 ? 'aplazamiento' : 'aplazamientos'}`);
  return `Pausas: ${parts.join(' · ')}`;
}

export function summarizeSessions(sessions) {
  const summary = sessions.reduce((totals, session) => ({
    sessionCount: totals.sessionCount + 1,
    durationSec: totals.durationSec + Math.max(0, Number(session.durationSec) || 0),
    expected: totals.expected + expectedPauses(session.durationSec),
    completed: totals.completed + Math.max(0, Number(session.pausesDone) || 0),
    skipped: totals.skipped + Math.max(0, Number(session.pausesSkipped) || 0),
    postponed: totals.postponed + Math.max(0, Number(session.pausesPostponed) || 0),
    unconfirmed: totals.unconfirmed + Math.max(0, Number(session.pausesUnconfirmed) || 0),
  }), {
    sessionCount: 0,
    durationSec: 0,
    expected: 0,
    completed: 0,
    skipped: 0,
    postponed: 0,
    unconfirmed: 0,
  });

  summary.score = summary.expected
    ? Math.min(100, Math.round((summary.completed / summary.expected) * 100))
    : null;
  return summary;
}

export function groupSessionsByWeek(sessions) {
  const weeks = new Map();
  for (const session of sessions) {
    const bucket = weeks.get(session.week) ?? [];
    bucket.push(session);
    weeks.set(session.week, bucket);
  }
  return weeks;
}

export function formatDuration(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remaining = total % 60;
  return [hours, minutes, remaining].map((part) => String(part).padStart(2, '0')).join(':');
}

export function formatNumber(value) {
  return Math.round(value).toLocaleString('es');
}

export function formatDate(date) {
  return new Intl.DateTimeFormat('es', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function scoreLevel(score) {
  if (score === null || score === undefined) return 0;
  return Math.min(4, Math.ceil(Math.max(0, score) / 25));
}
