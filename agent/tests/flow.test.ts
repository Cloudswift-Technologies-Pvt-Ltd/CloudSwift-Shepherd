import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSignIn } from '../src/core/sign-in/flow.ts';

// A pretend API, where the first password is temporary.
function fakeApi(logoutFails = false) {
  return {
    login: async (_email: string, password: string) => ({
      access_token: 't',
      token_type: 'bearer' as const,
      expires_at: '',
      role: 'employee',
      must_change_password: password === 'temporary',
    }),
    changePassword: async () => ({ ok: true }),
    logout: async () => {
      if (logoutFails) throw new Error('offline');
    },
    heartbeat: async () => ({ last_seen_at: '' }),
    consent: async () => ({ consented_at: '' }),
  };
}

test('first login goes through password change and notice', async () => {
  const flow = createSignIn(fakeApi(), '1.0', 'device');
  assert.equal(await flow.signIn('a@b.com', 'temporary'), 'change-password');
  assert.equal(await flow.changePassword('temporary', 'a new long passphrase'), 'notice');
  assert.equal(await flow.acceptNotice(), 'signed-in');
});

test('sign-out works even when the server cannot be reached', async () => {
  const flow = createSignIn(fakeApi(true), '1.0', 'device');
  await flow.signIn('a@b.com', 'password');
  await assert.rejects(flow.signOut());
  assert.equal(flow.step(), 'sign-in');
});