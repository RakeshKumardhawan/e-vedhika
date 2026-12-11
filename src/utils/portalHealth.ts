export interface PortalHealthCheckInput {
  id: string;
  name: string;
  url: string;
}

export interface PortalHealthCheckResult {
  id: string;
  name: string;
  url: string;
  status: "online" | "slow" | "offline" | "blocked";
  httpCode?: number;
  latencyMs?: number;
  shortReason?: string;
  error?: string;
  lastChecked?: string;
}

const VERCEL_INDIA_RELAY = "https://e-vedhika.vercel.app";
const CLOUDFLARE_WORKER_RELAY = "https://e-vedhika.rakeshkumardhawan123.workers.dev";

function getPortalCheckEndpoints(): string[] {
  if (typeof window === "undefined") {
    return ["/api/portals/check-batch"];
  }
  const host = window.location.hostname.toLowerCase();
  const isLocalBackend = host === "localhost" || host === "127.0.0.1";
  const isVercelHost = host.includes("vercel.app");

  const endpoints: string[] = [];
  if (isLocalBackend || isVercelHost) {
    endpoints.push("/api/portals/check-batch");
  }
  if (!isVercelHost) {
    endpoints.push(`${VERCEL_INDIA_RELAY}/api/portals/check-batch`);
  }
  endpoints.push(`${CLOUDFLARE_WORKER_RELAY}/api/portals/check-batch`);
  return endpoints;
}

/**
 * Queries live portal availability across local backend (dev), Mumbai India Vercel relay (live site),
 * and Cloudflare Worker edge fallback so static hosting (www.e-vedhika.in) never gets stuck on 404.
 */
export async function checkPortalsBatch(
  portals: PortalHealthCheckInput[],
  timeoutMs = 14000
): Promise<{ ok: boolean; results: PortalHealthCheckResult[]; source?: string }> {
  if (!Array.isArray(portals) || portals.length === 0) {
    return { ok: true, results: [] };
  }

  const payload = JSON.stringify({
    portals: portals.map((p) => ({ id: p.id, name: p.name, url: p.url })),
  });

  const endpoints = getPortalCheckEndpoints();
  let lastError: unknown = null;

  for (const endpoint of endpoints) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) continue;

      const data = await res.json().catch(() => null);
      if (data?.success && Array.isArray(data.results)) {
        return {
          ok: true,
          results: data.results as PortalHealthCheckResult[],
          source: data.source || endpoint,
        };
      }
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
    }
  }

  if (lastError) {
    console.warn("All portal health check endpoints failed:", lastError);
  }
  return { ok: false, results: [] };
}
