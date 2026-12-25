import { NotBuilt } from "@/components/not-built";
import { get } from "@/lib/api";

// Read from the API on every visit, never at build time.
export const dynamic = "force-dynamic";

async function apiStatus(): Promise<string> {
  try {
    return (await get<{ status: string }>("/healthz")).status;
  } catch {
    return "not reachable";
  }
}

export default async function LiveTeam() {
  return (
    <>
      <NotBuilt title="Live team">Will show who is working, idle, on a break, locked, offline or late.</NotBuilt>
      <p>API: {await apiStatus()}</p>
    </>
  );
}
