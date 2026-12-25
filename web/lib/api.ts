import "server-only";

const API_URL = process.env.SHEPHERD_API_URL ?? "http://localhost:8000";

/** Every call to the API goes through here, from the server only. */
export async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { cache: "no-store", signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`API returned ${response.status} for ${path}`);
  return response.json() as Promise<T>;
}
