import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasConsent } from '../src/core/sign-in/consent.ts';
import type { Session } from '../src/core/sign-in/next-step.ts';

const accepted: Session = { signedIn: true, mustChangePassword: false, acceptedNoticeVersion: '1' };

test('consent is given once the current notice is accepted', () => {
  assert.equal(hasConsent(accepted, '1'), true);
});

test('no consent before accepting the notice', () => {
  assert.equal(hasConsent({ ...accepted, acceptedNoticeVersion: null }, '1'), false);
});

test('no consent for an old notice version', () => {
  assert.equal(hasConsent(accepted, '2'), false);
});

test('no consent after signing out', () => {
  assert.equal(hasConsent({ ...accepted, signedIn: false }, '1'), false);
});