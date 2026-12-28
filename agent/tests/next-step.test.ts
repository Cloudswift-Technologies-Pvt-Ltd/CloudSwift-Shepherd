import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nextStep, type Session } from '../src/core/sign-in/next-step.ts';

const ready: Session = { signedIn: true, mustChangePassword: false, acceptedNoticeVersion: '1' };

test('a signed-out employee sees sign-in', () => {
  assert.equal(nextStep({ ...ready, signedIn: false }, '1'), 'sign-in');
});

test('a temporary password must be changed first', () => {
  assert.equal(nextStep({ ...ready, mustChangePassword: true }, '1'), 'change-password');
});

test('the notice is shown until it is accepted', () => {
  assert.equal(nextStep({ ...ready, acceptedNoticeVersion: null }, '1'), 'notice');
});

test('a new notice version must be accepted again', () => {
  assert.equal(nextStep(ready, '2'), 'notice');
});

test('after accepting, the employee is signed in', () => {
  assert.equal(nextStep(ready, '1'), 'signed-in');
});