// What the app sends to the API. Must match docs/activity-contract.md.

export type ActivityState = "active" | "idle" | "locked";
export type BreakReason = "lunch" | "personal" | "internet" | "system" | "meeting" | "other";

type Span<State extends ActivityState> = {
  id: string;
  started_at: string; // UTC
  ended_at: string; // UTC
  state: State;
};

/** `app` is a program file name, only when active. Never a path or a window title. */
export type ActivitySpan = (Span<"active"> & { app?: string }) | Span<"idle" | "locked">;

export type ShiftEvent = { id: string; at: string } & (
  | { type: "shift_start" | "shift_end" | "break_end" }
  | { type: "break_start"; reason: BreakReason }
);

export type ActivityBatch = { spans: ActivitySpan[]; events: ShiftEvent[] };
