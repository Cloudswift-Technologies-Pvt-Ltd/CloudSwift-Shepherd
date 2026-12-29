import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError } from '../src/core/api.ts';
import { errorMessage } from '../src/core/sign-in/messages.ts';

test('each error gets a clear message', () => {
  assert.match(errorMessage(new ApiError(401, 'invalid_credentials')), /Wrong email/);
  assert.match(errorMessage(new ApiError(423, 'account_locked')), /locked/);
  assert.match(errorMessage(new TypeError('fetch failed')), /reach the server/);
});