import React, { useState } from "react";
import {
  CheckSquare,
  ExternalLink,
  KeyRound,
  Layers,
  Link2,
  Pencil,
  Plus,
  Save,
  Sliders,
  Square,
  Trash2,
  X,
} from "lucide-react";
import {
  OnlinePortalRoleConfig,
  PORTAL_REPORT_MODULES,
  PORTAL_ROLE_LABELS,
  PortalConfigMode,
  PortalCustomModule,
  PortalModuleColorTheme,
  PortalReportId,
  PortalRole,
  savePortalRoleConfig,
} from "../utils/portalRoleConfig";
import { useSiteLang, tx } from "../utils/i18n";

const MODULE_COLORS: Array<{ id: PortalModuleColorTheme; label: string; chip: string }> = [
  { id: "emerald", label: "Emerald", chip: "bg-emerald-600" },
  { id: "blue", label: "Blue", chip: "bg-blue-600" },
  { id: "indigo", label: "Indigo", chip: "bg-indigo-600" },
  { id: "amber", label: "Amber", chip: "bg-amber-500" },
  { id: "purple", label: "Purple", chip: "bg-purple-600" },
  { id: "cyan", label: "Cyan", chip: "bg-cyan-600" },
  { id: "rose", label: "Rose", chip: "bg-rose-600" },
];

interface PortalCustomModulesEditorProps {
  roleConfig: OnlinePortalRoleConfig;
  onConfigUpdated: (next: OnlinePortalRoleConfig) => void;
  addToast?: (message: string, type?: "success" | "error" | "info") => void;
}

export function PortalCustomModulesEditor({
  roleConfig,
  onConfigUpdated,
  addToast,
}: PortalCustomModulesEditorProps) {
  const { isEn } = useSiteLang();
  const [editingModId, setEditingModId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [descriptionTe, setDescriptionTe] = useState("");
  const [roles, setRoles] = useState<PortalRole[]>(["gp", "mandal", "dlpo", "district"]);
  const [colorTheme, setColorTheme] = useState<PortalModuleColorTheme>("indigo");
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingModId(null);
    setTitle("");
    setSubtitle("");
    setTargetUrl("");
    setDescriptionTe("");
    setRoles(["gp", "mandal", "dlpo", "district"]);
    setColorTheme("indigo");
  };

  const toggleRole = (r: PortalRole) => {
    setRoles((prev) => (prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]));
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      if (addToast) addToast(tx(isEn, "Please enter a Module / Report name.", "దయచేసి కొత్త Module / Report పేరు నమోదు చేయండి."), "error");
      return;
    }
    if (roles.length === 0) {
      if (addToast) addToast(tx(isEn, "Select at least one designation (PS / MPO / DLPO / DPO).", "కనీసం ఒక్క హోదా (PS / MPO / DLPO / DPO) సెలెక్ట్ చేయండి."), "error");
      return;
    }

    setSaving(true);
    try {
      const existing = roleConfig.customModules || [];
      const nextModules: PortalCustomModule[] = editingModId
        ? existing.map((m) =>
            m.id === editingModId
              ? {
                  ...m,
                  title: cleanTitle,
                  subtitle: subtitle.trim(),
                  targetUrl: targetUrl.trim(),
                  descriptionTe: descriptionTe.trim(),
                  roles,
                  colorTheme,
                }
              : m
          )
        : [
            ...existing,
            {
              id: `cmod_${Date.now()}`,
              title: cleanTitle,
              subtitle: subtitle.trim(),
              targetUrl: targetUrl.trim(),
              descriptionTe: descriptionTe.trim(),
              roles,
              colorTheme,
              active: true,
              createdAt: Date.now(),
            },
          ];

      const saved = await savePortalRoleConfig({
        ...roleConfig,
        customModules: nextModules,
      });
      onConfigUpdated(saved);
      window.dispatchEvent(new Event("ev-portal-config-updated"));
      resetForm();
      if (addToast) {
        addToast(
          editingModId
            ? tx(isEn, "Module / Report details updated!", "Module / Report వివరాలు అప్‌డేట్ అయ్యాయి!")
            : tx(isEn, "New Module / Report added successfully!", "కొత్త Module / Report విజయవంతంగా యాడ్ చేయబడింది!"),
          "success"
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (modId: string) => {
    const nextModules = (roleConfig.customModules || []).map((m) =>
      m.id === modId ? { ...m, active: !m.active } : m
    );
    const saved = await savePortalRoleConfig({ ...roleConfig, customModules: nextModules });
    onConfigUpdated(saved);
    window.dispatchEvent(new Event("ev-portal-config-updated"));
  };

  const handleDeleteModule = async (modId: string) => {
    const nextModules = (roleConfig.customModules || []).filter((m) => m.id !== modId);
    const saved = await savePortalRoleConfig({ ...roleConfig, customModules: nextModules });
    onConfigUpdated(saved);
    window.dispatchEvent(new Event("ev-portal-config-updated"));
    if (addToast) addToast(tx(isEn, "Custom Module removed.", "Custom Module తొలగించబడింది."), "info");
  };

  const startEdit = (m: PortalCustomModule) => {
    setEditingModId(m.id);
    setTitle(m.title);
    setSubtitle(m.subtitle || "");
    setTargetUrl(m.targetUrl || "");
    setDescriptionTe(m.descriptionTe || "");
    setRoles(m.roles.length > 0 ? m.roles : ["gp"]);
    setColorTheme(m.colorTheme || "indigo");
  };

  const customModules = roleConfig.customModules || [];

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSaveModule}
        className="p-4 sm:p-5 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h4 className="text-xs sm:text-sm font-black text-indigo-950 flex items-center gap-2">
            <Layers size={16} className="text-indigo-700" />
            <span>
              {editingModId
                ? tx(isEn, "Edit Module / Report", "Module / Report సవరించండి")
                : tx(isEn, "Add Custom Module / Report", "➕ కొత్త Custom Module / Report యాడ్ చేయండి")}
            </span>
          </h4>
          {editingModId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Module / Report Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={tx(isEn, "e.g., 15th FC Audit & Grants, GP Water Tax...", "ఉదా: 15th FC Audit & Grants, GP Water Tax...")}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-indigo-200 text-xs font-bold text-slate-900 outline-none focus:border-indigo-600"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {tx(isEn, "Short Subtitle", "చిన్న వివరణ (Subtitle)")}
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder={tx(isEn, "e.g., Live Utilization & Pending Report", "ఉదా: Live Utilization & Pending Report")}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-indigo-200 text-xs font-bold text-slate-900 outline-none focus:border-indigo-600"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {tx(isEn, "Target URL / e-Panchayat Report Path (Optional)", "Target URL / e-Panchayat Report Path (ఐచ్ఛికం)")}
            </label>
            <input
              type="text"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder={tx(isEn, "e.g., /epmis/GPClosingBalanceReport.aspx or https://...", "ఉదా: /epmis/GPClosingBalanceReport.aspx లేదా https://...")}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-indigo-200 text-xs font-mono text-slate-900 outline-none focus:border-indigo-600"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Card Theme Color
            </label>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {MODULE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColorTheme(c.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black flex items-center gap-1.5 border cursor-pointer ${
                    colorTheme === c.id
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${c.chip}`} />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            {tx(isEn, "Details / Instructions for Officers", "వివరాలు / సూచనలు (Notes for Officers)")}
          </label>
          <input
            type="text"
            value={descriptionTe}
            onChange={(e) => setDescriptionTe(e.target.value)}
            placeholder={tx(isEn, "Brief summary of the reports or forms inside this module...", "ఈ మాడ్యూల్ లో ఏ రిపోర్ట్స్ / ఫారమ్స్ ఉంటాయో సంక్షిప్తంగా...")}
            className="w-full px-3.5 py-2 rounded-xl bg-white border border-indigo-200 text-xs font-medium text-slate-900 outline-none focus:border-indigo-600"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-black text-slate-700">{tx(isEn, "Visible To:", "ఎవరికి కనిపించాలి:")}</span>
            {(["gp", "mandal", "dlpo", "district"] as PortalRole[]).map((r) => {
              const selected = roles.includes(r);
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => toggleRole(r)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer border ${
                    selected
                      ? "bg-indigo-700 text-white border-indigo-700"
                      : "bg-white text-slate-600 border-slate-300"
                  }`}
                >
                  {PORTAL_ROLE_LABELS[r].short}
                </button>
              );
            })}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Plus size={14} />
            <span>
              {saving
                ? "Saving..."
                : editingModId
                ? "Update Module"
                : "Add Module to Portal"}
            </span>
          </button>
        </div>
      </form>

      {customModules.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-black text-slate-700">
            {tx(isEn, `Added Custom Modules & Reports (${customModules.length})`, `జోడించిన Custom Modules & Reports (${customModules.length})`)}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {customModules.map((m) => (
              <div
                key={m.id}
                className={`p-3.5 rounded-2xl border flex items-start justify-between gap-2.5 ${
                  m.active ? "bg-white border-slate-200" : "bg-slate-50 border-slate-200 opacity-65"
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-black text-slate-900">{m.title}</span>
                    {!m.active && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-600 text-[9px] font-black">
                        Paused
                      </span>
                    )}
                  </div>
                  {m.subtitle && <div className="text-[11px] text-slate-500">{m.subtitle}</div>}
                  {m.targetUrl && (
                    <div className="text-[10px] font-mono text-indigo-600 truncate">
                      {m.targetUrl}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {m.roles.map((r) => (
                      <span
                        key={r}
                        className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-[9px] font-bold"
                      >
                        {PORTAL_ROLE_LABELS[r].short}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(m)}
                    className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 cursor-pointer"
                    title="Edit Module"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(m.id)}
                    className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black cursor-pointer"
                  >
                    {m.active ? "Hide" : "Show"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteModule(m.id)}
                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                    title="Delete Module"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface PortalStudioModalProps {
  roleConfig: OnlinePortalRoleConfig;
  onConfigUpdated: (next: OnlinePortalRoleConfig) => void;
  onOpenLinksModal: () => void;
  onOpenPasswordsModal: () => void;
  onClose: () => void;
  addToast?: (message: string, type?: "success" | "error" | "info") => void;
}

export function PortalStudioModal({
  roleConfig,
  onConfigUpdated,
  onOpenLinksModal,
  onOpenPasswordsModal,
  onClose,
  addToast,
}: PortalStudioModalProps) {
  const { isEn } = useSiteLang();
  const [studioTab, setStudioTab] = useState<"custom_modules" | "role_reports">("custom_modules");
  const [draftConfig, setDraftConfig] = useState<OnlinePortalRoleConfig>(roleConfig);
  const [savingRoleConfig, setSavingRoleConfig] = useState(false);

  const handleToggleRoleReport = (role: PortalRole, reportId: PortalReportId) => {
    setDraftConfig((prev) => {
      const current = prev.roleReports[role] || [];
      const exists = current.includes(reportId);
      if (exists && current.length <= 1) {
        if (addToast) addToast(tx(isEn, "At least one report must remain enabled.", "కనీసం ఒక్క రిపోర్ట్ అయినా తప్పనిసరిగా ఉండాలి."), "error");
        return prev;
      }
      const nextList = exists ? current.filter((id) => id !== reportId) : [...current, reportId];
      const nextDefault = nextList.includes(prev.defaultReportByRole[role])
        ? prev.defaultReportByRole[role]
        : nextList[0];
      return {
        ...prev,
        roleReports: { ...prev.roleReports, [role]: nextList },
        defaultReportByRole: { ...prev.defaultReportByRole, [role]: nextDefault },
      };
    });
  };

  const handleSaveRoleAccess = async () => {
    setSavingRoleConfig(true);
    try {
      const saved = await savePortalRoleConfig({
        ...draftConfig,
        customModules: roleConfig.customModules,
      });
      onConfigUpdated(saved);
      window.dispatchEvent(new Event("ev-portal-config-updated"));
      if (addToast) addToast(tx(isEn, "Role report settings saved!", "హోదా రిపోర్ట్ సెట్టింగ్స్ సేవ్ అయ్యాయి!"), "success");
    } finally {
      setSavingRoleConfig(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-black text-sm">
            <Sliders size={18} className="text-emerald-400" />
            <span>Admin Direct Portal Studio (Modules, Links &amp; Role Reports)</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLinksModal();
              }}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Link2 size={13} />
              <span>Admin Links / Reports</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPasswordsModal();
              }}
              className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <KeyRound size={13} />
              <span>Test Passwords</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Close Studio"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="px-5 pt-3 pb-2 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStudioTab("custom_modules")}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
              studioTab === "custom_modules"
                ? "bg-indigo-700 text-white"
                : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            <Layers size={14} />
            <span>➕ Custom Modules &amp; Reports ({(roleConfig.customModules || []).length})</span>
          </button>
          <button
            type="button"
            onClick={() => setStudioTab("role_reports")}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
              studioTab === "role_reports"
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            <Sliders size={14} />
            <span>🎛️ Role Report Visibility &amp; Mode</span>
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {studioTab === "custom_modules" ? (
            <PortalCustomModulesEditor
              roleConfig={roleConfig}
              onConfigUpdated={(next) => {
                setDraftConfig(next);
                onConfigUpdated(next);
              }}
              addToast={addToast}
            />
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(
                  [
                    {
                      id: "auto",
                      title: "⚡ Auto Website Designation Mode",
                      sub: tx(
                        isEn,
                        "Automatically detects the officer's PS / MPO / DLPO / DPO designation and opens their mapped reports.",
                        "PS / MPO / DLPO / DPO హోదాను వెబ్‌సైట్ ఆటోమేటిక్‌గా గుర్తించి వారి రిపోర్ట్‌లను ఓపెన్ చేస్తుంది.",
                      ),
                    },
                    {
                      id: "custom",
                      title: "🎛️ Admin Selected Reports Mode",
                      sub: tx(
                        isEn,
                        "Only the modules and reports checked by the administrator below are displayed to officers.",
                        "మీరు ఇక్కడ సెలెక్ట్ చేసి టిక్ చేసిన మాడ్యూల్స్ & రిపోర్ట్‌లు మాత్రమే అధికారులకు కనిపిస్తాయి.",
                      ),
                    },
                  ] as { id: PortalConfigMode; title: string; sub: string }[]
                ).map((modeOpt) => {
                  const active = draftConfig.portalMode === modeOpt.id;
                  return (
                    <button
                      key={modeOpt.id}
                      type="button"
                      onClick={() => setDraftConfig((prev) => ({ ...prev, portalMode: modeOpt.id }))}
                      className={`text-left p-3.5 rounded-2xl border-2 cursor-pointer ${
                        active ? "border-indigo-600 bg-indigo-50/70" : "border-slate-200 bg-white"
                      }`}
                    >
                      <div className="text-xs font-black text-slate-900">{modeOpt.title}</div>
                      <p className="text-[11px] text-slate-600 mt-1">{modeOpt.sub}</p>
                    </button>
                  );
                })}
              </div>

              <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
                <div className="text-xs font-black text-slate-900">
                  {tx(
                    isEn,
                    "Grant direct `/online_portal` access to signed-in PS / MPO / DLPO / DPO officers",
                    "లాగిన్ అయిన PS / MPO / DLPO / DPO అధికారులకు `/online_portal` డైరెక్ట్ యాక్సెస్ ఇవ్వండి",
                  )}
                </div>
                <input
                  type="checkbox"
                  checked={draftConfig.publicOfficerAccess}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({ ...prev, publicOfficerAccess: e.target.checked }))
                  }
                  className="w-5 h-5 accent-indigo-600 cursor-pointer"
                />
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
                {(["gp", "mandal", "dlpo", "district"] as PortalRole[]).map((role) => {
                  const enabledReports = draftConfig.roleReports[role] || [];
                  return (
                    <div key={role} className="p-3.5 rounded-2xl border border-slate-200 bg-white space-y-2.5">
                      <div className="text-xs font-black text-slate-900 pb-2 border-b border-slate-100">
                        {PORTAL_ROLE_LABELS[role].te}
                      </div>
                      <div className="space-y-1.5">
                        {PORTAL_REPORT_MODULES.map((mod) => {
                          const checked = enabledReports.includes(mod.id);
                          return (
                            <button
                              key={mod.id}
                              type="button"
                              onClick={() => handleToggleRoleReport(role, mod.id)}
                              className={`w-full flex items-center gap-2 p-2 rounded-xl text-left border text-[11px] font-bold cursor-pointer ${
                                checked
                                  ? "bg-indigo-50 border-indigo-200 text-indigo-950"
                                  : "bg-slate-50 border-slate-200 text-slate-500"
                              }`}
                            >
                              {checked ? (
                                <CheckSquare size={14} className="text-indigo-600 shrink-0" />
                              ) : (
                                <Square size={14} className="text-slate-400 shrink-0" />
                              )}
                              <span className="truncate">{mod.labelTe}</span>
                            </button>
                          );
                        })}
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                          Default Report:
                        </label>
                        <select
                          value={draftConfig.defaultReportByRole[role]}
                          onChange={(e) =>
                            setDraftConfig((prev) => ({
                              ...prev,
                              defaultReportByRole: {
                                ...prev.defaultReportByRole,
                                [role]: e.target.value as PortalReportId,
                              },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-[11px] font-bold bg-slate-50"
                        >
                          {enabledReports.map((repId) => {
                            const meta = PORTAL_REPORT_MODULES.find((m) => m.id === repId);
                            return (
                              <option key={repId} value={repId}>
                                {meta?.labelTe || repId}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveRoleAccess}
                  disabled={savingRoleConfig}
                  className="px-5 py-2.5 rounded-2xl bg-indigo-700 hover:bg-indigo-600 text-white font-black text-xs flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Save size={14} />
                  <span>{savingRoleConfig ? "Saving..." : "Save Role & Report Access"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
