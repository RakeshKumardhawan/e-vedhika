import { checkPortalsBatchServer } from "../_lib/portalHealthChecker.js";

/**
 * Vercel Serverless Function pinned to Mumbai (`bom1`, India) via vercel.json.
 * Powers real-time portal reachability checks for https://www.e-vedhika.in (static GitHub Pages).
 */
export default async function handler(req: any, res: any) {
  const origin = String(req.headers?.origin || "");
  const allowedOrigins = new Set([
    "https://www.e-vedhika.in",
    "https://e-vedhika.in",
    "https://e-vedhika-258f2.web.app",
    "https://e-vedhika-258f2.firebaseapp.com",
    "https://e-vedhika.vercel.app",
  ]);
  if (
    allowedOrigins.has(origin) ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
  ) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const portals = Array.isArray(body?.portals) ? body.portals : [];

    const results = await checkPortalsBatchServer(portals, 8000);
    return res.status(200).json({
      success: true,
      results,
      checkedAt: new Date().toISOString(),
      source: "vercel_bom1",
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: "Portal batch health check failed: " + (err?.message || "Unknown error"),
    });
  }
}
