import * as XLSX from "xlsx";

export type RobotMixMergeMode = "join_key" | "append_consolidate";

export interface RawRobotDataset {
  sourceLabel: string;
  prefix?: string;
  headers: string[];
  rows: Record<string, any>[];
}

export interface MergedRobotResult {
  columns: string[];
  rows: Record<string, any>[];
  abstractRows: Record<string, any>[];
  joinKeyUsed: string;
}

const JOIN_KEY_CANDIDATES = [
  "lgd_code",
  "lgdcode",
  "gp_code",
  "gpcode",
  "gram_panchayat",
  "grampanchayat",
  "gp_name",
  "gpname",
  "gp",
  "mandal_name",
  "mandalname",
  "mandal",
  "division",
  "district",
  "assessment_no",
];

export function normalizeMatchKey(val: unknown): string {
  return String(val ?? "")
    .toLowerCase()
    .replace(/\b(gp|gram\s*panchayat|grampanchayat|mandal|mdl|dist|district)\b/gi, "")
    .replace(/[^a-z0-9\u0c00-\u0c7f]+/g, "")
    .trim();
}

function normalizeHeaderToken(header: string): string {
  return String(header || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function detectJoinKey(
  datasets: RawRobotDataset[],
  preferredHint?: string
): string {
  if (datasets.length === 0) return "GP Name";

  if (preferredHint && preferredHint.trim()) {
    const hintNorm = normalizeHeaderToken(preferredHint);
    for (const ds of datasets) {
      const exact = ds.headers.find(
        (h) => h.toLowerCase() === preferredHint.trim().toLowerCase() || normalizeHeaderToken(h).includes(hintNorm)
      );
      if (exact) return exact;
    }
  }

  for (const candidate of JOIN_KEY_CANDIDATES) {
    let matchesCount = 0;
    let firstMatchedHeader = "";
    for (const ds of datasets) {
      const match = ds.headers.find((h) => normalizeHeaderToken(h).includes(candidate));
      if (match) {
        matchesCount++;
        if (!firstMatchedHeader) firstMatchedHeader = match;
      }
    }
    if (matchesCount >= Math.min(2, datasets.length) && firstMatchedHeader) {
      return firstMatchedHeader;
    }
  }

  return datasets[0].headers[0] || "Key";
}

function findMatchingKeyHeader(headers: string[], targetKey: string): string | undefined {
  const targetNorm = normalizeHeaderToken(targetKey);
  const direct = headers.find((h) => normalizeHeaderToken(h) === targetNorm);
  if (direct) return direct;

  for (const cand of JOIN_KEY_CANDIDATES) {
    if (targetNorm.includes(cand)) {
      const fuzzy = headers.find((h) => normalizeHeaderToken(h).includes(cand));
      if (fuzzy) return fuzzy;
    }
  }

  return headers[0];
}

function parseNumericCell(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  const s = String(v ?? "").replace(/[₹,\s%]/g, "").trim();
  if (!s || !/^-?\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function parseWorkbookBufferToDataset(
  buffer: ArrayBuffer | Uint8Array,
  sourceLabel: string,
  prefix?: string
): RawRobotDataset {
  const wb = XLSX.read(buffer, { type: "array" });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) return { sourceLabel, prefix, headers: [], rows: [] };
  const sheet = wb.Sheets[sheetName];
  const rawRows: Record<string, any>[] = XLSX.utils.sheet_to_json(sheet, { defval: "" });
  const headers = rawRows.length > 0 ? Object.keys(rawRows[0]).map((h) => h.trim()).filter(Boolean) : [];
  return { sourceLabel, prefix, headers, rows: rawRows };
}

export function mergeRobotDatasets(
  datasets: RawRobotDataset[],
  mode: RobotMixMergeMode,
  joinKeyHint?: string,
  includeSummaryRow = true
): MergedRobotResult {
  const nonEmpty = datasets.filter((d) => d.rows.length > 0 && d.headers.length > 0);
  if (nonEmpty.length === 0) {
    return { columns: [], rows: [], abstractRows: [], joinKeyUsed: joinKeyHint || "GP Name" };
  }

  const joinKeyUsed = detectJoinKey(nonEmpty, joinKeyHint);

  if (mode === "append_consolidate") {
    const colSet = new Set<string>(["Source Sheet"]);
    for (const ds of nonEmpty) {
      for (const h of ds.headers) colSet.add(h);
    }
    const columns = Array.from(colSet);
    const mergedRows: Record<string, any>[] = [];
    const groupMap = new Map<string, { label: string; count: number; sums: Record<string, number> }>();

    for (const ds of nonEmpty) {
      const grpKeyHeader = findMatchingKeyHeader(ds.headers, joinKeyUsed) || ds.headers[0];
      for (const row of ds.rows) {
        const record: Record<string, any> = { "Source Sheet": ds.sourceLabel };
        for (const h of ds.headers) {
          record[h] = row[h] ?? "";
        }
        mergedRows.push(record);

        const groupVal = String(row[grpKeyHeader] || ds.sourceLabel).trim() || ds.sourceLabel;
        const gNorm = normalizeMatchKey(groupVal) || groupVal;
        if (!groupMap.has(gNorm)) {
          groupMap.set(gNorm, { label: groupVal, count: 0, sums: {} });
        }
        const entry = groupMap.get(gNorm)!;
        entry.count++;
        for (const h of ds.headers) {
          if (h === grpKeyHeader) continue;
          const num = parseNumericCell(row[h]);
          if (num !== null) {
            entry.sums[h] = (entry.sums[h] || 0) + num;
          }
        }
      }
    }

    const abstractRows = Array.from(groupMap.values()).map((g) => ({
      [joinKeyUsed]: g.label,
      "Records Count": g.count,
      ...Object.fromEntries(
        Object.entries(g.sums).map(([k, v]) => [k, Math.round(v * 100) / 100])
      ),
    }));

    return { columns, rows: mergedRows, abstractRows, joinKeyUsed };
  }

  // mode === "join_key" (Side-by-Side VLOOKUP Mix across live report sheets)
  const colOrder: string[] = [joinKeyUsed];
  const mergedMap = new Map<string, Record<string, any>>();
  const keyDisplayOrder: string[] = [];

  for (let dsIdx = 0; dsIdx < nonEmpty.length; dsIdx++) {
    const ds = nonEmpty[dsIdx];
    const localKeyCol = findMatchingKeyHeader(ds.headers, joinKeyUsed) || ds.headers[0];
    const tag = (ds.prefix || ds.sourceLabel || `Sheet ${dsIdx + 1}`).trim();

    for (const h of ds.headers) {
      if (h === localKeyCol) continue;
      const outCol = colOrder.includes(h) ? `${tag} - ${h}` : nonEmpty.length > 1 && dsIdx > 0 ? `${tag} - ${h}` : h;
      if (!colOrder.includes(outCol)) colOrder.push(outCol);
    }

    for (const row of ds.rows) {
      const rawKeyVal = String(row[localKeyCol] ?? "").trim();
      if (!rawKeyVal) continue;
      const normKey = normalizeMatchKey(rawKeyVal) || rawKeyVal.toLowerCase();

      if (!mergedMap.has(normKey)) {
        mergedMap.set(normKey, { [joinKeyUsed]: rawKeyVal });
        keyDisplayOrder.push(normKey);
      }

      const target = mergedMap.get(normKey)!;
      for (const h of ds.headers) {
        if (h === localKeyCol) continue;
        const prefixed = `${tag} - ${h}`;
        const colName = colOrder.includes(prefixed) ? prefixed : h;
        target[colName] = row[h] ?? "";
      }
    }
  }

  const rows = keyDisplayOrder.map((k) => {
    const base = mergedMap.get(k)!;
    const padded: Record<string, any> = {};
    for (const col of colOrder) {
      padded[col] = base[col] ?? "";
    }
    return padded;
  });

  // Add calculated summary row at bottom if enabled & rows exist
  const abstractRows: Record<string, any>[] = [];
  if (includeSummaryRow && rows.length > 1) {
    const totalsRow: Record<string, any> = { [joinKeyUsed]: `TOTAL (${rows.length})` };
    for (const col of colOrder) {
      if (col === joinKeyUsed) continue;
      let sum = 0;
      let numericCount = 0;
      for (const r of rows) {
        const n = parseNumericCell(r[col]);
        if (n !== null) {
          sum += n;
          numericCount++;
        }
      }
      totalsRow[col] = numericCount > 0 ? Math.round(sum * 100) / 100 : "-";
    }
    abstractRows.push(totalsRow);
  }

  return { columns: colOrder, rows, abstractRows, joinKeyUsed };
}
