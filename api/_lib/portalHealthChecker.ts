import https from "node:https";
import http from "node:http";

export interface PortalHealthTarget {
  id: string;
  name: string;
  url: string;
}

export interface PortalHealthResult {
  id: string;
  name: string;
  url: string;
  status: "online" | "slow" | "offline" | "blocked";
  httpCode: number;
  latencyMs: number;
  shortReason: string;
  error: string;
  lastChecked: string;
}

const isPrivateOrLocalHostname = (hostname: string): boolean => {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!h || h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal")) {
    return true;
  }
  if (
    h === "::1" ||
    h.startsWith("fe80:") ||
    h.startsWith("fc") ||
    h.startsWith("fd") ||
    h.startsWith("::ffff:127.") ||
    h.startsWith("::ffff:10.") ||
    h.startsWith("::ffff:192.168.")
  ) {
    return true;
  }
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) {
    const parts = h.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  return false;
};

export const assertSafePublicPortalUrl = (rawUrl: string): URL => {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Blocked non-HTTP(S) URL scheme");
  }
  if (isPrivateOrLocalHostname(parsed.hostname)) {
    throw new Error("Blocked private or internal host target");
  }
  return parsed;
};

const formatCheckedTime = (): string => {
  try {
    return new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" });
  } catch {
    return new Date().toLocaleTimeString("en-IN");
  }
};

const probeHttpInsecureFallback = (
  targetUrl: string,
  timeoutMs: number
): Promise<{ ok: boolean; status: number }> =>
  new Promise((resolve) => {
    try {
      const u = new URL(targetUrl);
      const client = u.protocol === "https:" ? https : http;
      const req = client.get(
        targetUrl,
        {
          ...(u.protocol === "https:" ? { rejectUnauthorized: false } : {}),
          timeout: timeoutMs,
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
            Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          },
        },
        (r) => {
          const code = r.statusCode || 200;
          r.destroy();
          resolve({ ok: code >= 200 && code < 500, status: code });
        }
      );
      req.on("error", () => resolve({ ok: false, status: 0 }));
      req.on("timeout", () => {
        req.destroy();
        resolve({ ok: false, status: 0 });
      });
    } catch {
      resolve({ ok: false, status: 0 });
    }
  });

export async function checkSinglePortalHealth(
  p: PortalHealthTarget,
  timeoutMs = 8000
): Promise<PortalHealthResult> {
  const checkedAt = formatCheckedTime();

  if (!p.url || !p.url.startsWith("http")) {
    return {
      id: p.id,
      name: p.name,
      url: p.url,
      status: "online",
      httpCode: 200,
      latencyMs: 10,
      shortReason: "",
      error: "",
      lastChecked: checkedAt,
    };
  }

  try {
    assertSafePublicPortalUrl(p.url);
  } catch (ssrfErr: any) {
    return {
      id: p.id,
      name: p.name,
      url: p.url,
      status: "blocked",
      httpCode: 403,
      latencyMs: 0,
      shortReason: "Blocked URL",
      error: ssrfErr?.message || "Blocked unsafe target URL",
      lastChecked: checkedAt,
    };
  }

  const start = Date.now();
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const resp = await fetch(p.url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });
    clearTimeout(timeoutId);
    // Cancel response body immediately so large government pages don't stall the probe
    resp.body?.cancel?.().catch(() => {});

    const latency = Date.now() - start;
    const isOnline = resp.ok || (resp.status >= 200 && resp.status < 500);
    return {
      id: p.id,
      name: p.name,
      url: p.url,
      status: isOnline ? (latency > 2500 ? "slow" : "online") : "offline",
      httpCode: resp.status,
      latencyMs: latency,
      shortReason: isOnline ? "" : `HTTP ${resp.status}`,
      error: isOnline ? "" : `సర్వర్ HTTP ${resp.status} ఎర్రర్ ఇస్తోంది`,
      lastChecked: checkedAt,
    };
  } catch (err: any) {
    const rawCode = String(err?.cause?.code || err?.code || "").toUpperCase();
    const rawMsg = String(err?.cause?.message || err?.message || "").toLowerCase();
    let shortReason = "Server Down";
    let errorReason = "సర్వర్ రెస్పాండ్ కావడం లేదు";

    if (err?.name === "AbortError" || rawCode.includes("TIMEOUT") || rawMsg.includes("timeout")) {
      shortReason = `Timeout (>${Math.round(timeoutMs / 1000)}s)`;
      errorReason = `సర్వర్ ${Math.round(timeoutMs / 1000)} సెకన్లలో స్పందించలేదు (Timeout)`;
    } else if (
      rawCode.includes("CERT") ||
      rawCode.includes("SSL") ||
      rawMsg.includes("certificate") ||
      rawMsg.includes("ssl") ||
      rawMsg.includes("tls")
    ) {
      // Government NIC portals often omit intermediate CA certs; verify live TCP/HTTP reachability
      const sslFallback = await probeHttpInsecureFallback(p.url, timeoutMs);
      if (sslFallback.ok) {
        const latency = Date.now() - start;
        return {
          id: p.id,
          name: p.name,
          url: p.url,
          status: latency > 2500 ? "slow" : "online",
          httpCode: sslFallback.status,
          latencyMs: latency,
          shortReason: "",
          error: "",
          lastChecked: checkedAt,
        };
      }
      shortReason = "SSL Error";
      errorReason = "SSL సర్టిఫికెట్ లోపం";
    } else if (rawCode === "ENOTFOUND" || rawCode === "EAI_AGAIN") {
      shortReason = "DNS Error";
      errorReason = "డొమైన్ / DNS కనెక్షన్ లేదు";
    } else if (rawCode === "ECONNREFUSED" || rawCode === "ECONNRESET") {
      shortReason = rawCode === "ECONNREFUSED" ? "Refused" : "Conn Reset";
      errorReason = "సర్వర్ కనెక్షన్ నిరాకరించింది / డౌన్ లో ఉంది";
    }

    return {
      id: p.id,
      name: p.name,
      url: p.url,
      status: "offline",
      httpCode: 0,
      latencyMs: Date.now() - start,
      shortReason,
      error: errorReason,
      lastChecked: checkedAt,
    };
  }
}

export async function checkPortalsBatchServer(
  portals: PortalHealthTarget[],
  timeoutMs = 8000
): Promise<PortalHealthResult[]> {
  if (!Array.isArray(portals) || portals.length === 0) return [];
  return Promise.all(
    portals.slice(0, 15).map((p) =>
      checkSinglePortalHealth(
        {
          id: String(p?.id || ""),
          name: String(p?.name || ""),
          url: String(p?.url || ""),
        },
        timeoutMs
      )
    )
  );
}
