import https from "node:https";
import http from "node:http";

export interface UbdLiveRecord {
  sno: string;
  regNo: string;
  regYear: string;
  regDate: string;
  dob?: string;
  dod?: string;
  gender: string;
  childName?: string;
  deceasedName?: string;
  motherName: string;
  fatherName: string;
  relativeName?: string;
}

export interface UbdLiveResult {
  ok: boolean;
  unitId: string;
  sectionName: "Birth" | "Death";
  gpName?: string;
  records: UbdLiveRecord[];
  officialUrl: string;
  reasonCode?: string;
  errorDetail?: string;
}

export function buildUbdTargetUrl(unitId: string, isDeath: boolean, isAp = false): string {
  if (isAp) {
    return "https://epanchayat.ap.gov.in/UBDMIS/";
  }
  return isDeath
    ? `https://ubdmis.telangana.gov.in/ubdmisTGTotalStatusDEA_Details.do?officeCode=${unitId}&status=A&rlb_type=3&pstcode=35&style=bluetheme`
    : `https://ubdmis.telangana.gov.in/ubdmisTGTotalStatusDetails.do?officeCode=${unitId}&status=A&rlb_type=3&pstcode=35&style=bluetheme`;
}

function cleanHtmlCell(raw: string): string {
  return raw
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Fetches an official NIC UBDMIS HTML page with automatic TLS fallback when
 * government servers omit intermediate CA certificates.
 */
export async function fetchLiveUbdHtml(
  urlStr: string,
  timeoutMs = 10000
): Promise<{ status: number; html: string }> {
  const parsed = new URL(urlStr);
  const isHttps = parsed.protocol === "https:";

  const doRequest = (rejectUnauthorized: boolean) =>
    new Promise<{ status: number; html: string }>((resolve, reject) => {
      const options: https.RequestOptions = {
        hostname: parsed.hostname,
        port: parsed.port || (isHttps ? 443 : 80),
        path: parsed.pathname + parsed.search,
        method: "GET",
        timeout: timeoutMs,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
        ...(isHttps ? { rejectUnauthorized } : {}),
      };

      const reqOut = (isHttps ? https : http).request(options, (resp) => {
        let data = "";
        resp.setEncoding("utf8");
        resp.on("data", (chunk) => {
          data += chunk;
        });
        resp.on("end", () => resolve({ status: resp.statusCode || 0, html: data }));
      });
      reqOut.on("timeout", () => reqOut.destroy(new Error("ETIMEDOUT")));
      reqOut.on("error", reject);
      reqOut.end();
    });

  try {
    return await doRequest(true);
  } catch (err: any) {
    const msg = String(err?.code || err?.message || "").toLowerCase();
    if (msg.includes("cert") || msg.includes("ssl") || msg.includes("issuer") || msg.includes("verify")) {
      return await doRequest(false);
    }
    throw err;
  }
}

export function parseUbdHtmlTable(html: string, isDeath: boolean): {
  gpName?: string;
  hasTableOrEmptyNotice: boolean;
  records: UbdLiveRecord[];
} {
  let gpName: string | undefined;
  const gpMatch = html.match(/Gram\s*Panchayat\s*:\s*([^<\r\n]+?)(?=\s+as\s+on|\s*<|$)/i);
  if (gpMatch && gpMatch[1]) {
    gpName = cleanHtmlCell(gpMatch[1]) || undefined;
  }

  const tableMatch = html.match(/<table[^>]*id=["']results["'][^>]*>([\s\S]*?)<\/table>/i);
  const records: UbdLiveRecord[] = [];

  if (tableMatch && tableMatch[1]) {
    const rowMatches = tableMatch[1].match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
    for (const rowHtml of rowMatches) {
      if (/<th\b/i.test(rowHtml) || /class=["']trtext["']/i.test(rowHtml)) {
        continue;
      }
      const cellMatches = rowHtml.match(/<td\b[^>]*>([\s\S]*?)<\/td>/gi) || [];
      if (cellMatches.length < 7) continue;

      const c = cellMatches.map((td) => cleanHtmlCell(td));
      if (!c[0] || !/^\d+$/.test(c[0])) continue;

      if (isDeath) {
        const mother = c[7] || "-";
        const father = c[8] || "-";
        records.push({
          sno: c[0],
          regNo: c[1] || "-",
          regYear: c[2] || "-",
          regDate: c[3] || "-",
          dod: c[4] || "-",
          gender: c[5] || "-",
          deceasedName: c[6] || "-",
          motherName: mother,
          fatherName: father,
          relativeName: father !== "-" ? father : mother,
        });
      } else {
        records.push({
          sno: c[0],
          regNo: c[1] || "-",
          regYear: c[2] || "-",
          regDate: c[3] || "-",
          dob: c[4] || "-",
          gender: c[5] || "-",
          childName: c[6] || "-",
          motherName: c[7] || "-",
          fatherName: c[8] || "-",
        });
      }
    }
  }

  const hasTableOrEmptyNotice =
    /no\s+records?\s+found|no\s+data\s+available/i.test(html) || Boolean(tableMatch);

  return { gpName, hasTableOrEmptyNotice, records };
}

export async function fetchAndParseUbdLive(params: {
  unitId: string;
  section?: string;
  state?: string;
  timeoutMs?: number;
}): Promise<UbdLiveResult> {
  const id = String(params.unitId || "").trim();
  const sectionRaw = String(params.section || "Birth");
  const isDeath =
    sectionRaw === "Death" ||
    sectionRaw === "DEA" ||
    sectionRaw.toLowerCase().includes("death");
  const sectionName: "Birth" | "Death" = isDeath ? "Death" : "Birth";
  const isAp = String(params.state || "").toUpperCase() === "AP";
  const officialUrl = buildUbdTargetUrl(id, isDeath, isAp);

  try {
    const { status, html } = await fetchLiveUbdHtml(officialUrl, params.timeoutMs ?? 10000);
    if (status >= 200 && status < 400 && html && html.length > 200) {
      const parsed = parseUbdHtmlTable(html, isDeath);
      if (parsed.records.length > 0 || parsed.hasTableOrEmptyNotice) {
        return {
          ok: true,
          unitId: id,
          sectionName,
          gpName: parsed.gpName,
          records: parsed.records,
          officialUrl,
        };
      }
      return {
        ok: false,
        unitId: id,
        sectionName,
        records: [],
        officialUrl,
        reasonCode: "UNEXPECTED_HTML",
        errorDetail: `NIC పోర్టల్ HTTP ${status} పంపింది కానీ రిజిస్టర్ పట్టిక (<table id="results">) కనిపించలేదు.`,
      };
    }
    return {
      ok: false,
      unitId: id,
      sectionName,
      records: [],
      officialUrl,
      reasonCode: `HTTP_${status || 0}`,
      errorDetail: `NIC పోర్టల్ HTTP ${status || 0} ఎర్రర్ ఇచ్చింది.`,
    };
  } catch (err: any) {
    const errText = String(err?.code || err?.message || err || "UNKNOWN");
    if (errText.includes("ETIMEDOUT") || errText.toLowerCase().includes("timeout")) {
      return {
        ok: false,
        unitId: id,
        sectionName,
        records: [],
        officialUrl,
        reasonCode: "TIMEOUT_OR_GEOBLOCK",
        errorDetail:
          "విదేశీ/క్లౌడ్ సర్వర్ నుండి NIC (ubdmis.telangana.gov.in) కనెక్షన్ 10 సెకన్లలోపు స్పందించలేదు (NIC Geo-Firewall / Timeout).",
      };
    }
    return {
      ok: false,
      unitId: id,
      sectionName,
      records: [],
      officialUrl,
      reasonCode: errText,
      errorDetail: `NIC కనెక్షన్ లోపం: ${errText}`,
    };
  }
}
