// Tells the server the app is still running: once now, then every 60 seconds.

export function startHeartbeat(
  send: () => Promise<unknown>,
  onError: (error: unknown) => void,
  everyMs = 60_000,
): () => void {
  const beat = () => void send().catch(onError);
  beat();
  const timer = setInterval(beat, everyMs);
  return () => clearInterval(timer);
}