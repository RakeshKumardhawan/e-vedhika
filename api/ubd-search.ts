import { fetchAndParseUbdLive } from "./_lib/ubdLiveParser.js";

/**
 * Vercel Serverless Function pinned to Mumbai (`bom1`, India) via vercel.json.
 * Provides low-latency Indian-egress live NIC UBDMIS lookups for all 13,000+ GPs.
 */
export default async function handler(req: any, res: any) {
  const origin = String(req.headers?.origin || "");
  const allowedOrigins = new Set([
    "https://www.e-vedhika.in",
    "https://e-vedhika.in",
    "https://e-vedhika-258f2.web.app",
    "https://e-vedhika-258f2.firebaseapp.com",
  ]);
  if (allowedOrigins.has(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const unitId = String(req.query?.unitId || req.query?.officeCode || body.unitId || "").trim();
    const section = String(req.query?.type || req.query?.section || body.section || "Birth");
    const state = String(req.query?.state || body.state || "TS");

    if (!unitId || !/^\d+$/.test(unitId)) {
      return res.status(400).json({
        success: false,
        error: "దయచేసి సరైన Unit ID (అంకెలు మాత్రమే) నమోదు చేయండి.",
      });
    }

    const liveResult = await fetchAndParseUbdLive({
      unitId,
      section,
      state,
      timeoutMs: 12000,
    });

    if (liveResult.ok) {
      return res.status(200).json({
        success: true,
        section: liveResult.sectionName,
        unitId: liveResult.unitId,
        gpName: liveResult.gpName,
        totalRecords: liveResult.records.length,
        records: liveResult.records,
        officialUrl: liveResult.officialUrl,
        source: "vercel_bom1_nic_live",
      });
    }

    return res.status(502).json({
      success: false,
      unitId: liveResult.unitId,
      reasonCode: liveResult.reasonCode || "NIC_UNREACHABLE",
      officialUrl: liveResult.officialUrl,
      error: liveResult.errorDetail || "NIC సర్వర్ నుండి డేటా రాలేదు.",
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: "Mumbai relay server error: " + (err?.message || "Unknown error"),
    });
  }
}
