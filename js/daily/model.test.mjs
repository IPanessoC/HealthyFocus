import test from 'node:test';
import assert from 'node:assert/strict';
import {
  expectedPauses,
  groupSessionsByWeek,
  scoreLevel,
  summarizeSessions,
  todayUtcDate,
} from './model.mjs';
import { loadState, saveState, STORAGE_KEY } from './storage.mjs';

test('expects the initial pause and one additional opportunity every 15 focus minutes', () => {
  assert.equal(expectedPauses(0), 1);
  assert.equal(expectedPauses(899), 1);
  assert.equal(expectedPauses(900), 2);
  assert.equal(expectedPauses(7200), 9);
});

test('normalizes today using the local calendar date before UTC week calculations', () => {
  const localToday = new Date();
  const today = todayUtcDate();
  assert.equal(today.getUTCHours(), 0);
  assert.equal(today.getUTCFullYear(), localToday.getFullYear());
  assert.equal(today.getUTCMonth(), localToday.getMonth());
  assert.equal(today.getUTCDate(), localToday.getDate());
});

test('scores completed pauses against time-derived opportunities, not user goals', () => {
  const summary = summarizeSessions([
    { durationSec: 900, pausesDone: 1, pausesSkipped: 1, pausesPostponed: 1, pausesUnconfirmed: 2 },
    { durationSec: 1800, pausesDone: 2, pausesSkipped: 0, pausesPostponed: 0 },
  ]);

  assert.deepEqual(summary, {
    sessionCount: 2,
    durationSec: 2700,
    expected: 5,
    completed: 3,
    skipped: 1,
    postponed: 1,
    unconfirmed: 2,
    score: 60,
  });
});

test('returns no score without sessions and maps score bands to calendar intensity', () => {
  assert.equal(summarizeSessions([]).score, null);
  assert.equal(scoreLevel(null), 0);
  assert.equal(scoreLevel(0), 0);
  assert.equal(scoreLevel(25), 1);
  assert.equal(scoreLevel(26), 2);
  assert.equal(scoreLevel(76), 4);
});

test('groups recorded sessions by their stored week', () => {
  const sessions = [
    { week: '2026-11-23', durationSec: 30 },
    { week: '2026-11-23', durationSec: 60 },
    { week: '2026-11-30', durationSec: 90 },
  ];

  assert.equal(groupSessionsByWeek(sessions).get('2026-11-23').length, 2);
  assert.equal(groupSessionsByWeek(sessions).get('2026-11-30').length, 1);
});

test('preserves timer history while dropping legacy activity and weekly goals', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const values = new Map([[
    STORAGE_KEY,
    JSON.stringify({
      birthDate: '1990-01-01',
      lifeExpectancy: 80,
      activity: 'Caminar',
      weeklyGoal: 3,
      trackingStart: '2026-11-23',
      sessions: { '2026-11-23': 1 },
      sessionDetails: [{
        date: '2026-11-24T10:00:00.000Z',
        week: '2026-11-23',
        activity: 'Caminar',
        durationSec: 900,
        pausesDone: 1,
        pausesSkipped: 0,
      }],
    }),
  ]]);
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
  });

  try {
    const { state, error } = loadState();
    assert.equal(error, null);
    assert.equal(state.sessionDetails.length, 1);
    assert.equal(Object.hasOwn(state.sessionDetails[0], 'activity'), false);
    assert.equal(saveState(state), null);
    const saved = JSON.parse(values.get(STORAGE_KEY));
    assert.equal(Object.hasOwn(saved, 'activity'), false);
    assert.equal(Object.hasOwn(saved, 'weeklyGoal'), false);
    assert.equal(Object.hasOwn(saved.sessionDetails[0], 'activity'), false);
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  }
});
