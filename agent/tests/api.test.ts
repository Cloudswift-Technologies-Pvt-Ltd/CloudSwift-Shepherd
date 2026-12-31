import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, createApi } from '../src/core/api.ts';

// A pretend server, so no real API is needed.
function fake(status: number, reply?: object) {
  const calls: { url: string; init: RequestInit }[] = [];
  const send = (async (url: URL, init: RequestInit) => {
    calls.push({ url: String(url), init });
    return new Response(reply ? JSON.stringify(reply) : null, { status });
  }) as unknown as typeof fetch;
  return { calls, api: createApi('https://api.example.com', send) };
}

test('login sends the email and password', async () => {
  const { api, calls } = fake(200, { must_change_password: true });
  const result = await api.login('asha@example.com', 'secret', 'device');
  assert.equal(result.must_change_password, true);
  assert.equal(calls[0]?.url, 'https://api.example.com/v1/auth/login');
  assert.deepEqual(JSON.parse(String(calls[0]?.init.body)), { email: 'asha@example.com', password: 'secret', device_id: 'device' });
});

test('logout sends the token and accepts an empty reply', async () => {
  const { api, calls } = fake(204);
  await api.logout('abc');
  assert.deepEqual(calls[0]?.init.headers, { Authorization: 'Bearer abc' });
});

test('a rejected request raises an error with the status', async () => {
  const { api } = fake(401, { detail: 'no' });
  await assert.rejects(api.login('a@b.com', 'x', 'device'), (e) => e instanceof ApiError && e.status === 401);
});

test('plain http is refused', () => {
  assert.throws(() => createApi('http://api.example.com'));
});
test('the error code is passed on', async () => {
  const { api } = fake(423, { error: { code: 'account_locked' } });
  await assert.rejects(api.login('a@b.com', 'x', 'device'), (e) => e instanceof ApiError && e.code === 'account_locked');
});

test('consent sends the laptop name', async () => {
  const { api, calls } = fake(200, { consented_at: '' });
  await api.consent('abc', 'device', 'laptop', '0.1-draft');
  assert.deepEqual(JSON.parse(String(calls[0]?.init.body)), {
    device_id: 'device',
    hostname: 'laptop',
    accepted: true,
    policy_version: '0.1-draft',
  });
});
