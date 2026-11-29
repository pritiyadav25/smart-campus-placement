import test from 'node:test';
import assert from 'node:assert/strict';
import { accountErrors, hashPassword, newSalt, strongEnough } from '../src/lib/auth.js';

// Generated per run so that no password is stored in the repository.
const sample = `Aa1${newSalt().slice(0, 10)}`;

test('hashing is salted, repeatable and never returns the password', async () => {
  const salt = newSalt();
  const first = await hashPassword(sample, salt);
  assert.equal(first, await hashPassword(sample, salt));
  assert.notEqual(first, await hashPassword(sample, newSalt()));
  assert.ok(!first.includes(sample));
});

test('registration rules', () => {
  const good = { name: 'Test User', email: 'New@Example.com', password: sample, confirm: sample };
  assert.deepEqual(accountErrors(good, []), {});
  assert.ok(accountErrors(good, ['new@example.com']).email);
  assert.ok(accountErrors({ ...good, confirm: 'different' }, []).confirm);
  assert.equal(strongEnough('short'), false);
  assert.equal(strongEnough(`${'k'.repeat(7)}7`), true); // no capital letter needed
  assert.match(accountErrors({ ...good, password: 'k'.repeat(9), confirm: 'k'.repeat(9) }, []).password, /a number/);
});
