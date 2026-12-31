import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { ApiError } from '../src/core/api.ts';
import { keepOnline } from '../src/core/sign-in/online.ts';

function setup(fail?: Error) {
  const state = { beats: 0, expired: 0 };
  const online = keepOnline(
    {
      heartbeat: async () => {
        state.beats++;
        if (fail) throw fail;
      },
      expire: () => 'sign-in',
    },
    'laptop',
    '0.1.0',
    () => state.expired++,
  );
  return { state, online };
}

test('no heartbeat before consent', () => {
  const { state, online } = setup();
  online.update('notice');
  assert.equal(state.beats, 0);
});

test('heartbeat runs while signed in and stops after sign-out', () => {
  mock.timers.enable({ apis: ['setInterval'] });
  const { state, online } = setup();
  online.update('signed-in');
  mock.timers.tick(60_000);
  online.update('sign-in');
  mock.timers.tick(60_000);
  assert.equal(state.beats, 2);
  mock.timers.reset();
});

test('an expired token stops the heartbeat', async () => {
  mock.timers.enable({ apis: ['setInterval'] });
  const { state, online } = setup(new ApiError(401, 'token_expired'));
  online.update('signed-in');
  await new Promise((done) => setImmediate(done));
  mock.timers.tick(60_000);
  assert.deepEqual(state, { beats: 1, expired: 1 });
  mock.timers.reset();
});

test('a late reply from an old login is ignored', async () => {
  let expired = 0;
  const replies: ((error: Error) => void)[] = [];
  const online = keepOnline(
    {
      heartbeat: () => new Promise((_done, fail) => replies.push(fail)),
      expire: () => {
        expired++;
        return 'sign-in';
      },
    },
    'laptop',
    '0.1.0',
    () => {},
  );
  online.update('signed-in');
  online.update('sign-in');
  online.update('signed-in');
  replies[0]?.(new ApiError(401, 'invalid_token'));
  await new Promise((done) => setImmediate(done));
  assert.equal(expired, 0);
  online.update('sign-in');
});
