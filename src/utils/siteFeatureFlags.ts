import { doc, onSnapshot, setDoc, type Unsubscribe } from "firebase/firestore";
import { db } from "../../firebase";

export type TabAccessMode = "free" | "login" | "admin";

export interface WebsiteTabFlagConfig {
  id: string;
  defaultLabel: string;
  enabled: boolean;
  accessMode: TabAccessMode;
  customLabel?: string;
  badge?: string;
}

export interface SiteFeatureFlagsDoc {
  tabs: Record<string, WebsiteTabFlagConfig>;
  updatedAt: number;
  updatedBy?: string;
}

export const DEFAULT_TAB_FLAGS: WebsiteTabFlagConfig[] = [
  { id: "home", defaultLabel: "Home", enabled: true, accessMode: "free", badge: "" },
  { id: "workspace", defaultLabel: "Mana Panchayath", enabled: true, accessMode: "free", badge: "" },
  { id: "priority_services", defaultLabel: "Priority Services", enabled: true, accessMode: "free", badge: "" },
  { id: "ubd_tracker", defaultLabel: "UBD Tool Tracker", enabled: true, accessMode: "login", badge: "LIVE" },
  { id: "suggestions", defaultLabel: "Public Suggestions & Feedback", enabled: true, accessMode: "login", badge: "" },
  { id: "feedback", defaultLabel: "Feedback Portal (/feedback)", enabled: true, accessMode: "free", badge: "" },
  { id: "gos_formats", defaultLabel: "Applications, Formats & GOs", enabled: true, accessMode: "login", badge: "" },
  { id: "useful_links", defaultLabel: "Useful Information", enabled: true, accessMode: "login", badge: "" },
  { id: "excel_print", defaultLabel: "Excel A4 Print", enabled: true, accessMode: "login", badge: "" },
  { id: "pdf_compress", defaultLabel: "PDF Studio & Compress", enabled: true, accessMode: "login", badge: "PRO" },
  { id: "farmer_registry", defaultLabel: "Farmer Registry Live Verification", enabled: true, accessMode: "login", badge: "" },
  { id: "software_hub", defaultLabel: "Software Hub & Drivers", enabled: true, accessMode: "login", badge: "" },
  { id: "gpdp_setup", defaultLabel: "GPDP Initial Setup", enabled: true, accessMode: "login", badge: "" },
  { id: "directlinks", defaultLabel: "Direct Link", enabled: true, accessMode: "login", badge: "" },
  { id: "online_portal", defaultLabel: "Online Reporting Module", enabled: true, accessMode: "admin", badge: "BETA" },
];

export const DEFAULT_FEATURE_FLAGS_DOC: SiteFeatureFlagsDoc = {
  tabs: DEFAULT_TAB_FLAGS.reduce<Record<string, WebsiteTabFlagConfig>>((acc, item) => {
    acc[item.id] = { ...item };
    return acc;
  }, {}),
  updatedAt: 0,
};

const LOCAL_CACHE_KEY = "ev_site_feature_flags_v1";

export function normalizeFeatureFlags(raw: any): SiteFeatureFlagsDoc {
  const base: Record<string, WebsiteTabFlagConfig> = {};
  DEFAULT_TAB_FLAGS.forEach((d) => {
    base[d.id] = { ...d };
  });

  if (raw && typeof raw === "object" && raw.tabs && typeof raw.tabs === "object") {
    Object.entries(raw.tabs).forEach(([tabId, cfg]: [string, any]) => {
      if (!cfg || typeof cfg !== "object") return;
      const existing = base[tabId];
      const validAccess: TabAccessMode =
        cfg.accessMode === "free" || cfg.accessMode === "login" || cfg.accessMode === "admin"
          ? cfg.accessMode
          : existing?.accessMode || "login";
      base[tabId] = {
        id: tabId,
        defaultLabel: existing?.defaultLabel || String(cfg.defaultLabel || tabId),
        enabled: cfg.enabled !== false,
        accessMode: validAccess,
        customLabel: typeof cfg.customLabel === "string" ? cfg.customLabel.trim() : "",
        badge: typeof cfg.badge === "string" ? cfg.badge.trim().slice(0, 10) : "",
      };
    });
  }

  return {
    tabs: base,
    updatedAt: typeof raw?.updatedAt === "number" ? raw.updatedAt : Date.now(),
    updatedBy: typeof raw?.updatedBy === "string" ? raw.updatedBy : undefined,
  };
}

export function getCachedFeatureFlags(): SiteFeatureFlagsDoc {
  if (typeof window === "undefined") return DEFAULT_FEATURE_FLAGS_DOC;
  try {
    const raw = localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return DEFAULT_FEATURE_FLAGS_DOC;
    return normalizeFeatureFlags(JSON.parse(raw));
  } catch {
    return DEFAULT_FEATURE_FLAGS_DOC;
  }
}

export function subscribeSiteFeatureFlags(
  onUpdate: (doc: SiteFeatureFlagsDoc) => void
): Unsubscribe {
  onUpdate(getCachedFeatureFlags());
  return onSnapshot(
    doc(db, "site_settings", "feature_flags"),
    (snap) => {
      if (snap.exists()) {
        const normalized = normalizeFeatureFlags(snap.data());
        try {
          localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(normalized));
        } catch {}
        onUpdate(normalized);
      } else {
        onUpdate(DEFAULT_FEATURE_FLAGS_DOC);
      }
    },
    () => {
      onUpdate(getCachedFeatureFlags());
    }
  );
}

export async function saveSiteFeatureFlags(
  flags: SiteFeatureFlagsDoc,
  updatedBy?: string
): Promise<SiteFeatureFlagsDoc> {
  const normalized = normalizeFeatureFlags({
    ...flags,
    updatedAt: Date.now(),
    updatedBy: updatedBy || flags.updatedBy || "Admin",
  });
  try {
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(normalized));
  } catch {}
  await setDoc(doc(db, "site_settings", "feature_flags"), normalized, { merge: true });
  return normalized;
}
