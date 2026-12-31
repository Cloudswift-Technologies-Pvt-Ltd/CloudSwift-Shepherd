// A random ID for this laptop, created once and then reused.
import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

export function getDeviceId(file: string): string {
  try {
    const saved = readFileSync(file, 'utf8').trim();
    if (/^[0-9a-f-]{36}$/.test(saved)) return saved;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  const id = randomUUID();
  writeFileSync(file, id);
  return id;
}