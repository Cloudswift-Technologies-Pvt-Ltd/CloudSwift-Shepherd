import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mock, test } from 'node:test';
import { getDeviceId } from '../src/core/device-id.ts';
import { startHeartbeat } from '../src/core/heartbeat.ts';

test('the device ID is created once and reused', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'shepherd-')), 'device-id');
  assert.equal(getDeviceId(file), getDeviceId(file));
});

test('heartbeat is sent at once, every 60 seconds, and stops', () => {
  mock.timers.enable({ apis: ['setInterval'] });
  let count = 0;
  const stop = startHeartbeat(async () => count++, () => {});
  assert.equal(count, 1);
  mock.timers.tick(60_000);
  assert.equal(count, 2);
  stop();
  mock.timers.tick(60_000);
  assert.equal(count, 2);
  mock.timers.reset();
});