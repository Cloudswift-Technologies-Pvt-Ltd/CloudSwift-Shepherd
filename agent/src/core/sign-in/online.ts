// Runs the heartbeat only while signed in with consent.
import { ApiError } from '../api.ts';
import { startHeartbeat } from '../heartbeat.ts';
import type { Step } from './next-step.ts';

interface Flow {
  heartbeat: (hostname: string, appVersion: string) => Promise<unknown>;
  expire: () => Step;
}

export function keepOnline(flow: Flow, hostname: string, appVersion: string, onExpired: (step: Step) => void) {
  let stop: (() => void) | undefined;

  function update(step: Step): void {
    if (step !== 'signed-in') {
      stop?.();
      stop = undefined;
    } else if (!stop) {
      stop = startHeartbeat(
        () => flow.heartbeat(hostname, appVersion),
        (error) => {
          // Other errors, such as no internet, are retried at the next beat.
          if (error instanceof ApiError && error.status === 401) {
            const next = flow.expire();
            update(next);
            onExpired(next);
          }
        },
      );
    }
  }

  return { update };
}