import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError } from '../src/core/api.ts';
import { createSignIn, OutdatedNoticeError, SignInAgainError } from '../src/core/sign-in/flow.ts';

// A pretend API, where the first password is temporary.
function fakeApi(logoutFails = false, consentRequired = true) {
  return {
    login: async (_email: string, password: string) => ({
      access_token: 't',
      token_type: 'bearer' as const,
      expires_at: '',
      role: 'employee',
      consent_required: consentRequired,
      policy_version: '0.1-draft',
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
  const flow = createSignIn(fakeApi(), 'device', '0.1-draft', 'laptop');
  assert.equal(await flow.signIn('a@b.com', 'temporary'), 'change-password');
  assert.equal(await flow.changePassword('temporary', 'a new long passphrase'), 'notice');
  assert.equal(await flow.acceptNotice(), 'signed-in');
});

test('sign-out works even when the server cannot be reached', async () => {
  const flow = createSignIn(fakeApi(true), 'device', '0.1-draft', 'laptop');
  await flow.signIn('a@b.com', 'password');
  await assert.rejects(flow.signOut());
  assert.equal(flow.step(), 'sign-in');
});

test('the notice is skipped if consent was already given', async () => {
  const flow = createSignIn(fakeApi(false, false), 'device', '0.1-draft', 'laptop');
  assert.equal(await flow.signIn('a@b.com', 'password'), 'signed-in');
});

test('a new notice version must be accepted again', async () => {
  const flow = createSignIn(fakeApi(false, false), 'device', '1.0', 'laptop');
  assert.equal(await flow.signIn('a@b.com', 'password'), 'notice');
});

test('an old app cannot agree to a newer notice', async () => {
  const flow = createSignIn(fakeApi(), 'device', '0.0', 'laptop');
  assert.equal(await flow.signIn('a@b.com', 'password'), 'notice');
  await assert.rejects(flow.acceptNotice(), OutdatedNoticeError);
  assert.equal(flow.step(), 'notice');
});

test('a failed sign-in after a password change goes back to sign-in', async () => {
  const api = fakeApi();
  const flow = createSignIn(api, 'device', '0.1-draft', 'laptop');
  await flow.signIn('a@b.com', 'temporary');
  api.login = async () => {
    throw new Error('offline');
  };
  await assert.rejects(flow.changePassword('temporary', 'A new long passphrase'), SignInAgainError);
  assert.equal(flow.step(), 'sign-in');
});

test('an expired login goes back to sign-in', async () => {
  const api = fakeApi();
  const expired = async () => {
    throw new ApiError(401, 'token_expired');
  };
  api.changePassword = expired;
  api.consent = expired;
  const flow = createSignIn(api, 'device', '0.1-draft', 'laptop');
  for (const password of ['temporary', 'password']) {
    await flow.signIn('a@b.com', password);
    const action = password === 'temporary' ? flow.changePassword(password, 'x') : flow.acceptNotice();
    await assert.rejects(action, ApiError);
    assert.equal(flow.step(), 'sign-in');
  }
});
