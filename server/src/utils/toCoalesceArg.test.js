import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { toCoalesceArg, toCoalesceJsonArg } from './toCoalesceArg.js';

describe('toCoalesceArg', () => {
  it('maps undefined to null so COALESCE keeps the old column', () => {
    assert.equal(toCoalesceArg(undefined), null);
  });

  it('keeps empty string so COALESCE can clear a text column', () => {
    assert.equal(toCoalesceArg(''), '');
  });

  it('keeps non-empty strings and other falsy values that are intentional', () => {
    assert.equal(toCoalesceArg('hello'), 'hello');
    assert.equal(toCoalesceArg(0), 0);
    assert.equal(toCoalesceArg(false), false);
  });

  it('passes null through (COALESCE still means "leave unchanged")', () => {
    assert.equal(toCoalesceArg(null), null);
  });

  it('does not match the old value || null bug for empty strings', () => {
    const legacy = (value) => value || null;
    assert.equal(legacy(''), null);
    assert.equal(toCoalesceArg(''), '');
  });
});

describe('toCoalesceJsonArg', () => {
  it('maps undefined to null so COALESCE keeps the old JSON column', () => {
    assert.equal(toCoalesceJsonArg(undefined), null);
  });

  it('stringifies an empty array so the gallery can be cleared', () => {
    assert.equal(toCoalesceJsonArg([]), '[]');
  });

  it('stringifies a filled array', () => {
    assert.equal(toCoalesceJsonArg(['a', 'b']), JSON.stringify(['a', 'b']));
  });

  it('maps null to null so a GET→edit→save round-trip does not wipe JSON null', () => {
    assert.equal(toCoalesceJsonArg(null), null);
  });
});

describe('COALESCE contract with built args (projects-style)', () => {
  // Mirrors how pg evaluates COALESCE($n, col): first non-null wins.
  const apply = (arg, current) => (arg !== null && arg !== undefined ? arg : current);

  it('clearing stat1_ru writes empty and does not resurrect the old text', () => {
    const current = 'За 2025 год… более 1 000 человек.';
    const arg = toCoalesceArg('');
    assert.equal(apply(arg, current), '');
  });

  it('omitting a field leaves the current value', () => {
    const current = 'keep me';
    const arg = toCoalesceArg(undefined);
    assert.equal(apply(arg, current), 'keep me');
  });

  it('legacy value || null would have kept the old stat forever', () => {
    const current = 'За 2025 год…';
    const legacyArg = '' || null;
    assert.equal(apply(legacyArg, current), current);
  });
});
