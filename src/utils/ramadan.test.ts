import test from 'node:test';
import assert from 'node:assert/strict';
import { getHijriParts, getRamadanCountdown } from './ramadan';

test('targets Ramadan 1448 AH from December 2026 with positive countdown', () => {
  const now = new Date('2026-12-22T12:00:00Z');
  const state = getRamadanCountdown(now);

  assert.equal(state.isRamadan, false);
  assert.equal(state.targetHijriYear, 1448);
  assert.equal(state.ramadanDay, null);
  assert.ok(state.days >= 47 && state.days <= 49, `Expected ~48 days, got ${state.days}`);
  assert.ok(state.hours >= 0 && state.hours < 24);
  assert.ok(state.minutes >= 0 && state.minutes < 60);
  assert.ok(state.seconds >= 0 && state.seconds < 60);
  assert.equal(state.targetDate.getFullYear(), 2027);
  assert.equal(state.targetDate.getMonth(), 1); // February (0-indexed)
  assert.equal(state.targetDate.getDate(), 8);
});

test('detects active Ramadan and counts down to Eid al-Fitr', () => {
  const duringRamadan = new Date('2027-02-10T12:00:00Z');
  const hijri = getHijriParts(duringRamadan);
  assert.equal(hijri.month, 9);

  const state = getRamadanCountdown(duringRamadan);
  assert.equal(state.isRamadan, true);
  assert.equal(state.targetHijriYear, 1448);
  assert.equal(state.ramadanDay, 3);
  assert.ok(state.days >= 25 && state.days <= 28, `Expected ~26-27 days to Eid, got ${state.days}`);
  assert.ok(state.totalMs > 0);
});

test('rolls over to Ramadan 1449 AH after Shawwal starts', () => {
  const afterRamadan = new Date('2027-03-15T12:00:00Z');
  const state = getRamadanCountdown(afterRamadan);

  assert.equal(state.isRamadan, false);
  assert.equal(state.targetHijriYear, 1449);
  assert.ok(state.days > 300, `Expected >300 days until Ramadan 1449, got ${state.days}`);
  assert.ok(state.totalMs > 0);
});
