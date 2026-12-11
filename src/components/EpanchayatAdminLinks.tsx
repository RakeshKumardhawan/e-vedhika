import React, { useState, useEffect, Suspense } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../firebase";
import {
  Plus, Trash2, Link2, X, ExternalLink, ShieldCheck, FileText, Edit3, Globe,
  Play, RefreshCw, Pencil, ArrowLeft, ArrowRight, Home, Lock, Maximize2, Minimize2,
  Sliders, Monitor, Users, CheckSquare, Square, Save, Sparkles, KeyRound, Eye, EyeOff
} from "lucide-react";
import { authFetch } from "../utils/authFetch";
import {
  DEFAULT_PORTAL_ROLE_CONFIG,
  OnlinePortalRoleConfig,
  PORTAL_REPORT_MODULES,
  PORTAL_ROLE_LABELS,
  PortalConfigMode,
  PortalReportId,
  PortalRole as ConfigPortalRole,
  RobotMixRecipe,
  RobotMixSourceConfig,
  savePortalRoleConfig,
  subscribePortalRoleConfig,
} from "../utils/portalRoleConfig";
import type { RobotMixMergeMode } from "../utils/robotSheetMerger";

const LazyOnlinePortalSuite = React.lazy(() =>
  import("./OnlinePortalSuite").then((mod) => ({ default: mod.OnlinePortalSuite }))
);

function notifyPortalConfigUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("ev-portal-config-updated"));
  }
}

export type PortalRole = ConfigPortalRole;
export type PortalLinkCategory = "report" | "entry";

export interface PortalCustomLink {
  id: string;
  title: string;
  subtitle?: string;
  targetUrl: string;
  category: PortalLinkCategory;
  roles: PortalRole[];
  createdAt: number;
}

const COLLECTION_NAME = "epanchayat_portal_links";
const LOCAL_CACHE_KEY = "ev_epanchayat_custom_links_v1";

export function normalizeEpanchayatTarget(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "/deptLoginVerified";
  try {
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      const u = new URL(trimmed);
      return u.pathname + u.search + u.hash;
    }
  } catch {
    // fallback to path
  }
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export async function loadCustomPortalLinks(): Promise<PortalCustomLink[]> {
  try {
    const snap = await getDocs(collection(db, COLLECTION_NAME));
    const items: PortalCustomLink[] = snap.docs.map((d) => {
      const data = d.data() as any;
      return {
        id: d.id,
        title: String(data.title || ""),
        subtitle: String(data.subtitle || ""),
        targetUrl: String(data.targetUrl || ""),
        category: data.category === "entry" ? "entry" : "report",
        roles: Array.isArray(data.roles) && data.roles.length > 0 ? data.roles : ["gp"],
        createdAt: Number(data.createdAt || 0),
      };
    });
    items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(items));
    return items;
  } catch {
    try {
      const cached = localStorage.getItem(LOCAL_CACHE_KEY);
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  }
}

interface AdminLinkManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  links: PortalCustomLink[];
  onLinksChanged: (links: PortalCustomLink[]) => void;
  onTestOpenLink: (targetUrl: string) => void;
}

export function AdminLinkManagerModal({
  isOpen,
  onClose,
  links,
  onLinksChanged,
  onTestOpenLink,
}: AdminLinkManagerModalProps) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [category, setCategory] = useState<PortalLinkCategory>("report");
  const [roles, setRoles] = useState<PortalRole[]>(["gp"]);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const toggleRole = (role: PortalRole) => {
    setRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !targetUrl.trim()) {
      setErrorMsg("దయచేసి Title మరియు e-Panchayat Link తప్పనిసరిగా ఎంటర్ చేయండి.");
      return;
    }
    if (roles.length === 0) {
      setErrorMsg("కనీసం ఒక్క Role (PS / MPO / DPO) అయినా ఎంచుకోండి.");
      return;
    }
    setErrorMsg("");
    setIsSaving(true);
    const newItem: Omit<PortalCustomLink, "id"> = {
      title: title.trim(),
      subtitle: subtitle.trim(),
      targetUrl: targetUrl.trim(),
      category,
      roles,
      createdAt: Date.now(),
    };

    try {
      const ref = await addDoc(collection(db, COLLECTION_NAME), newItem);
      const updated = [{ id: ref.id, ...newItem }, ...links];
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(updated));
      onLinksChanged(updated);
      setTitle("");
      setSubtitle("");
      setTargetUrl("");
    } catch {
      const localId = `local_${Date.now()}`;
      const updated = [{ id: localId, ...newItem }, ...links];
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(updated));
      onLinksChanged(updated);
      setTitle("");
      setSubtitle("");
      setTargetUrl("");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteLink = async (id: string) => {
    const updated = links.filter((l) => l.id !== id);
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(updated));
    onLinksChanged(updated);
    if (!id.startsWith("local_")) {
      try {
        await deleteDoc(doc(db, COLLECTION_NAME, id));
      } catch {
        // ignore offline delete error
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={20} className="text-amber-400" />
            <div>
              <h3 className="font-black text-sm sm:text-base">
                Admin Link Manager — Role-Wise Reports & Entries
              </h3>
              <p className="text-[11px] text-slate-300">
                PS (GP), MPO (Mandal), DLPO (Divisional), DPO (District) లకు వేర్వేరుగా e-Panchayat లింకులు జోడించండి.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Add Form */}
          <form onSubmit={handleAddLink} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3.5">
            <div className="text-xs font-black text-slate-800 flex items-center gap-1.5">
              <Plus size={15} className="text-emerald-600" />
              <span>కొత్త Report / Entry లింక్ జోడించండి</span>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Title (పేరు) *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ఉదా: GM-R 14.1 బ్యాలెన్స్ నివేదిక"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Subtitle / Note (వివరణ)
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="ఉదా: Weekly Thursday Entry"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                e-Panchayat Direct URL / Path *
              </label>
              <input
                type="text"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://epanchayat.telangana.gov.in/... లేదా /epmis/..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs text-slate-800 outline-none focus:border-emerald-600"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {/* Category */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-slate-600">Type:</span>
                <button
                  type="button"
                  onClick={() => setCategory("report")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer border ${
                    category === "report"
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-slate-700 border-slate-300"
                  }`}
                >
                  <FileText size={13} />
                  <span>Report</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCategory("entry")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer border ${
                    category === "entry"
                      ? "bg-amber-600 text-white border-amber-600"
                      : "bg-white text-slate-700 border-slate-300"
                  }`}
                >
                  <Edit3 size={13} />
                  <span>Entry</span>
                </button>
              </div>

              {/* Roles */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-600">ఎవరికి కనిపించాలి:</span>
                {[
                  { id: "gp" as PortalRole, label: "PS (GP)" },
                  { id: "mandal" as PortalRole, label: "MPO (Mandal)" },
                  { id: "dlpo" as PortalRole, label: "DLPO (Divisional)" },
                  { id: "district" as PortalRole, label: "DPO (District)" },
                ].map((r) => (
                  <label
                    key={r.id}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer flex items-center gap-1.5 ${
                      roles.includes(r.id)
                        ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                        : "bg-white border-slate-300 text-slate-600"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={roles.includes(r.id)}
                      onChange={() => toggleRole(r.id)}
                      className="accent-emerald-600"
                    />
                    <span>{r.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs cursor-pointer disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "➕ Save Link to Portal"}
            </button>
          </form>

          {/* Existing Links */}
          <div className="space-y-2.5">
            <div className="text-xs font-black text-slate-700">
              సేవ్ చేసిన లింకులు ({links.length})
            </div>
            {links.length === 0 ? (
              <div className="p-6 text-center rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
                ఇంకా ఎటువంటి Custom Links జోడించలేదు. పై ఫారమ్ ద్వారా జోడించండి.
              </div>
            ) : (
              <div className="space-y-2">
                {links.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            item.category === "entry"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {item.category}
                        </span>
                        <span className="font-black text-xs text-slate-900 truncate">
                          {item.title}
                        </span>
                      </div>
                      {item.subtitle && (
                        <div className="text-[11px] text-slate-500">{item.subtitle}</div>
                      )}
                      <div className="text-[10px] font-mono text-slate-400 truncate flex items-center gap-1">
                        <Link2 size={10} />
                        <span>{item.targetUrl}</span>
                      </div>
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {item.roles.map((r) => (
                          <span
                            key={r}
                            className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold"
                          >
                            {r === "gp" ? "PS (GP)" : r === "mandal" ? "MPO" : "DPO"}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onTestOpenLink(item.targetUrl);
                          onClose();
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <ExternalLink size={12} />
                        <span>Open</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLink(item.id)}
                        className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                        title="Delete Link"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface AdminOnlineReportingPanelProps {
  onOpenPortal: () => void;
  userProfile?: {
    designation?: string;
    role?: string;
    name?: string;
    gpName?: string;
    mandalName?: string;
    districtName?: string;
  } | null;
  addToast?: (message: string, type?: "success" | "error" | "info") => void;
}

const EP_WORKER_BASE = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
  ? ""
  : "https://e-vedhika.rakeshkumardhawan123.workers.dev";

interface BrowserTab {
  id: string;
  title: string;
  urlInput: string;
  activeUrl: string;
  history: string[];
  historyIndex: number;
  refreshKey: number;
}

function makeBlankTab(num: number): BrowserTab {
  return {
    id: `tab_${Date.now()}_${num}`,
    title: "New Tab",
    urlInput: "",
    activeUrl: "",
    history: [],
    historyIndex: -1,
    refreshKey: 0,
  };
}

export function AdminOnlineReportingPanel({ onOpenPortal, userProfile, addToast }: AdminOnlineReportingPanelProps) {
  const [adminViewMode, setAdminViewMode] = useState<"portal" | "role_setup" | "robot_mix" | "links_browser">("portal");
  const [previewRole, setPreviewRole] = useState<ConfigPortalRole>("gp");
  const [roleConfig, setRoleConfig] = useState<OnlinePortalRoleConfig>(DEFAULT_PORTAL_ROLE_CONFIG);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [configSavedNotice, setConfigSavedNotice] = useState("");
  const [links, setLinks] = useState<PortalCustomLink[]>([]);

  // Robot Mix Recipe Editor State
  const [mixTitle, setMixTitle] = useState("");
  const [mixSubtitle, setMixSubtitle] = useState("");
  const [mixMergeMode, setMixMergeMode] = useState<RobotMixMergeMode>("join_key");
  const [mixJoinKeyHint, setMixJoinKeyHint] = useState("GP Name");
  const [mixRoles, setMixRoles] = useState<ConfigPortalRole[]>(["mandal", "dlpo", "district"]);
  const [mixSources, setMixSources] = useState<RobotMixSourceConfig[]>([
    { id: "s1", label: "GM-R 14.1 Balance", targetUrl: "/epmis/GPClosingBalanceReport.aspx", prefix: "14-1" },
    { id: "s2", label: "House Tax DCB", targetUrl: "/epmis/allgpdata.jsp", prefix: "DCB" },
  ]);
  const [editingMixId, setEditingMixId] = useState<string | null>(null);
  const [testingMixResult, setTestingMixResult] = useState<{
    recipeTitle: string;
    elapsedMs: number;
    isSimulatedPreview?: boolean;
    columns: string[];
    rows: Record<string, any>[];
  } | null>(null);
  const [isTestingMix, setIsTestingMix] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [category, setCategory] = useState<PortalLinkCategory>("report");
  const [roles, setRoles] = useState<PortalRole[]>(["gp"]);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | PortalRole>("all");

  // Live Configurable Test User Password State (Under Construction Gate)
  const [testPassEnabled, setTestPassEnabled] = useState(true);
  const [hasTestPasscode, setHasTestPasscode] = useState(true);
  const [isDefaultPasscode, setIsDefaultPasscode] = useState(true);
  const [newTestPasscode, setNewTestPasscode] = useState("");
  const [showTestPasscode, setShowTestPasscode] = useState(false);
  const [isSavingPasscode, setIsSavingPasscode] = useState(false);
  const [passcodeNotice, setPasscodeNotice] = useState("");
  const [userPasscodes, setUserPasscodes] = useState<{ id: string; label: string; active: boolean; updatedAt: number }[]>([]);
  const [newPersonLabel, setNewPersonLabel] = useState("");
  const [newPersonPassword, setNewPersonPassword] = useState("");

  // Chrome-Style Multi-Tab Live Browser State (Starts Clean & Empty)
  const [tabs, setTabs] = useState<BrowserTab[]>(() => [makeBlankTab(1)]);
  const [activeTabId, setActiveTabId] = useState<string>(() => "");
  const [browserEngine, setBrowserEngine] = useState<"chrome" | "firefox">("chrome");
  const [newTabSearch, setNewTabSearch] = useState("");
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);

  const currentTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  useEffect(() => {
    loadCustomPortalLinks().then((res) => {
      setLinks(res);
      setLoading(false);
    });
    const unsub = subscribePortalRoleConfig((cfg) => setRoleConfig(cfg));
    authFetch("/api/admin/online-portal-passcode")
      .then((r) => r.json())
      .then((data) => {
        if (data?.success) {
          setTestPassEnabled(Boolean(data.enabled));
          setHasTestPasscode(Boolean(data.hasPasscode));
          setIsDefaultPasscode(Boolean(data.isDefaultPasscode));
          if (Array.isArray(data.userPasscodes)) setUserPasscodes(data.userPasscodes);
        }
      })
      .catch(() => {});
    return () => unsub();
  }, []);

  const applyPasscodeResponse = (data: any) => {
    setTestPassEnabled(Boolean(data.enabled));
    setHasTestPasscode(Boolean(data.hasPasscode));
    setIsDefaultPasscode(Boolean(data.isDefaultPasscode));
    if (Array.isArray(data.userPasscodes)) setUserPasscodes(data.userPasscodes);
  };

  const handleSaveTestPasscode = async (nextEnabledOverride?: boolean) => {
    setIsSavingPasscode(true);
    setPasscodeNotice("");
    const targetEnabled = nextEnabledOverride !== undefined ? nextEnabledOverride : testPassEnabled;
    try {
      const resp = await authFetch("/api/admin/online-portal-passcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passcode: newTestPasscode.trim() || undefined,
          enabled: targetEnabled,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data?.success) {
        applyPasscodeResponse(data);
        setNewTestPasscode("");
        const msg = data.message || "Master Test Password అప్‌డేట్ చేయబడింది!";
        setPasscodeNotice(msg);
        if (addToast) addToast(msg, "success");
      } else {
        const err = data?.error || "పాస్‌వర్డ్ సేవ్ విఫలమైంది";
        setPasscodeNotice(err);
        if (addToast) addToast(err, "error");
      }
    } catch {
      if (addToast) addToast("సర్వర్ కనెక్షన్ లోపం", "error");
    } finally {
      setIsSavingPasscode(false);
    }
  };

  const handleUserPasscodeAction = async (payload: {
    userPasscodeAction: "add" | "update" | "toggle" | "delete";
    userId?: string;
    label?: string;
    userPasscode?: string;
    active?: boolean;
  }) => {
    setIsSavingPasscode(true);
    setPasscodeNotice("");
    try {
      const resp = await authFetch("/api/admin/online-portal-passcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data?.success) {
        applyPasscodeResponse(data);
        if (payload.userPasscodeAction === "add") {
          setNewPersonLabel("");
          setNewPersonPassword("");
        }
        const msg = data.message || "యూజర్ పాస్‌వర్డ్ అప్‌డేట్ అయింది!";
        setPasscodeNotice(msg);
        if (addToast) addToast(msg, "success");
      } else {
        const err = data?.error || "యూజర్ పాస్‌వర్డ్ మార్పు విఫలమైంది";
        setPasscodeNotice(err);
        if (addToast) addToast(err, "error");
      }
    } catch {
      if (addToast) addToast("సర్వర్ కనెక్షన్ లోపం", "error");
    } finally {
      setIsSavingPasscode(false);
    }
  };

  const handleToggleRoleReport = (role: ConfigPortalRole, reportId: PortalReportId) => {
    setRoleConfig((prev) => {
      const currentList = prev.roleReports[role] || [];
      const exists = currentList.includes(reportId);
      if (exists && currentList.length <= 1) {
        if (addToast) addToast("కనీసం ఒక్క రిపోర్ట్ అయినా తప్పనిసరిగా ఉండాలి.", "error");
        return prev;
      }
      const nextList = exists ? currentList.filter((id) => id !== reportId) : [...currentList, reportId];
      const nextDefault = nextList.includes(prev.defaultReportByRole[role])
        ? prev.defaultReportByRole[role]
        : nextList[0];
      return {
        ...prev,
        roleReports: {
          ...prev.roleReports,
          [role]: nextList,
        },
        defaultReportByRole: {
          ...prev.defaultReportByRole,
          [role]: nextDefault,
        },
      };
    });
  };

  const handleSaveRoleConfig = async () => {
    setIsSavingConfig(true);
    setConfigSavedNotice("");
    try {
      const saved = await savePortalRoleConfig(roleConfig);
      setRoleConfig(saved);
      notifyPortalConfigUpdated();
      const msg = "PS / MPO / DLPO / DPO Role Reports సెట్టింగ్స్ సేవ్ అయ్యాయి!";
      setConfigSavedNotice(msg);
      if (addToast) addToast(msg, "success");
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleSaveMixRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    const validSources = mixSources.filter((s) => s.label.trim() && s.targetUrl.trim());
    if (!mixTitle.trim() || validSources.length < 2) {
      if (addToast) addToast("టైటిల్ మరియు కనీసం 2 రిపోర్ట్ URL సోర్స్‌లు ఇవ్వండి.", "error");
      return;
    }
    const nextRecipe: RobotMixRecipe = {
      id: editingMixId || `mix_${Date.now()}`,
      title: mixTitle.trim(),
      subtitle: mixSubtitle.trim(),
      roles: mixRoles.length > 0 ? mixRoles : ["mandal", "dlpo", "district"],
      mergeMode: mixMergeMode,
      joinKeyHint: mixJoinKeyHint.trim() || "GP Name",
      includeSummaryRow: true,
      sources: validSources.map((s, idx) => ({
        ...s,
        id: s.id || `src_${idx}`,
        label: s.label.trim(),
        targetUrl: s.targetUrl.trim(),
        prefix: (s.prefix || s.label).trim(),
      })),
      createdAt: Date.now(),
    };
    const nextRecipes = editingMixId
      ? roleConfig.robotMixRecipes.map((r) => (r.id === editingMixId ? nextRecipe : r))
      : [nextRecipe, ...(roleConfig.robotMixRecipes || [])];
    const nextCfg = { ...roleConfig, robotMixRecipes: nextRecipes };
    setRoleConfig(nextCfg);
    await savePortalRoleConfig(nextCfg);
    notifyPortalConfigUpdated();
    setEditingMixId(null);
    setMixTitle("");
    setMixSubtitle("");
    if (addToast) addToast("Robot Mix Recipe సేవ్ చేయబడింది!", "success");
  };

  const handleDeleteMixRecipe = async (id: string) => {
    const nextCfg = {
      ...roleConfig,
      robotMixRecipes: (roleConfig.robotMixRecipes || []).filter((r) => r.id !== id),
    };
    setRoleConfig(nextCfg);
    await savePortalRoleConfig(nextCfg);
    notifyPortalConfigUpdated();
    if (addToast) addToast("Recipe తొలగించబడింది.", "info");
  };

  const handleTestRobotMixRecipe = async (recipe: RobotMixRecipe) => {
    setIsTestingMix(true);
    setTestingMixResult(null);
    try {
      const resp = await authFetch("/api/epanchayat/robot-mix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sources: recipe.sources,
          mergeMode: recipe.mergeMode,
          joinKeyHint: recipe.joinKeyHint || "GP Name",
          includeSummaryRow: recipe.includeSummaryRow !== false,
        }),
      });
      const data = await resp.json();
      if (data?.success) {
        setTestingMixResult({
          recipeTitle: recipe.title,
          elapsedMs: data.elapsedMs || 0,
          isSimulatedPreview: data.isSimulatedPreview,
          columns: data.columns || [],
          rows: data.rows || [],
        });
        if (addToast) addToast(`Robot Merge పూర్తి (${data.elapsedMs}ms)`, "success");
      } else if (addToast) {
        addToast(data?.error || "Test failed", "error");
      }
    } catch (err: any) {
      if (addToast) addToast(err?.message || "Server error", "error");
    } finally {
      setIsTestingMix(false);
    }
  };

  const toggleRole = (role: PortalRole) => {
    setRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const resolveFullUrl = (raw: string) => {
    const t = raw.trim();
    if (!t) return "";
    if (t.startsWith("http://") || t.startsWith("https://")) return t;
    if (t.startsWith("/")) return `https://epanchayat.telangana.gov.in${t}`;
    // If it looks like a domain (has dot, no spaces), open as URL; otherwise run web search!
    if (/^[^\s]+\.[a-z]{2,}(\/.*)?$/i.test(t)) return `https://${t}`;
    return `https://www.bing.com/search?q=${encodeURIComponent(t)}`;
  };

  const getTabLabel = (url: string) => {
    try {
      const u = new URL(url);
      return u.hostname.replace(/^www\./, "");
    } catch {
      return "Page";
    }
  };

  const handleRunInBrowser = (rawUrl: string) => {
    const full = resolveFullUrl(rawUrl);
    if (!full) return;
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== currentTab.id) return t;
        const nextHistory = [...t.history.slice(0, t.historyIndex + 1), full];
        return {
          ...t,
          title: getTabLabel(full),
          urlInput: full,
          activeUrl: full,
          history: nextHistory,
          historyIndex: nextHistory.length - 1,
          refreshKey: t.refreshKey + 1,
        };
      })
    );
  };

  const handleGoBack = () => {
    if (currentTab.historyIndex <= 0) return;
    const prevIdx = currentTab.historyIndex - 1;
    const prevUrl = currentTab.history[prevIdx];
    setTabs((prev) =>
      prev.map((t) =>
        t.id === currentTab.id
          ? { ...t, urlInput: prevUrl, activeUrl: prevUrl, title: getTabLabel(prevUrl), historyIndex: prevIdx, refreshKey: t.refreshKey + 1 }
          : t
      )
    );
  };

  const handleGoForward = () => {
    if (currentTab.historyIndex >= currentTab.history.length - 1) return;
    const nextIdx = currentTab.historyIndex + 1;
    const nextUrl = currentTab.history[nextIdx];
    setTabs((prev) =>
      prev.map((t) =>
        t.id === currentTab.id
          ? { ...t, urlInput: nextUrl, activeUrl: nextUrl, title: getTabLabel(nextUrl), historyIndex: nextIdx, refreshKey: t.refreshKey + 1 }
          : t
      )
    );
  };

  const handleGoHome = () => {
    setTabs((prev) =>
      prev.map((t) =>
        t.id === currentTab.id ? { ...t, title: "New Tab", urlInput: "", activeUrl: "" } : t
      )
    );
  };

  const handleAddTab = () => {
    const newTab = makeBlankTab(tabs.length + 1);
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
  };

  const handleCloseTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (tabs.length === 1) {
      const fresh = makeBlankTab(1);
      setTabs([fresh]);
      setActiveTabId(fresh.id);
      return;
    }
    const idx = tabs.findIndex((t) => t.id === id);
    const remaining = tabs.filter((t) => t.id !== id);
    setTabs(remaining);
    if (currentTab.id === id) {
      const next = remaining[Math.max(0, idx - 1)];
      setActiveTabId(next.id);
    }
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !targetUrl.trim()) {
      setErrorMsg("దయచేసి Title మరియు e-Panchayat Link తప్పనిసరిగా ఎంటర్ చేయండి.");
      return;
    }
    if (roles.length === 0) {
      setErrorMsg("కనీసం ఒక్క Role (PS / MPO / DPO) అయినా ఎంచుకోండి.");
      return;
    }
    setErrorMsg("");
    setIsSaving(true);

    if (editingId) {
      const updatedItem: PortalCustomLink = {
        id: editingId,
        title: title.trim(),
        subtitle: subtitle.trim(),
        targetUrl: targetUrl.trim(),
        category,
        roles,
        createdAt: Date.now(),
      };
      const updatedList = links.map((l) => (l.id === editingId ? updatedItem : l));
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(updatedList));
      setLinks(updatedList);
      notifyPortalConfigUpdated();
      if (!editingId.startsWith("local_")) {
        try {
          await updateDoc(doc(db, COLLECTION_NAME, editingId), {
            title: updatedItem.title,
            subtitle: updatedItem.subtitle,
            targetUrl: updatedItem.targetUrl,
            category: updatedItem.category,
            roles: updatedItem.roles,
          });
        } catch {
          // keep local update
        }
      }
      setEditingId(null);
      setTitle("");
      setSubtitle("");
      setTargetUrl("");
      setIsSaving(false);
      return;
    }

    const newItem: Omit<PortalCustomLink, "id"> = {
      title: title.trim(),
      subtitle: subtitle.trim(),
      targetUrl: targetUrl.trim(),
      category,
      roles,
      createdAt: Date.now(),
    };
    try {
      const ref = await addDoc(collection(db, COLLECTION_NAME), newItem);
      const updated = [{ id: ref.id, ...newItem }, ...links];
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(updated));
      setLinks(updated);
      notifyPortalConfigUpdated();
      setTitle("");
      setSubtitle("");
      setTargetUrl("");
    } catch {
      const localId = `local_${Date.now()}`;
      const updated = [{ id: localId, ...newItem }, ...links];
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(updated));
      setLinks(updated);
      notifyPortalConfigUpdated();
      setTitle("");
      setSubtitle("");
      setTargetUrl("");
    } finally {
      setIsSaving(false);
    }
  };

  const handleStartEdit = (item: PortalCustomLink) => {
    setEditingId(item.id);
    setTitle(item.title);
    setSubtitle(item.subtitle || "");
    setTargetUrl(item.targetUrl);
    setCategory(item.category);
    setRoles(item.roles);
    handleRunInBrowser(item.targetUrl);
  };

  const handleDeleteLink = async (id: string) => {
    if (editingId === id) {
      setEditingId(null);
      setTitle("");
      setSubtitle("");
      setTargetUrl("");
    }
    const updated = links.filter((l) => l.id !== id);
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(updated));
    setLinks(updated);
    notifyPortalConfigUpdated();
    if (!id.startsWith("local_")) {
      try {
        await deleteDoc(doc(db, COLLECTION_NAME, id));
      } catch {
        // ignore
      }
    }
  };

  const filteredLinks = roleFilter === "all" ? links : links.filter((l) => l.roles.includes(roleFilter));

  return (
    <div className="space-y-6 pb-16">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-md">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/30">
            <Globe size={22} className="text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-black">
                Online Reporting Portal — Admin Console (`/online_portal` Integrated)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-[10px] font-black text-indigo-200">
                {roleConfig.portalMode === "auto"
                  ? "Mode 1: Auto Role Detection"
                  : "Mode 2: Admin Selected Reports"}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              పంచాయతీ కార్యదర్శి (PS) మరియు మండల పంచాయతీ అధికారి (MPO) లకు రిపోర్ట్స్ & కస్టమ్ లింకులు ఇక్కడే సెట్ చేయండి మరియు లైవ్ పోర్టల్ నడపండి.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={onOpenPortal}
            className="px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-2 cursor-pointer"
          >
            <ExternalLink size={14} />
            <span>Open Full-Page `/online_portal`</span>
          </button>
        </div>
      </div>

      {/* Admin Workspace Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAdminViewMode("portal")}
            className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
              adminViewMode === "portal"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Monitor size={15} className={adminViewMode === "portal" ? "text-emerald-400" : ""} />
            <span>Live `/online_portal` Console</span>
          </button>
          <button
            type="button"
            onClick={() => setAdminViewMode("role_setup")}
            className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
              adminViewMode === "role_setup"
                ? "bg-indigo-700 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Sliders size={15} />
            <span>PS / MPO / DLPO / DPO Role Setup</span>
          </button>
          <button
            type="button"
            onClick={() => setAdminViewMode("robot_mix")}
            className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
              adminViewMode === "robot_mix"
                ? "bg-amber-500 text-slate-950 shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Sparkles size={15} />
            <span>Robot Mix Recipes ({roleConfig.robotMixRecipes?.length || 0})</span>
          </button>
          <button
            type="button"
            onClick={() => setAdminViewMode("links_browser")}
            className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
              adminViewMode === "links_browser"
                ? "bg-emerald-700 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Link2 size={15} />
            <span>Custom Links & Admin Browser ({links.length})</span>
          </button>
        </div>

        {/* Quick Preview Role Bar */}
        <div className="flex items-center gap-1.5 px-2 flex-wrap">
          <span className="text-[11px] font-bold text-slate-500">Preview As:</span>
          {(["gp", "mandal", "dlpo", "district"] as ConfigPortalRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setPreviewRole(r);
                if (adminViewMode !== "portal") setAdminViewMode("portal");
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-all ${
                previewRole === r
                  ? "bg-amber-400 text-slate-950"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {PORTAL_ROLE_LABELS[r].short}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW 1: EMBEDDED LIVE /online_portal CONSOLE INSIDE ADMIN PANEL */}
      {adminViewMode === "portal" && (
        <div className="bg-slate-50/70 border border-slate-200 rounded-3xl p-4 sm:p-5">
          <Suspense
            fallback={
              <div className="p-10 text-center text-xs font-bold text-slate-500">
                Loading `/online_portal` Console inside Admin Panel...
              </div>
            }
          >
            <LazyOnlinePortalSuite
              embeddedInAdmin
              isSuperAdmin
              userProfile={userProfile}
              addToast={addToast}
              initialPreviewRole={previewRole}
              onBackToHome={onOpenPortal}
            />
          </Suspense>
        </div>
      )}

      {/* VIEW 2: PS / MPO / DPO TWO-MODE ROLE & REPORTS CONFIGURATOR */}
      {adminViewMode === "role_setup" && (
        <div className="space-y-6">
          {/* Two Working Modes Selector */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Sparkles size={18} className="text-indigo-600" />
                  <span>రెండు విధాల పోర్టల్ మోడ్స్ (Two Modes of Role Reporting)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  లాగిన్ అయిన అధికారి హోదా ఆధారంగా లేదా అడ్మిన్ సెలెక్ట్ చేసిన రిపోర్ట్స్ & లింక్స్ ఆధారంగా పోర్టల్ ఎలా ఓపెన్ కావాలో ఎంచుకోండి.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveRoleConfig}
                disabled={isSavingConfig}
                className="px-5 py-2.5 rounded-2xl bg-indigo-700 hover:bg-indigo-600 text-white font-black text-xs flex items-center gap-2 cursor-pointer disabled:opacity-60 shrink-0 shadow-sm"
              >
                <Save size={15} />
                <span>{isSavingConfig ? "Saving..." : "Save Role Settings"}</span>
              </button>
            </div>

            {configSavedNotice && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                ✅ {configSavedNotice}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  id: "auto" as PortalConfigMode,
                  title: "విధానం 1: వెబ్‌సైట్ హోదా ఆధారిత మోడ్ (Auto Designation)",
                  sub: "Website User Profile (PS / MPO / DPO) & e-Panchayat Login ID ద్వారా హోదా గుర్తించి, ఆ హోదాకు సెట్ చేసిన రిపోర్ట్స్ & కస్టమ్ లింక్స్ ఆటోమేటిక్‌గా ఓపెన్ అవుతాయి.",
                },
                {
                  id: "custom" as PortalConfigMode,
                  title: "విధానం 2: అడ్మిన్ సెలెక్ట్ చేసిన రిపోర్ట్స్ & లింక్స్ మాత్రమే (Admin Curated)",
                  sub: "కింద మీరు PS మరియు MPO లకు టిక్ చేసిన రిపోర్ట్ ట్యాబ్స్ & మీరు ఆడ్ చేసిన కస్టమ్ e-Panchayat లింకులు మాత్రమే కనిపిస్తాయి మరియు అవే ప్రారంభమవుతాయి.",
                },
              ].map((modeOpt) => {
                const active = roleConfig.portalMode === modeOpt.id;
                return (
                  <button
                    key={modeOpt.id}
                    type="button"
                    onClick={() => setRoleConfig((prev) => ({ ...prev, portalMode: modeOpt.id }))}
                    className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      active
                        ? "border-indigo-600 bg-indigo-50/70 shadow-xs"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-black text-slate-900">{modeOpt.title}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                          active ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {active ? "ACTIVE" : "SELECT"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">{modeOpt.sub}</p>
                  </button>
                );
              })}
            </div>

            {/* Public Officer Access Toggle */}
            <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
              <div>
                <div className="text-xs font-black text-slate-900">
                  వెబ్‌సైట్‌లో లాగిన్ అయిన PS / MPO / DPO అధికారులకు `/online_portal` డైరెక్ట్ యాక్సెస్ ఇవ్వండి
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  ఆన్ చేస్తే లాగిన్ అయిన యూజర్లు వారి ప్రొఫైల్ హోదా (Designation) ప్రకారం తమ రోల్ రిపోర్ట్లను `/online_portal` లో చూడగలరు. ఆఫ్ చేస్తే Admin మాత్రమే చూడగలరు.
                </div>
              </div>
              <input
                type="checkbox"
                checked={roleConfig.publicOfficerAccess}
                onChange={(e) =>
                  setRoleConfig((prev) => ({ ...prev, publicOfficerAccess: e.target.checked }))
                }
                className="w-5 h-5 accent-indigo-600 cursor-pointer shrink-0"
              />
            </label>

            {/* Test Users Live Configurable Passwords Box (Master + Per-User) */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs sm:text-sm font-black text-amber-950 flex items-center gap-2">
                    <KeyRound size={16} className="text-amber-700" />
                    <span>Test Users &amp; Admin Unlock Passwords (`/online_portal` Under Construction)</span>
                  </h4>
                  <p className="text-[11px] text-amber-800/80 mt-0.5">
                    డిఫాల్ట్ Master పాస్‌వర్డ్‌ను మరియు ఎవరిదైనా వ్యక్తిగత Test User పాస్‌వర్డ్‌ను ఇక్కడే ఆన్‌లైన్‌లో మార్చుకోవచ్చు లేదా ఆఫ్ చేయవచ్చు.
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  {isDefaultPasscode && testPassEnabled && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-200 text-amber-950">
                      Default Active (Change Now)
                    </span>
                  )}
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      testPassEnabled && hasTestPasscode
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {testPassEnabled && hasTestPasscode ? "🟢 Master Active" : "⚪ Master Off"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-6 relative">
                  <input
                    type={showTestPasscode ? "text" : "password"}
                    value={newTestPasscode}
                    onChange={(e) => setNewTestPasscode(e.target.value)}
                    placeholder={isDefaultPasscode ? "కొత్త Master పాస్‌వర్డ్ సెట్ చేసి డిఫాల్ట్ మార్చండి" : "కొత్త Master పాస్‌వర్డ్ (మార్చాలంటే టైప్ చేయండి)"}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white border border-amber-300 text-xs font-bold text-slate-900 outline-none focus:border-amber-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowTestPasscode((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 cursor-pointer"
                    aria-label="Toggle passcode visibility"
                  >
                    {showTestPasscode ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                <label className="md:col-span-3 flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer bg-white px-3 py-2.5 rounded-xl border border-amber-200">
                  <input
                    type="checkbox"
                    checked={testPassEnabled}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setTestPassEnabled(next);
                      if (!next || hasTestPasscode || newTestPasscode.trim()) {
                        handleSaveTestPasscode(next);
                      }
                    }}
                    className="w-4 h-4 accent-amber-600 cursor-pointer"
                  />
                  <span>Master Gate On</span>
                </label>

                <button
                  type="button"
                  onClick={() => handleSaveTestPasscode(newTestPasscode.trim() ? true : testPassEnabled)}
                  disabled={isSavingPasscode}
                  className="md:col-span-3 py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-black text-xs cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
                >
                  <Save size={14} />
                  <span>{isSavingPasscode ? "Updating..." : "Update Master Password"}</span>
                </button>
              </div>

              {/* Per-User Individual Test Passwords */}
              <div className="pt-3 border-t border-amber-200/80 space-y-3">
                <div className="text-[11px] font-black text-amber-950 flex items-center gap-1.5">
                  <Users size={14} className="text-amber-700" />
                  <span>వ్యక్తిగత Test Users పాస్‌వర్డ్‌లు (ఎవరి కోసం అయినా వేర్వేరు పాస్‌వర్డ్ ఇవ్వండి/మార్చండి)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    value={newPersonLabel}
                    onChange={(e) => setNewPersonLabel(e.target.value)}
                    placeholder="పేరు / హోదా (ఉదా: Raju MPO, Test User 1)"
                    className="md:col-span-5 px-3 py-2 rounded-xl bg-white border border-amber-300 text-xs font-bold text-slate-900 outline-none focus:border-amber-600"
                  />
                  <input
                    type="text"
                    value={newPersonPassword}
                    onChange={(e) => setNewPersonPassword(e.target.value)}
                    placeholder="వారి కోసం పాస్‌వర్డ్ (min 4 chars)"
                    className="md:col-span-4 px-3 py-2 rounded-xl bg-white border border-amber-300 text-xs font-bold text-slate-900 outline-none focus:border-amber-600"
                  />
                  <button
                    type="button"
                    disabled={isSavingPasscode || !newPersonLabel.trim() || newPersonPassword.trim().length < 4}
                    onClick={() =>
                      handleUserPasscodeAction({
                        userPasscodeAction: "add",
                        label: newPersonLabel.trim(),
                        userPasscode: newPersonPassword.trim(),
                      })
                    }
                    className="md:col-span-3 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Plus size={14} />
                    <span>Add User Password</span>
                  </button>
                </div>

                {userPasscodes.length > 0 && (
                  <div className="space-y-2">
                    {userPasscodes.map((up) => (
                      <div
                        key={up.id}
                        className="flex flex-wrap items-center justify-between gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-amber-200"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`w-2 h-2 rounded-full ${up.active ? "bg-emerald-500" : "bg-slate-300"}`} />
                          <span className="text-xs font-black text-slate-900 truncate">{up.label}</span>
                          <span className="text-[10px] font-bold text-slate-400">
                            {up.active ? "(Active)" : "(Paused)"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              const nextPass = window.prompt(`${up.label} కోసం కొత్త పాస్‌వర్డ్ ఎంటర్ చేయండి (min 4 chars):`);
                              if (nextPass && nextPass.trim().length >= 4) {
                                handleUserPasscodeAction({
                                  userPasscodeAction: "update",
                                  userId: up.id,
                                  userPasscode: nextPass.trim(),
                                  active: true,
                                });
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-black cursor-pointer"
                          >
                            Change Password
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleUserPasscodeAction({
                                userPasscodeAction: "toggle",
                                userId: up.id,
                                active: !up.active,
                              })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                              up.active
                                ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                                : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                            }`}
                          >
                            {up.active ? "Pause" : "Enable"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleUserPasscodeAction({
                                userPasscodeAction: "delete",
                                userId: up.id,
                              })
                            }
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                            aria-label="Delete user passcode"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {passcodeNotice && (
                <p className="text-[11px] font-bold text-emerald-800 bg-emerald-100/70 px-3 py-1.5 rounded-xl">
                  {passcodeNotice}
                </p>
              )}
            </div>
          </div>

          {/* Per-Role Report Checkboxes (PS vs MPO vs DLPO vs DPO) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {(["gp", "mandal", "dlpo", "district"] as ConfigPortalRole[]).map((role) => {
              const roleMeta = PORTAL_ROLE_LABELS[role];
              const enabledReports = roleConfig.roleReports[role] || [];
              const customCountForRole = links.filter((l) => l.roles.includes(role)).length;
              return (
                <div
                  key={role}
                  className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                      <div>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            role === "gp"
                              ? "bg-emerald-100 text-emerald-800"
                              : role === "mandal"
                                ? "bg-blue-100 text-blue-800"
                                : role === "dlpo"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-purple-100 text-purple-800"
                          }`}
                        >
                          <Users size={11} />
                          <span>{roleMeta.short}</span>
                        </span>
                        <h4 className="text-sm font-black text-slate-900 mt-1.5">{roleMeta.te}</h4>
                        <p className="text-[11px] text-slate-500">{roleMeta.en}</p>
                      </div>
                      <span className="text-[11px] font-black px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700">
                        {enabledReports.length}/{PORTAL_REPORT_MODULES.length} Tabs
                      </span>
                    </div>

                    {/* Default Opening Report */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        ఓపెన్ కాగానే రావాల్సిన డిఫాల్ట్ రిపోర్ట్ (Default Report)
                      </label>
                      <select
                        value={roleConfig.defaultReportByRole[role]}
                        onChange={(e) =>
                          setRoleConfig((prev) => ({
                            ...prev,
                            defaultReportByRole: {
                              ...prev.defaultReportByRole,
                              [role]: e.target.value as PortalReportId,
                            },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-900 outline-none focus:border-indigo-500"
                      >
                        {PORTAL_REPORT_MODULES.filter((m) => enabledReports.includes(m.id)).map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.labelTe} ({m.labelEn})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Checkboxes for Built-in Modules */}
                    <div className="space-y-2">
                      <div className="text-[11px] font-black text-slate-500 uppercase tracking-wide">
                        అనుమతించబడిన రిపోర్ట్స్ (Enabled Modules)
                      </div>
                      {PORTAL_REPORT_MODULES.map((mod) => {
                        const checked = enabledReports.includes(mod.id);
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            onClick={() => handleToggleRoleReport(role, mod.id)}
                            className={`w-full text-left p-2.5 rounded-2xl border flex items-start gap-2.5 transition-all cursor-pointer ${
                              checked
                                ? "bg-indigo-50/60 border-indigo-200 text-slate-900"
                                : "bg-slate-50/50 border-slate-200 text-slate-400 hover:text-slate-600"
                            }`}
                          >
                            {checked ? (
                              <CheckSquare size={16} className="text-indigo-600 shrink-0 mt-0.5" />
                            ) : (
                              <Square size={16} className="text-slate-400 shrink-0 mt-0.5" />
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate">{mod.labelTe}</div>
                              <div className="text-[10px] text-slate-500 truncate">{mod.descriptionTe}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-600">
                      Custom Links: <strong className="text-emerald-700">{customCountForRole}</strong>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setRoleFilter(role);
                          setRoles([role]);
                          setAdminViewMode("links_browser");
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer"
                      >
                        + Links
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewRole(role);
                          setAdminViewMode("portal");
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Preview →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2B: ROBOT MIX RECIPES FOR MPO / DLPO / DPO */}
      {adminViewMode === "robot_mix" && (
        <div className="space-y-6">
          <form onSubmit={handleSaveMixRecipe} className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Sparkles size={18} className="text-amber-500" />
                  <span>{editingMixId ? "Robot Mix Recipe మార్చండి" : "కొత్త Zero-Offline Robot Mix Recipe జోడించండి"}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  ఆఫీసర్ కంప్యూటర్‌లో షీట్స్ డౌన్‌లోడ్ చేయాల్సిన అవసరం లేకుండా, రోబో ఒకేసారి 2–5 లైవ్ e-Panchayat లింక్‌ల నుండి డేటా లాగి సెకన్లలో మిక్స్ చేసి Output ఇస్తుంది.
                </p>
              </div>
              {editingMixId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingMixId(null);
                    setMixTitle("");
                    setMixSubtitle("");
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                value={mixTitle}
                onChange={(e) => setMixTitle(e.target.value)}
                placeholder="Recipe Title (ఉదా: MPO DCB + DSR + 14-1 Master)"
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold outline-none focus:border-amber-500"
              />
              <input
                type="text"
                value={mixSubtitle}
                onChange={(e) => setMixSubtitle(e.target.value)}
                placeholder="చిన్న వివరణ (Optional)"
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs outline-none focus:border-amber-500"
              />
              <select
                value={mixMergeMode}
                onChange={(e) => setMixMergeMode(e.target.value as RobotMixMergeMode)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold outline-none focus:border-amber-500"
              >
                <option value="join_key">Key Column Join / Mix (పక్కపక్కన కలపడం - GP/Mandal wise)</option>
                <option value="append_consolidate">Multi-Sheet Consolidation (అన్ని షీట్లు కిందకు + Mandal Abstract)</option>
              </select>
              <input
                type="text"
                value={mixJoinKeyHint}
                onChange={(e) => setMixJoinKeyHint(e.target.value)}
                placeholder="Common Key Column (ఉదా: GP Name లేదా Mandal)"
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-600">ఏ హోదా అధికారులకు ఇవ్వాలి:</span>
              {(["gp", "mandal", "dlpo", "district"] as ConfigPortalRole[]).map((role) => (
                <label
                  key={role}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer flex items-center gap-1.5 ${
                    mixRoles.includes(role)
                      ? "bg-amber-50 border-amber-400 text-amber-950"
                      : "bg-white border-slate-200 text-slate-600"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={mixRoles.includes(role)}
                    onChange={() =>
                      setMixRoles((prev) =>
                        prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
                      )
                    }
                    className="accent-amber-600"
                  />
                  <span>{PORTAL_ROLE_LABELS[role].short}</span>
                </label>
              ))}
            </div>

            {/* Dynamic Source URLs List */}
            <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-800">
                  లైవ్ e-Panchayat సోర్స్ లింక్స్ ({mixSources.length}) — రోబో వీటిని Parallel గా మిక్స్ చేస్తుంది:
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setMixSources((prev) => [
                      ...prev,
                      { id: `s_${Date.now()}`, label: "", targetUrl: "", prefix: "" },
                    ])
                  }
                  className="px-3 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={12} />
                  <span>Add Report URL</span>
                </button>
              </div>
              {mixSources.map((src, idx) => (
                <div key={src.id || idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={src.label}
                    onChange={(e) =>
                      setMixSources((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                      )
                    }
                    placeholder={`Sheet ${idx + 1} Label (ఉదా: House Tax DCB)`}
                    className="md:col-span-3 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold outline-none"
                  />
                  <input
                    type="text"
                    value={src.targetUrl}
                    onChange={(e) =>
                      setMixSources((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, targetUrl: e.target.value } : item))
                      )
                    }
                    placeholder="e-Panchayat Report Path / URL (/epmis/... లేదా https://...)"
                    className="md:col-span-6 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono outline-none"
                  />
                  <input
                    type="text"
                    value={src.prefix || ""}
                    onChange={(e) =>
                      setMixSources((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, prefix: e.target.value } : item))
                      )
                    }
                    placeholder="Column Prefix"
                    className="md:col-span-2 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs outline-none"
                  />
                  <button
                    type="button"
                    disabled={mixSources.length <= 2}
                    onClick={() => setMixSources((prev) => prev.filter((_, i) => i !== idx))}
                    className="md:col-span-1 p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 disabled:opacity-30 cursor-pointer flex justify-center"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black flex items-center gap-2 cursor-pointer"
            >
              <Save size={14} />
              <span>{editingMixId ? "Update Mix Recipe" : "Save Robot Mix Recipe"}</span>
            </button>
          </form>

          {/* Saved Robot Mix Recipes Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {(roleConfig.robotMixRecipes || []).map((recipe) => (
              <div key={recipe.id} className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
                        {recipe.mergeMode === "join_key" ? "Key Join Mix" : "Multi-Sheet Abstract"}
                      </span>
                      {recipe.roles.map((r) => (
                        <span key={r} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                          {PORTAL_ROLE_LABELS[r]?.short || r.toUpperCase()}
                        </span>
                      ))}
                    </div>
                    <h4 className="text-sm font-black text-slate-900 mt-1.5">{recipe.title}</h4>
                    {recipe.subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{recipe.subtitle}</p>}
                  </div>
                </div>

                <div className="space-y-1 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  {recipe.sources.map((s, idx) => (
                    <div key={s.id || idx} className="text-[11px] flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-800 truncate">{idx + 1}. {s.label}</span>
                      <span className="font-mono text-[10px] text-slate-500 truncate max-w-[55%]">{s.targetUrl}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isTestingMix}
                    onClick={() => handleTestRobotMixRecipe(recipe)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Play size={13} />
                    <span>{isTestingMix ? "Running Robot..." : "Test Robot Merge (<2s)"}</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMixId(recipe.id);
                        setMixTitle(recipe.title);
                        setMixSubtitle(recipe.subtitle || "");
                        setMixMergeMode(recipe.mergeMode);
                        setMixJoinKeyHint(recipe.joinKeyHint || "GP Name");
                        setMixRoles(recipe.roles);
                        setMixSources(recipe.sources);
                      }}
                      className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 cursor-pointer"
                      title="Edit Recipe"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMixRecipe(recipe.id)}
                      className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                      title="Delete Recipe"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {testingMixResult && (
            <div className="bg-white border-2 border-emerald-400 rounded-3xl p-5 shadow-md space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-black text-slate-900">
                    ⚡ Robot Merge Result: {testingMixResult.recipeTitle}
                  </h4>
                  <p className="text-[11px] text-slate-600">
                    Completed in <strong>{testingMixResult.elapsedMs} ms</strong> • {testingMixResult.rows.length} Rows × {testingMixResult.columns.length} Columns
                    {testingMixResult.isSimulatedPreview ? " (Preview Sample Data — Live Session URL Connected Ready)" : " (Live Portal Data)"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTestingMixResult(null)}
                  className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-[11px] text-left border-collapse">
                  <thead className="bg-slate-900 text-white">
                    <tr>
                      {testingMixResult.columns.map((c) => (
                        <th key={c} className="px-3 py-2 font-bold border-r border-slate-700 whitespace-nowrap">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {testingMixResult.rows.slice(0, 12).map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        {testingMixResult.columns.map((c) => (
                          <td key={c} className="px-3 py-2 border-r border-slate-200 whitespace-nowrap font-medium text-slate-800">
                            {String(row[c] ?? "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: CHROME-STYLE MULTI-TAB LIVE BROWSER & CUSTOM LINK MANAGER */}
      {adminViewMode === "links_browser" && (
      <>
      <div
        className={
          isBrowserFullscreen
            ? "fixed inset-0 z-50 bg-white flex flex-col overflow-hidden"
            : "bg-white border border-slate-300 rounded-3xl shadow-md overflow-hidden w-full"
        }
      >
        {/* Top Tab Strip (Chrome style) */}
        <div className="bg-slate-950 px-3 pt-2.5 flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = tab.id === currentTab.id;
            return (
              <div
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={`group flex items-center gap-2 px-3.5 py-2 rounded-t-xl text-xs font-bold cursor-pointer max-w-[200px] shrink-0 transition-colors ${
                  isActive
                    ? "bg-slate-800 text-white"
                    : "bg-slate-900/70 text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                }`}
              >
                <Globe size={12} className={isActive ? "text-emerald-400 shrink-0" : "text-slate-500 shrink-0"} />
                <span className="truncate">{tab.title}</span>
                <button
                  type="button"
                  onClick={(e) => handleCloseTab(tab.id, e)}
                  className="p-0.5 rounded-full hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
                  title="Close Tab"
                >
                  <X size={11} />
                </button>
              </div>
            );
          })}
          <button
            type="button"
            onClick={handleAddTab}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer ml-1 shrink-0"
            title="New Tab"
          >
            <Plus size={15} />
          </button>

          {/* Browser Engine Mode + Saved Links Dropdown */}
          <div className="ml-auto flex items-center gap-2 pb-1.5 pl-3 shrink-0">
            <select
              value={browserEngine}
              onChange={(e) => setBrowserEngine(e.target.value as "chrome" | "firefox")}
              className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-bold text-amber-300 outline-none cursor-pointer"
              title="Browser Mode"
            >
              <option value="chrome">🌐 Chrome Mode</option>
              <option value="firefox">🦊 Mozilla Firefox Mode</option>
            </select>
            <select
              value={currentTab.activeUrl}
              onChange={(e) => {
                if (e.target.value) handleRunInBrowser(e.target.value);
              }}
              className="w-44 sm:w-64 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-bold text-white outline-none focus:border-emerald-400 cursor-pointer"
            >
              <option value="">-- Saved Links ({links.length}) --</option>
              {links.map((l) => (
                <option key={l.id} value={resolveFullUrl(l.targetUrl)}>
                  [{l.category.toUpperCase()}] {l.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Navigation + Address Bar (Chrome style) */}
        <div className="bg-slate-800 px-3 py-2 flex flex-wrap items-center gap-2 border-b border-slate-700">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleGoBack}
              disabled={currentTab.historyIndex <= 0}
              className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-200 disabled:opacity-30 cursor-pointer"
              title="Back"
            >
              <ArrowLeft size={15} />
            </button>
            <button
              type="button"
              onClick={handleGoForward}
              disabled={currentTab.historyIndex >= currentTab.history.length - 1}
              className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-200 disabled:opacity-30 cursor-pointer"
              title="Forward"
            >
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={() =>
                setTabs((prev) =>
                  prev.map((t) => (t.id === currentTab.id ? { ...t, refreshKey: t.refreshKey + 1 } : t))
                )
              }
              disabled={!currentTab.activeUrl}
              className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-200 disabled:opacity-30 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw size={14} />
            </button>
            <button
              type="button"
              onClick={handleGoHome}
              className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-200 cursor-pointer"
              title="New Tab / Home"
            >
              <Home size={14} />
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleRunInBrowser(currentTab.urlInput);
            }}
            className="flex-1 flex items-center gap-2 min-w-[200px]"
          >
            <div className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-700 focus-within:border-emerald-400">
              <Lock size={12} className="text-emerald-400 shrink-0" />
              <input
                type="text"
                value={currentTab.urlInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setTabs((prev) =>
                    prev.map((t) => (t.id === currentTab.id ? { ...t, urlInput: val } : t))
                  );
                }}
                placeholder="Search or enter any URL (e.g. https://...)"
                className="w-full bg-transparent text-xs font-mono text-emerald-200 placeholder-slate-500 outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Play size={12} />
              <span>Go</span>
            </button>
          </form>

          <button
            type="button"
            onClick={() => setIsBrowserFullscreen((f) => !f)}
            className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-100 cursor-pointer shrink-0 flex items-center gap-1 text-[11px] font-bold px-2.5"
            title={isBrowserFullscreen ? "Exit Fullscreen" : "Full Screen"}
          >
            {isBrowserFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span className="hidden sm:inline">{isBrowserFullscreen ? "Exit" : "Full Screen"}</span>
          </button>

          {currentTab.activeUrl && (
            <a
              href={currentTab.activeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 shrink-0"
              title="Open in External Browser Tab"
            >
              <ExternalLink size={14} />
            </a>
          )}
        </div>

        {/* Viewport */}
        {currentTab.activeUrl ? (
          <div className={isBrowserFullscreen ? "flex-1 w-full overflow-auto bg-white" : "w-full overflow-auto bg-white"}>
            <iframe
              key={`${currentTab.id}-${currentTab.activeUrl}-${currentTab.refreshKey}-${browserEngine}`}
              src={`${EP_WORKER_BASE}/api/epanchayat/browse?url=${encodeURIComponent(currentTab.activeUrl)}&ua=${browserEngine}`}
              title="SuperAdmin Live Browser"
              className={isBrowserFullscreen ? "w-full h-full min-w-full border-0 bg-white block" : "w-full h-[78vh] min-w-full border-0 bg-white block"}
            />
          </div>
        ) : (
          <div className="h-[52vh] flex flex-col items-center justify-center text-center p-6 bg-white text-slate-700 space-y-5">
            <div className="space-y-1">
              <div className="text-3xl font-black tracking-tight">
                <span className="text-blue-600">E</span>
                <span className="text-rose-500">-</span>
                <span className="text-amber-500">B</span>
                <span className="text-blue-600">r</span>
                <span className="text-emerald-600">o</span>
                <span className="text-rose-500">w</span>
                <span className="text-blue-600">s</span>
                <span className="text-emerald-600">e</span>
                <span className="text-amber-500">r</span>
              </div>
              <div className="text-[11px] font-bold text-slate-400">
                {browserEngine === "chrome" ? "Chrome Mode" : "Mozilla Firefox Mode"} • Direct Search & URL Runner
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newTabSearch.trim()) {
                  handleRunInBrowser(newTabSearch);
                  setNewTabSearch("");
                }
              }}
              className="w-full max-w-lg flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-300 shadow-sm hover:shadow-md focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 bg-white transition-all"
            >
              <Globe size={16} className="text-slate-400 shrink-0" />
              <input
                type="text"
                value={newTabSearch}
                onChange={(e) => setNewTabSearch(e.target.value)}
                placeholder="Search web or type a URL..."
                className="flex-1 text-sm text-slate-800 outline-none bg-transparent"
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-black cursor-pointer shrink-0"
              >
                Search
              </button>
            </form>

            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <a
                href="https://www.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1"
              >
                <span>Open Google.com</span>
                <ExternalLink size={11} />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Link Card */}
      <form onSubmit={handleSaveLink} className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-black text-slate-900 flex items-center gap-2">
            {editingId ? <Pencil size={16} className="text-amber-600" /> : <Plus size={16} className="text-emerald-600" />}
            <span>{editingId ? "లింక్ Edit చేయండి" : "కొత్త e-Panchayat Report / Entry లింక్ జోడించండి"}</span>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setTitle("");
                setSubtitle("");
                setTargetUrl("");
              }}
              className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Title (పేరు) *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ఉదా: GM-R 14.1 బ్యాలెన్స్ నివేదిక"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 outline-none focus:border-emerald-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Subtitle / Note (వివరణ)</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="ఉదా: Thursday Weekly Balance Entry"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 outline-none focus:border-emerald-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">e-Panchayat Direct URL / Path *</label>
          <input
            type="text"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="https://epanchayat.telangana.gov.in/... లేదా /epmis/..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-xs text-slate-800 outline-none focus:border-emerald-600"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600">Type:</span>
            <button
              type="button"
              onClick={() => setCategory("report")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border ${
                category === "report"
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-slate-50 text-slate-700 border-slate-300"
              }`}
            >
              <FileText size={14} />
              <span>Report</span>
            </button>
            <button
              type="button"
              onClick={() => setCategory("entry")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border ${
                category === "entry"
                  ? "bg-amber-600 text-white border-amber-600"
                  : "bg-slate-50 text-slate-700 border-slate-300"
              }`}
            >
              <Edit3 size={14} />
              <span>Entry</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-600">ఎవరికి ఇవ్వాలి:</span>
            {[
              { id: "gp" as PortalRole, label: "PS (GP)" },
              { id: "mandal" as PortalRole, label: "MPO (Mandal)" },
              { id: "dlpo" as PortalRole, label: "DLPO (Divisional)" },
              { id: "district" as PortalRole, label: "DPO (District)" },
            ].map((r) => (
              <label
                key={r.id}
                className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer flex items-center gap-1.5 ${
                  roles.includes(r.id)
                    ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                    : "bg-slate-50 border-slate-300 text-slate-600"
                }`}
              >
                <input
                  type="checkbox"
                  checked={roles.includes(r.id)}
                  onChange={() => toggleRole(r.id)}
                  className="accent-emerald-600"
                />
                <span>{r.label}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs cursor-pointer disabled:opacity-60"
        >
          {isSaving ? "Saving..." : editingId ? "💾 Update Link" : "➕ Save Link to Portal"}
        </button>
      </form>

      {/* Saved Links List */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-black text-slate-900">
            సేవ్ చేసిన లింకులు ({filteredLinks.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all", label: "All" },
              { id: "gp", label: "PS (GP)" },
              { id: "mandal", label: "MPO" },
              { id: "dlpo", label: "DLPO" },
              { id: "district", label: "DPO" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setRoleFilter(f.id as any)}
                className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer border ${
                  roleFilter === f.id
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-slate-50 text-slate-600 border-slate-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-6 text-center text-xs text-slate-500">Loading saved links...</div>
        ) : filteredLinks.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
            ఈ విభాగంలో ఇంకా లింకులు లేవు. పై ఫారమ్ ద్వారా PS / MPO / DPO లకు లింకులు జోడించండి.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredLinks.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        item.category === "entry"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {item.category}
                    </span>
                    <span className="font-black text-xs text-slate-900 truncate">{item.title}</span>
                  </div>
                  {item.subtitle && <div className="text-[11px] text-slate-500">{item.subtitle}</div>}
                  <div className="text-[10px] font-mono text-slate-400 truncate flex items-center gap-1">
                    <Link2 size={10} />
                    <span>{item.targetUrl}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {item.roles.map((r) => (
                      <span
                        key={r}
                        className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold"
                      >
                        {r === "gp" ? "PS (GP)" : r === "mandal" ? "MPO" : "DPO"}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleRunInBrowser(item.targetUrl)}
                    className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                    title="Run in Live Browser"
                  >
                    <Play size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartEdit(item)}
                    className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 cursor-pointer"
                    title="Edit Link"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteLink(item.id)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                    title="Delete Link"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      </>
      )}
    </div>
  );
}
