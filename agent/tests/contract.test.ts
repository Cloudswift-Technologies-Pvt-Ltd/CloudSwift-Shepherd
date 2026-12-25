import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { ActivityBatch } from "../src/core/contract.ts";

test("a batch looks exactly like the shared sample", () => {
  const batch: ActivityBatch = {
    spans: [
      {
        id: "5f0c6a52-6d0e-4c0b-9a53-1f6f2f1b7c11",
        started_at: "2027-01-18T04:00:00Z",
        ended_at: "2027-01-18T04:06:30Z",
        state: "active",
        app: "excel.exe",
      },
    ],
    events: [
      {
        id: "b1c5a4de-2f43-4c55-8a55-0d2f5f0c9e42",
        at: "2027-01-18T07:30:00Z",
        type: "break_start",
        reason: "lunch",
      },
    ],
  };

  // The API's tests read the same file, so both sides stay in step.
  const sample = readFileSync(new URL("../../docs/samples/activity.json", import.meta.url), "utf8");
  assert.deepEqual(batch, JSON.parse(sample));
});
