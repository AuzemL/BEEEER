import assert from 'node:assert/strict';
import test from 'node:test';
import { formatCountdown, formatTasting, nextFirstFriday } from '../src/js/tasting.js';

test('après le 16 décembre 2026, la prochaine dégustation est le 1er janvier 2027', () => {
  const { start, end } = nextFirstFriday(new Date('2026-12-16T12:00:00Z'));
  assert.equal(formatTasting(start), 'Vendredi 1 janvier 2027, de 18 h à 21 h');
  assert.equal(end.getTime() - start.getTime(), 3 * 60 * 60 * 1000);
});

test('avant le premier vendredi, la date reste dans le mois', () => {
  const { start } = nextFirstFriday(new Date('2026-12-01T10:00:00Z'));
  assert.match(formatTasting(start), /^Vendredi 4 décembre 2026/);
});

test('pendant la dégustation, le décompte le dit', () => {
  const { start, end } = nextFirstFriday(new Date('2027-01-01T17:30:00Z'));
  assert.match(formatCountdown(new Date(start.getTime() + 60_000), start, end), /en ce moment/);
});
