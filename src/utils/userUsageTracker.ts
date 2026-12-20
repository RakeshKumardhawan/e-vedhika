// Per-user usage tracking for tabs & Mana Panchayath tools.
// Stores counts + lastUsedAt in localStorage keyed by user UID (or "guest"),
// and emits a custom event so Home & Workspace widgets update live.

export type UsageKind = "tab" | "tool";

export interface UsageEntry {
  id: string;
  kind: UsageKind;
  label: string;
  labelTe?: string;
  tabId: string;
  toolId?: string;
  isFree?: boolean;
  count: number;
  lastUsedAt: number;
}

export interface RecordUsageInput {
  id: string;
  kind: UsageKind;
  label: string;
  labelTe?: string;
  tabId: string;
  toolId?: string;
  isFree?: boolean;
}

const STORAGE_PREFIX = "evedhika_usage_v1_";
const LEGACY_RECENT_TOOLS_KEY = "evedhika_recent_tools";
export const USAGE_UPDATED_EVENT = "evedhika_usage_updated";
const MAX_STORED_ENTRIES = 40;

function getStorageKey(userId?: string | null): string {
  const safeId = userId && userId.trim() ? userId.trim().slice(0, 64) : "guest";
  return `${STORAGE_PREFIX}${safeId}`;
}

export function readUsageMap(userId?: string | null): Record<string, UsageEntry> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as Record<string, UsageEntry>;
  } catch {
    return {};
  }
}

export function recordUsage(userId: string | null | undefined, input: RecordUsageInput): void {
  if (typeof window === "undefined") return;
  if (!input.id || !input.tabId) return;

  try {
    const key = getStorageKey(userId);
    const map = readUsageMap(userId);
    const now = Date.now();
    const existing = map[input.id];

    map[input.id] = {
      id: input.id,
      kind: input.kind,
      label: input.label,
      labelTe: input.labelTe || existing?.labelTe,
      tabId: input.tabId,
      toolId: input.toolId ?? existing?.toolId,
      isFree: input.isFree ?? existing?.isFree,
      count: (existing?.count || 0) + 1,
      lastUsedAt: now,
    };

    // Trim oldest low-count items if map grows beyond limit
    const entries = Object.values(map);
    if (entries.length > MAX_STORED_ENTRIES) {
      entries
        .sort((a, b) => a.lastUsedAt - b.lastUsedAt)
        .slice(0, entries.length - MAX_STORED_ENTRIES)
        .forEach((old) => {
          delete map[old.id];
        });
    }

    window.localStorage.setItem(key, JSON.stringify(map));

    // Keep legacy workspace recent tools key in sync
    if (input.kind === "tool" && input.toolId) {
      const legacyRaw = window.localStorage.getItem(LEGACY_RECENT_TOOLS_KEY);
      const legacyArr: string[] = legacyRaw ? JSON.parse(legacyRaw) : [];
      const next = [input.toolId, ...legacyArr.filter((id) => id !== input.toolId)].slice(0, 6);
      window.localStorage.setItem(LEGACY_RECENT_TOOLS_KEY, JSON.stringify(next));
    }

    window.dispatchEvent(new CustomEvent(USAGE_UPDATED_EVENT, { detail: { userId: userId || "guest", id: input.id } }));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function clearUsage(userId?: string | null): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(getStorageKey(userId));
    window.dispatchEvent(new CustomEvent(USAGE_UPDATED_EVENT, { detail: { userId: userId || "guest", cleared: true } }));
  } catch {
    // Ignore
  }
}

export interface UsageSummary {
  mostUsed: UsageEntry[];
  recentlyUsed: UsageEntry[];
  smartRecent: UsageEntry[];
}

/**
 * Returns most-used, recently-used, and blended smart-ranked items for a user.
 * Smart ranking blends frequency (usage count) with recency decay.
 */
export function getUsageSummary(userId?: string | null, limit = 6): UsageSummary {
  const entries = Object.values(readUsageMap(userId));
  if (entries.length === 0) {
    return { mostUsed: [], recentlyUsed: [], smartRecent: [] };
  }

  const now = Date.now();
  const mostUsed = [...entries]
    .sort((a, b) => (b.count !== a.count ? b.count - a.count : b.lastUsedAt - a.lastUsedAt))
    .slice(0, limit);

  const recentlyUsed = [...entries]
    .sort((a, b) => b.lastUsedAt - a.lastUsedAt)
    .slice(0, limit);

  const smartRecent = [...entries]
    .sort((a, b) => {
      const hoursA = Math.max(0, (now - a.lastUsedAt) / (1000 * 60 * 60));
      const hoursB = Math.max(0, (now - b.lastUsedAt) / (1000 * 60 * 60));
      const scoreA = a.count * 10 + 18 / (1 + hoursA / 6);
      const scoreB = b.count * 10 + 18 / (1 + hoursB / 6);
      return scoreB - scoreA;
    })
    .slice(0, limit);

  return { mostUsed, recentlyUsed, smartRecent };
}

export interface QuickToolMeta {
  id: string;
  titleEn: string;
  titleTe: string;
  descEn: string;
  descTe: string;
  color: "emerald" | "blue" | "indigo" | "amber" | "teal" | "purple";
  isFree?: boolean;
}

/** Featured Mana Panchayath tools surfaced on the Home Tools Hub for every user. */
export const MANA_PANCHAYATH_QUICK_TOOLS: QuickToolMeta[] = [
  {
    id: "dsr",
    titleEn: "DSR Analyzer",
    titleTe: "DSR విశ్లేషణ (ఉచితం)",
    descEn: "Daily biometric attendance & 20-col matrix",
    descTe: "రోజువారీ బయోమెట్రిక్ హాజరు & DSR రిపోర్ట్",
    color: "emerald",
    isFree: true,
  },
  {
    id: "gp-letters",
    titleEn: "Official Letters (GP / MPO / MPDO)",
    titleTe: "అధికారిక లేఖలు & నోటీసులు",
    descEn: "A4/Legal letters, memos & proceedings",
    descTe: "A4/Legal లేఖలు, మెమోలు & ప్రొసీడింగ్స్",
    color: "blue",
  },
  {
    id: "pdf-studio",
    titleEn: "10-in-1 PDF Studio",
    titleTe: "10-in-1 PDF స్టూడియో",
    descEn: "Compress, merge, split, protect & convert",
    descTe: "కంప్రెస్, మెర్జ్, స్ప్లిట్ & లాక్/అన్‌లాక్",
    color: "indigo",
  },
  {
    id: "excel-studio",
    titleEn: "Excel Studio & Merger",
    titleTe: "Excel స్టూడియో & మెర్జర్",
    descEn: "Compare, clean, merge & format sheets",
    descTe: "ఎక్సెల్ పోలిక, క్లీన్, మెర్జ్ & ఫార్మాటింగ్",
    color: "teal",
  },
  {
    id: "gpdp-planning",
    titleEn: "GPDP Planning & Budget",
    titleTe: "GPDP ప్రణాళిక & బడ్జెట్",
    descEn: "15th FC tied & untied budget planner",
    descTe: "15వ ఆర్థిక సంఘం బడ్జెట్ ప్లానర్",
    color: "amber",
  },
  {
    id: "dcb-reports",
    titleEn: "DCB Tax Reports",
    titleTe: "DCB పన్నుల రిపోర్టులు",
    descEn: "House tax demand, collection & balance",
    descTe: "ఇంటి పన్ను డిమాండ్, వసూళ్లు & బ్యాలెన్స్",
    color: "purple",
  },
];

export const TRACKABLE_TAB_LABELS: Record<string, { en: string; te: string; isFree?: boolean }> = {
  workspace: { en: "Mana Panchayath", te: "మన పంచాయతీ", isFree: true },
  ubd_tracker: { en: "UBD Tool Tracker", te: "UBD ట్రాకర్" },
  suggestions: { en: "Public Suggestions & Feedback", te: "సలహాలు & ఫీడ్‌బ్యాక్", isFree: true },
  gos_formats: { en: "Applications, Formats & GOs", te: "దరఖాస్తులు & GOలు" },
  useful_links: { en: "Useful Information", te: "ఉపయోగకరమైన సమాచారం" },
  excel_print: { en: "Excel A4 Print", te: "Excel A4 ప్రింట్" },
  pdf_compress: { en: "PDF Studio & Compress", te: "PDF స్టూడియో & కంప్రెస్" },
  farmer_registry: { en: "Farmer Registry", te: "ఫార్మర్ రిజిస్ట్రీ" },
  software_hub: { en: "Software Hub & Drivers", te: "సాఫ్ట్‌వేర్ హబ్ & డ్రైవర్లు" },
  gpdp_setup: { en: "GPDP Initial Setup", te: "GPDP సెటప్" },
  chat: { en: "Support Chat", te: "సపోర్ట్ చాట్" },
  union: { en: "Union Hub", te: "యూనియన్ హబ్" },
  emergency: { en: "Emergency Services", te: "అత్యవసర సేవలు" },
  my_activity: { en: "My Activity", te: "నా కార్యాచరణ" },
  online_portal: { en: "Online Reporting Module", te: "ఆన్‌లైన్ రిపోర్టింగ్ పోర్టల్" },
};
