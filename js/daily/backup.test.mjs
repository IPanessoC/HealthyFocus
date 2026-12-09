import test from 'node:test';
import assert from 'node:assert/strict';
import { parseProgress, serializeProgress } from './backup.mjs';

test('exports and restores settings and session history without legacy habit fields', () => {
  const state = {
    birthDate: '1990-01-01',
    lifeExpectancy: 80,
    trackingStart: '2026-11-23',
    activity: 'Caminar',
    weeklyGoal: 3,
    sessionDetails: [{
      date: '2026-11-24T10:00:00.000Z',
      week: '2026-11-23',
      durationSec: 900,
      durationMs: 900000,
      pausesDone: 1,
      pausesSkipped: 0,
      pausesPostponed: 0,
      pausesUnconfirmed: 1,
      activity: 'Caminar',
    }],
  };

  const restored = parseProgress(serializeProgress(state));
  assert.equal(restored.birthDate, state.birthDate);
  assert.equal(restored.lifeExpectancy, state.lifeExpectancy);
  assert.deepEqual(restored.sessionDetails, [{
    date: '2026-11-24T10:00:00.000Z',
    week: '2026-11-23',
    durationSec: 900,
    durationMs: 900000,
    pausesDone: 1,
    pausesSkipped: 0,
    pausesPostponed: 0,
    pausesUnconfirmed: 1,
  }]);
  assert.equal(Object.hasOwn(restored, 'activity'), false);
  assert.equal(Object.hasOwn(restored, 'weeklyGoal'), false);
  delete state.sessionDetails[0].pausesUnconfirmed;
  assert.equal(parseProgress(serializeProgress(state)).sessionDetails[0].pausesUnconfirmed, 0);
});

test('rejects invalid files and malformed session records', () => {
  assert.throws(() => parseProgress('not json'), /JSON válido/);
  assert.throws(() => parseProgress('{"format":"other","version":1,"data":{}}'), /no es una copia/);

  const malformed = {
    format: 'healthy-focus-progress',
    version: 1,
    data: {
      birthDate: '',
      lifeExpectancy: 80,
      trackingStart: '',
      sessionDetails: [{ date: 'invalid', durationSec: 30 }],
    },
  };
  assert.throws(() => parseProgress(JSON.stringify(malformed)), /sesión guardada tiene datos inválidos/);
});
