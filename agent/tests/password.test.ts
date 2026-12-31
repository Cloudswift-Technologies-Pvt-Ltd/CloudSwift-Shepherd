import assert from 'node:assert/strict';
import { test } from 'node:test';
import { passwordProblems } from '../src/core/sign-in/password.ts';

const check = (next: string) => passwordProblems(next, 'Temporary-pass-123', 'asha@example.com');

test('a long passphrase is accepted', () => {
  assert.deepEqual(check('River lamp orange chair'), []);
});

test('a short password is rejected', () => {
  assert.equal(check('Short pass').length, 1);
});

test('a very long password is rejected', () => {
  assert.equal(check('X'.repeat(129)).length, 1);
});

test('the temporary password cannot be reused', () => {
  assert.equal(check('Temporary-pass-123').length, 1);
});

test('the email name is not allowed, in any case', () => {
  assert.equal(check('ASHA likes green tea').length, 1);
});
test('a capital letter is required', () => {
  assert.equal(check('river lamp orange chair').length, 1);
});

test('a short email name does not block ordinary words', () => {
  assert.deepEqual(passwordProblems('Three green lamps here', 'Temporary-pass-123', 'hr@example.com'), []);
});
