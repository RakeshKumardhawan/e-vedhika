import { doc, getDoc, onSnapshot, setDoc, type Unsubscribe } from "firebase/firestore";
import { db } from "../../firebase";
import type { RobotMixMergeMode } from "./robotSheetMerger";

export type PortalRole = "gp" | "mandal" | "dlpo" | "district";

export type PortalReportId =
  | "full_portal"
  | "balance_14_1"
  | "thursday_entry"
  | "tax_dcb"
  | "dsr"
  | "inspections"
  | "mas"
  | "robot_mix";

export type PortalConfigMode = "auto" | "custom";

export interface RobotMixSourceConfig {
  id: string;
  label: string;
  targetUrl: string;
  prefix?: string;
}

export interface RobotMixRecipe {
  id: string;
  title: string;
  subtitle: string;
  roles: PortalRole[];
  mergeMode: RobotMixMergeMode;
  joinKeyHint?: string;
  includeSummaryRow?: boolean;
  sources: RobotMixSourceConfig[];
  createdAt: number;
}

export type PortalModuleColorTheme =
  | "emerald"
  | "blue"
  | "indigo"
  | "amber"
  | "purple"
  | "cyan"
  | "rose";

export interface PortalCustomModule {
  id: string;
  title: string;
  subtitle?: string;
  descriptionTe?: string;
  targetUrl?: string;
  roles: PortalRole[];
  colorTheme: PortalModuleColorTheme;
  active: boolean;
  createdAt: number;
}

export interface PortalReportModuleMeta {
  id: PortalReportId;
  labelEn: string;
  labelTe: string;
  descriptionTe: string;
  recommendedRoles: PortalRole[];
}

export const PORTAL_REPORT_MODULES: PortalReportModuleMeta[] = [
  {
    id: "full_portal",
    labelEn: "e-Panchayat Full Portal",
    labelTe: "పూర్తి e-Panchayat పోర్టల్",
    descriptionTe: "అడ్మిన్ యాడ్ చేసిన కస్టమ్ లింక్స్ & రిపోర్ట్ పేజీలు",
    recommendedRoles: ["gp", "mandal", "dlpo", "district"],
  },
  {
    id: "balance_14_1",
    labelEn: "14-1 GP Balance",
    labelTe: "14-1 GP బ్యాలెన్స్ & క్యాష్",
    descriptionTe: "గ్రామ పంచాయతీ ఓపెనింగ్ & క్లోజింగ్ నిధుల వివరాలు",
    recommendedRoles: ["gp", "mandal", "dlpo", "district"],
  },
  {
    id: "thursday_entry",
    labelEn: "Thursday Data Entry",
    labelTe: "గురువారం డేటా ఎంట్రీ",
    descriptionTe: "వారపు GP డేటా ఎంట్రీ & స్టాక్/సర్వీస్ వివరాలు",
    recommendedRoles: ["gp", "mandal"],
  },
  {
    id: "tax_dcb",
    labelEn: "Tax & DCB Report",
    labelTe: "ఇంటి పన్ను & DCB రిపోర్ట్",
    descriptionTe: "డిమాండ్, కలెక్షన్ మరియు బ్యాలెన్స్ విశ్లేషణ",
    recommendedRoles: ["gp", "mandal", "dlpo", "district"],
  },
  {
    id: "dsr",
    labelEn: "DSR Sanitation",
    labelTe: "DSR పారిశుధ్య రిపోర్ట్",
    descriptionTe: "డైలీ శానిటేషన్ & వర్క్ ప్రోగ్రెస్ రిపోర్ట్",
    recommendedRoles: ["gp", "mandal", "dlpo", "district"],
  },
  {
    id: "inspections",
    labelEn: "Inspections & Visits",
    labelTe: "తనిఖీలు & విజిట్ రిపోర్ట్స్",
    descriptionTe: "MPO / DLPO / DPO అధికారుల GP తనిఖీ రిపోర్ట్స్",
    recommendedRoles: ["mandal", "dlpo", "district"],
  },
  {
    id: "mas",
    labelEn: "Monthly MAS",
    labelTe: "నెలవారీ MAS నివేదిక",
    descriptionTe: "మంత్లీ యాక్టివిటీ స్టేట్‌మెంట్ & సారాంశం",
    recommendedRoles: ["gp", "mandal", "dlpo", "district"],
  },
  {
    id: "robot_mix",
    labelEn: "Robot Master Mix",
    labelTe: "రోబో మాస్టర్ మిక్స్ రిపోర్ట్స్",
    descriptionTe: "వేర్వేరు లైవ్ పోర్టల్ షీట్లను సెకన్లలో కలిపే రోబో రిపోర్ట్",
    recommendedRoles: ["mandal", "dlpo", "district"],
  },
];

export const PORTAL_ROLE_LABELS: Record<PortalRole, { short: string; te: string; en: string }> = {
  gp: {
    short: "PS / GP",
    te: "పంచాయతీ కార్యదర్శి (PS)",
    en: "Panchayat Secretary",
  },
  mandal: {
    short: "MPO / Mandal",
    te: "మండల పంచాయతీ అధికారి (MPO)",
    en: "Mandal Panchayat Officer",
  },
  dlpo: {
    short: "DLPO / Div",
    te: "డివిజనల్ పంచాయతీ అధికారి (DLPO)",
    en: "Divisional Panchayat Officer",
  },
  district: {
    short: "DPO / District",
    te: "జిల్లా పంచాయతీ అధికారి (DPO)",
    en: "District Panchayat Officer",
  },
};

export const DEFAULT_ROBOT_MIX_RECIPES: RobotMixRecipe[] = [
  {
    id: "preset_mpo_master_mix",
    title: "MPO Master Review (14-1 Balance + House Tax DCB + DSR)",
    subtitle: "GP-wise 14-1 Balance, Tax Collections & DSR merge into a single table in seconds",
    roles: ["mandal", "dlpo", "district"],
    mergeMode: "join_key",
    joinKeyHint: "GP Name",
    includeSummaryRow: true,
    sources: [
      { id: "src_bal", label: "GM-R 14.1 Balance", targetUrl: "/epmis/GPClosingBalanceReport.aspx", prefix: "14-1" },
      { id: "src_dcb", label: "House Tax DCB", targetUrl: "/epmis/allgpdata.jsp", prefix: "DCB" },
      { id: "src_dsr", label: "DSR Sanitation", targetUrl: "/PSPerformance/DSRStatusReport.aspx", prefix: "DSR" },
    ],
    createdAt: 1700000000000,
  },
  {
    id: "preset_dlpo_division_abstract",
    title: "DLPO / DPO Division-District Abstract Consolidation",
    subtitle: "Consolidates report sheets across all mandals and divisions into a 1-Click Master Abstract",
    roles: ["dlpo", "district"],
    mergeMode: "append_consolidate",
    joinKeyHint: "Mandal",
    includeSummaryRow: true,
    sources: [
      { id: "src_insp", label: "Inspections Abstract", targetUrl: "/PSPerformance/GPInspectionReport.aspx", prefix: "Inspections" },
      { id: "src_mas", label: "MAS Monthly Scorecard", targetUrl: "/PSPerformance/MASMasterPage.aspx", prefix: "MAS" },
    ],
    createdAt: 1700000000001,
  },
];

export interface OnlinePortalRoleConfig {
  portalMode: PortalConfigMode;
  publicOfficerAccess: boolean;
  roleReports: Record<PortalRole, PortalReportId[]>;
  defaultReportByRole: Record<PortalRole, PortalReportId>;
  robotMixRecipes: RobotMixRecipe[];
  customModules: PortalCustomModule[];
  updatedAt: number;
}

export const DEFAULT_PORTAL_ROLE_CONFIG: OnlinePortalRoleConfig = {
  portalMode: "auto",
  publicOfficerAccess: false,
  roleReports: {
    gp: ["full_portal", "balance_14_1", "thursday_entry", "tax_dcb", "dsr", "mas"],
    mandal: ["full_portal", "balance_14_1", "tax_dcb", "dsr", "inspections", "mas", "robot_mix"],
    dlpo: ["full_portal", "balance_14_1", "tax_dcb", "dsr", "inspections", "mas", "robot_mix"],
    district: ["full_portal", "balance_14_1", "tax_dcb", "dsr", "inspections", "mas", "robot_mix"],
  },
  defaultReportByRole: {
    gp: "full_portal",
    mandal: "inspections",
    dlpo: "robot_mix",
    district: "robot_mix",
  },
  robotMixRecipes: DEFAULT_ROBOT_MIX_RECIPES,
  customModules: [],
  updatedAt: 0,
};

const VALID_REPORT_IDS = new Set<PortalReportId>(PORTAL_REPORT_MODULES.map((m) => m.id));
const LOCAL_CONFIG_CACHE_KEY = "ev_online_portal_role_config_v1";
const CONFIG_COLLECTION = "site_config";
const CONFIG_DOC_ID = "online_portal_role_config";

function sanitizeReportList(list: unknown, fallback: PortalReportId[]): PortalReportId[] {
  if (!Array.isArray(list)) return fallback;
  const filtered = list.filter((id): id is PortalReportId => VALID_REPORT_IDS.has(id as PortalReportId));
  return filtered.length > 0 ? Array.from(new Set(filtered)) : fallback;
}

export function normalizePortalRoleConfig(raw: any): OnlinePortalRoleConfig {
  if (!raw || typeof raw !== "object") return DEFAULT_PORTAL_ROLE_CONFIG;

  const roleReports: Record<PortalRole, PortalReportId[]> = {
    gp: sanitizeReportList(raw.roleReports?.gp, DEFAULT_PORTAL_ROLE_CONFIG.roleReports.gp),
    mandal: sanitizeReportList(raw.roleReports?.mandal, DEFAULT_PORTAL_ROLE_CONFIG.roleReports.mandal),
    dlpo: sanitizeReportList(raw.roleReports?.dlpo, DEFAULT_PORTAL_ROLE_CONFIG.roleReports.dlpo),
    district: sanitizeReportList(raw.roleReports?.district, DEFAULT_PORTAL_ROLE_CONFIG.roleReports.district),
  };

  const resolveDefault = (role: PortalRole): PortalReportId => {
    const candidate = raw.defaultReportByRole?.[role] as PortalReportId | undefined;
    if (candidate && roleReports[role].includes(candidate)) return candidate;
    return roleReports[role][0] || DEFAULT_PORTAL_ROLE_CONFIG.defaultReportByRole[role];
  };

  const VALID_ROLES = new Set<PortalRole>(["gp", "mandal", "dlpo", "district"]);
  const robotMixRecipes: RobotMixRecipe[] = Array.isArray(raw.robotMixRecipes)
    ? raw.robotMixRecipes
        .filter((r: any) => r && typeof r.title === "string" && Array.isArray(r.sources))
        .map((r: any, idx: number) => ({
          id: String(r.id || `mix_${idx}`),
          title: String(r.title),
          subtitle: String(r.subtitle || ""),
          roles: Array.isArray(r.roles)
            ? r.roles.filter((role: any): role is PortalRole => VALID_ROLES.has(role))
            : ["mandal", "dlpo", "district"],
          mergeMode: r.mergeMode === "append_consolidate" ? "append_consolidate" : "join_key",
          joinKeyHint: String(r.joinKeyHint || "GP Name"),
          includeSummaryRow: r.includeSummaryRow !== false,
          sources: r.sources
            .filter((s: any) => s && typeof s.targetUrl === "string" && s.targetUrl.trim())
            .map((s: any, sIdx: number) => ({
              id: String(s.id || `src_${sIdx}`),
              label: String(s.label || `Source ${sIdx + 1}`),
              targetUrl: String(s.targetUrl).trim(),
              prefix: String(s.prefix || s.label || `S${sIdx + 1}`),
            })),
          createdAt: typeof r.createdAt === "number" ? r.createdAt : Date.now(),
        }))
    : DEFAULT_ROBOT_MIX_RECIPES;

  const VALID_COLORS = new Set<PortalModuleColorTheme>([
    "emerald",
    "blue",
    "indigo",
    "amber",
    "purple",
    "cyan",
    "rose",
  ]);
  const customModules: PortalCustomModule[] = Array.isArray(raw.customModules)
    ? raw.customModules
        .filter((m: any) => m && typeof m.title === "string" && m.title.trim())
        .map((m: any, idx: number) => {
          const roles = Array.isArray(m.roles)
            ? m.roles.filter((r: any): r is PortalRole => VALID_ROLES.has(r))
            : [];
          return {
            id: String(m.id || `mod_${idx}_${Date.now()}`),
            title: String(m.title).trim(),
            subtitle: String(m.subtitle || "").trim(),
            descriptionTe: String(m.descriptionTe || "").trim(),
            targetUrl: String(m.targetUrl || "").trim(),
            roles: roles.length > 0 ? roles : ["gp", "mandal", "dlpo", "district"],
            colorTheme: VALID_COLORS.has(m.colorTheme) ? m.colorTheme : "indigo",
            active: m.active !== false,
            createdAt: typeof m.createdAt === "number" ? m.createdAt : Date.now(),
          };
        })
    : [];

  return {
    portalMode: raw.portalMode === "custom" ? "custom" : "auto",
    publicOfficerAccess: Boolean(raw.publicOfficerAccess),
    roleReports,
    defaultReportByRole: {
      gp: resolveDefault("gp"),
      mandal: resolveDefault("mandal"),
      dlpo: resolveDefault("dlpo"),
      district: resolveDefault("district"),
    },
    robotMixRecipes: robotMixRecipes.length > 0 ? robotMixRecipes : DEFAULT_ROBOT_MIX_RECIPES,
    customModules,
    updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : Date.now(),
  };
}

export function getCachedPortalRoleConfig(): OnlinePortalRoleConfig {
  if (typeof window === "undefined") return DEFAULT_PORTAL_ROLE_CONFIG;
  try {
    const raw = localStorage.getItem(LOCAL_CONFIG_CACHE_KEY);
    if (!raw) return DEFAULT_PORTAL_ROLE_CONFIG;
    return normalizePortalRoleConfig(JSON.parse(raw));
  } catch {
    return DEFAULT_PORTAL_ROLE_CONFIG;
  }
}

function writeCachedPortalRoleConfig(config: OnlinePortalRoleConfig): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_CONFIG_CACHE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage quota errors
  }
}

export async function loadPortalRoleConfig(): Promise<OnlinePortalRoleConfig> {
  const cached = getCachedPortalRoleConfig();
  try {
    const snap = await getDoc(doc(db, CONFIG_COLLECTION, CONFIG_DOC_ID));
    if (snap.exists()) {
      const normalized = normalizePortalRoleConfig(snap.data());
      writeCachedPortalRoleConfig(normalized);
      return normalized;
    }
  } catch {
    // fallback to local cache when offline or unauthenticated
  }
  return cached;
}

export function subscribePortalRoleConfig(
  onUpdate: (config: OnlinePortalRoleConfig) => void
): Unsubscribe {
  onUpdate(getCachedPortalRoleConfig());
  return onSnapshot(
    doc(db, CONFIG_COLLECTION, CONFIG_DOC_ID),
    (snap) => {
      if (snap.exists()) {
        const normalized = normalizePortalRoleConfig(snap.data());
        writeCachedPortalRoleConfig(normalized);
        onUpdate(normalized);
      } else {
        onUpdate(DEFAULT_PORTAL_ROLE_CONFIG);
      }
    },
    () => {
      onUpdate(getCachedPortalRoleConfig());
    }
  );
}

export async function savePortalRoleConfig(config: OnlinePortalRoleConfig): Promise<OnlinePortalRoleConfig> {
  const normalized = normalizePortalRoleConfig({
    ...config,
    updatedAt: Date.now(),
  });
  writeCachedPortalRoleConfig(normalized);
  try {
    await setDoc(doc(db, CONFIG_COLLECTION, CONFIG_DOC_ID), normalized, { merge: true });
  } catch {
    // keep local cache if Firestore write is unavailable
  }
  return normalized;
}

/**
 * Detects officer role (`gp`, `mandal`, `district`) from website userProfile designation/role
 * or from an e-Panchayat login ID (e.g., MPO / MPDO / DPO / PS prefixes).
 */
export function detectPortalRoleFromProfile(
  userProfile?: { designation?: string; role?: string } | null,
  fallbackLoginId?: string
): PortalRole {
  const combined = `${userProfile?.designation || ""} ${userProfile?.role || ""} ${fallbackLoginId || ""}`
    .trim()
    .toLowerCase();

  if (!combined) return "gp";

  if (
    combined.includes("dlpo") ||
    combined.includes("divisional") ||
    combined.includes("డివిజనల్")
  ) {
    return "dlpo";
  }

  if (
    combined.includes("dpo") ||
    combined.includes("district") ||
    combined.includes("జిల్లా")
  ) {
    return "district";
  }

  if (
    combined.includes("mpo") ||
    combined.includes("mpdo") ||
    combined.includes("eoprd") ||
    combined.includes("eoprrd") ||
    combined.includes("mandal") ||
    combined.includes("మండల")
  ) {
    return "mandal";
  }

  return "gp";
}
