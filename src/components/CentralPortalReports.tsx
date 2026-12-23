import React, { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  ClipboardCheck,
  Download,
  Eye,
  FileBarChart2,
  FileSpreadsheet,
  KeyRound,
  Landmark,
  Loader2,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import {
  CENTRAL_FIN_YEARS,
  CENTRAL_SCHEMES,
  DEFAULT_STATE_CODE,
  DEFAULT_STATE_NAME,
  EPO_FILTER_OPTIONS,
  EpoFilterId,
  TELANGANA_DISTRICTS,
} from "../data/telanganaLgd";
import { DEFAULT_DISTRICTS_DATA } from "../data/districts";

function getLocalMandalsForDistrict(districtCode: string): MandalOption[] {
  const distName = TELANGANA_DISTRICTS.find((d) => d.code === districtCode)?.name || "";
  if (!distName) return [];
  const exactKey = Object.keys(DEFAULT_DISTRICTS_DATA).find(
    (k) => k.toLowerCase() === distName.toLowerCase()
  );
  const list = (exactKey && DEFAULT_DISTRICTS_DATA[exactKey]) || [];
  return list
    .map((name) => ({
      code: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

type ModuleId = "audit-online" | "pfms" | "dsc" | "rec-exp" | "payment-register";

interface MandalOption {
  code: string;
  name: string;
}

const MODULES: Array<{
  id: ModuleId;
  title: string;
  subtitle: string;
  badge: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  accent: string;
  iconBg: string;
}> = [
  {
    id: "audit-online",
    title: "AuditOnline GP Reports",
    subtitle: "Yearbook closed, audit plans, observations, audit & settlement reports, and ATR joined by 6-digit LGD code.",
    badge: "No CAPTCHA",
    icon: ClipboardCheck,
    accent: "hover:border-blue-400",
    iconBg: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    id: "pfms",
    title: "Registered Panchayat (PFMS)",
    subtitle: "Live PFMS agency code, bank status, IFSC, and Maker/Checker DSC integration status from eGramSwaraj.",
    badge: "No CAPTCHA",
    icon: Building2,
    accent: "hover:border-emerald-400",
    iconBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    id: "dsc",
    title: "eGramSwaraj DSC Status Report",
    subtitle: "Live Maker (PS) and Checker (Sarpanch) DSC approval status with real-time user-entered CAPTCHA.",
    badge: "Live CAPTCHA",
    icon: KeyRound,
    accent: "hover:border-indigo-400",
    iconBg: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    id: "rec-exp",
    title: "XVFC Receipt & Expenditure",
    subtitle: "Opening balance, receipts, total funds, expenditure & remaining balance with RS / LK / CR toggles.",
    badge: "No CAPTCHA",
    icon: FileBarChart2,
    accent: "hover:border-teal-400",
    iconBg: "bg-teal-50 text-teal-700 border-teal-200",
  },
  {
    id: "payment-register",
    title: "Payment Register & ePO Status",
    subtitle: "Meri Panchayat payment register across all 5 ePO stages with full voucher activity inspection modal.",
    badge: "Live ePOs",
    icon: Wallet,
    accent: "hover:border-amber-400",
    iconBg: "bg-amber-50 text-amber-700 border-amber-200",
  },
];

function formatElapsed(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function formatMoney(amount: number, unit: "RS" | "LK" | "CR"): string {
  const num = Number(amount || 0);
  if (unit === "CR") return `₹${(num / 1e7).toFixed(2)} Cr`;
  if (unit === "LK") return `₹${(num / 1e5).toFixed(2)} L`;
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
}

export const CentralPortalReports: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleId | null>(null);

  // Common Location & Filter States
  const [stateCode] = useState(DEFAULT_STATE_CODE);
  const [districtCode, setDistrictCode] = useState(TELANGANA_DISTRICTS[0].code);
  const [mandalCode, setMandalCode] = useState("all");
  const [mandals, setMandals] = useState<MandalOption[]>(() =>
    getLocalMandalsForDistrict(TELANGANA_DISTRICTS[0].code)
  );
  const [mandalsSource, setMandalsSource] = useState<string>("");
  const [finYear, setFinYear] = useState("2024-2025");

  // Module-Specific Controls
  const [includeAtr, setIncludeAtr] = useState(true);
  const [reportType, setReportType] = useState("VP");
  const [schemeType, setSchemeType] = useState("C");
  const [schemeId, setSchemeId] = useState("3287");
  const [gpLgdCode, setGpLgdCode] = useState("");
  const [epoFilter, setEpoFilter] = useState<EpoFilterId>("ALL");
  const [moneyUnit, setMoneyUnit] = useState<"RS" | "LK" | "CR">("RS");
  const [grantTab, setGrantTab] = useState<"consolidated" | "untied" | "tied">("consolidated");

  // Module 3: Live CAPTCHA Session State
  const [captchaSessionId, setCaptchaSessionId] = useState("");
  const [captchaImage, setCaptchaImage] = useState("");
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [captchaLoading, setCaptchaLoading] = useState(false);

  // Fetch / Result States
  const [loading, setLoading] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resultData, setResultData] = useState<any>(null);

  // In-Table Controls
  const [tableMandalFilter, setTableMandalFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"gp" | "mandal">("gp");
  const [activityModalRow, setActivityModalRow] = useState<any | null>(null);

  // Elapsed timer while fetching live government data
  useEffect(() => {
    if (!loading) return;
    setElapsedSec(0);
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [loading]);

  // Dynamic Mandal fetch whenever district changes (instant local Telangana list + live LGD upgrade)
  useEffect(() => {
    let cancelled = false;
    setMandalCode("all");
    const instantList = getLocalMandalsForDistrict(districtCode);
    setMandals(instantList);
    setMandalsSource(instantList.length > 0 ? "directory" : "");

    fetch(`/api/central/mandals?stateCode=${encodeURIComponent(stateCode)}&districtCode=${encodeURIComponent(districtCode)}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled || !d?.success) return;
        if (Array.isArray(d.mandals) && d.mandals.length > 0) {
          setMandals(d.mandals);
          setMandalsSource(d.source || "directory");
        }
      })
      .catch(() => {
        // Keep instant local Telangana mandal list
      });
    return () => {
      cancelled = true;
    };
  }, [stateCode, districtCode]);

  const loadDscCaptcha = async () => {
    setCaptchaLoading(true);
    setErrorMsg(null);
    setCaptchaAnswer("");
    try {
      const r = await fetch("/api/central/dsc/captcha");
      const d = await r.json();
      if (!r.ok || !d?.success) {
        throw new Error(d?.error || "Failed to load live CAPTCHA from eGramSwaraj.");
      }
      setCaptchaSessionId(d.sessionId);
      setCaptchaImage(d.captchaImage);
    } catch (e: any) {
      setCaptchaSessionId("");
      setCaptchaImage("");
      setErrorMsg(e?.message || "Failed to fetch live CAPTCHA.");
    } finally {
      setCaptchaLoading(false);
    }
  };

  const openModule = (id: ModuleId) => {
    setActiveModule(id);
    setErrorMsg(null);
    setResultData(null);
    setTableMandalFilter("all");
    setSearchQuery("");
    setViewMode("gp");
    if (id === "rec-exp") setReportType("ALL");
    else setReportType("VP");
    if (id === "dsc") {
      void loadDscCaptcha();
    }
  };

  const handleFetchReport = async () => {
    if (!activeModule) return;
    setLoading(true);
    setErrorMsg(null);
    setResultData(null);
    try {
      let endpoint = "";
      let payload: any = { stateCode, districtCode, mandalCode, finYear };

      if (activeModule === "audit-online") {
        endpoint = "/api/central/audit-online";
        payload.includeAtr = includeAtr;
      } else if (activeModule === "pfms") {
        endpoint = "/api/central/pfms";
        payload = { ...payload, reportType, schemeType, schemeId };
      } else if (activeModule === "dsc") {
        endpoint = "/api/central/dsc/fetch";
        payload = {
          ...payload,
          sessionId: captchaSessionId,
          reportType,
          schemeType,
          schemeId,
          captchaAnswer,
        };
      } else if (activeModule === "rec-exp") {
        endpoint = "/api/central/rec-exp";
        payload = { ...payload, reportType };
      } else if (activeModule === "payment-register") {
        endpoint = "/api/central/payment-register";
        payload = {
          stateCode,
          districtCode,
          blockCode: mandalCode === "all" ? "" : mandalCode,
          gpLgdCode,
          finYear,
          epoFilter,
        };
      }

      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await r.json();
      if (!r.ok || !data?.success) {
        throw new Error(data?.error || `Server returned HTTP ${r.status}`);
      }
      setResultData(data);
      if (activeModule === "dsc") {
        // Refresh single-use CAPTCHA after fetch
        void loadDscCaptcha();
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to fetch live data from government portal.");
    } finally {
      setLoading(false);
    }
  };

  const tableMandals = useMemo(() => {
    const rows: any[] = resultData?.rows || [];
    return Array.from(new Set<string>(rows.map((r) => String(r.mandal || "").trim()).filter(Boolean))).sort();
  }, [resultData]);

  const filteredRows = useMemo(() => {
    const rows: any[] = resultData?.rows || [];
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((r) => {
      if (tableMandalFilter !== "all" && String(r.mandal || "") !== tableMandalFilter) return false;
      if (!q) return true;
      return Object.values(r).some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [resultData, tableMandalFilter, searchQuery]);

  const filteredMandalAbstract = useMemo(() => {
    const list: any[] = resultData?.mandalAbstract || [];
    const q = searchQuery.trim().toLowerCase();
    return list.filter((m) => {
      if (tableMandalFilter !== "all" && String(m.mandal || "") !== tableMandalFilter) return false;
      if (!q) return true;
      return String(m.mandal || "").toLowerCase().includes(q);
    });
  }, [resultData, tableMandalFilter, searchQuery]);

  const handleExportExcel = () => {
    const exportRows = viewMode === "mandal" && filteredMandalAbstract.length > 0 ? filteredMandalAbstract : filteredRows;
    if (exportRows.length === 0) return;
    const ws = XLSX.utils.json_to_sheet(exportRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    const distName = TELANGANA_DISTRICTS.find((d) => d.code === districtCode)?.name || districtCode;
    XLSX.writeFile(wb, `EVedhika_${activeModule}_${distName}_${finYear}.xlsx`);
  };

  const activeMeta = MODULES.find((m) => m.id === activeModule) || null;

  const kpiCards = useMemo(() => {
    const k = resultData?.kpi;
    if (!k || !activeModule) return [];
    if (activeModule === "audit-online") {
      return [
        { label: "Total GPs", value: k.totalGps, color: "from-slate-800 to-slate-900" },
        { label: "Yearbook Closed", value: k.yearbookClosed, color: "from-emerald-600 to-teal-700" },
        { label: "Audit Plans", value: k.auditPlans, color: "from-blue-600 to-indigo-700" },
        { label: "Observations", value: k.observations, color: "from-amber-500 to-orange-600" },
        { label: "Audit Reports", value: k.auditReports, color: "from-indigo-600 to-violet-700" },
        { label: "Settlement Reports", value: k.settlementReports, color: "from-cyan-600 to-blue-700" },
        { label: "ATR Progressed", value: k.atrProgressed, color: "from-teal-600 to-emerald-700" },
      ];
    }
    if (activeModule === "pfms") {
      return [
        { label: "Total GPs", value: k.totalGps, color: "from-slate-800 to-slate-900" },
        { label: "Registered in PFMS", value: k.registeredInPfms, color: "from-blue-600 to-indigo-700" },
        { label: "Integrated DSC", value: k.integratedDsc, color: "from-emerald-600 to-teal-700" },
        { label: "Bank w/o DSC", value: k.bankWithoutDsc, color: "from-amber-500 to-orange-600" },
        { label: "Non-Integrated", value: k.nonIntegrated, color: "from-rose-600 to-red-700" },
        { label: "Ready Accounts", value: k.readyAccounts, color: "from-teal-600 to-emerald-700" },
      ];
    }
    if (activeModule === "dsc") {
      return [
        { label: "Total GPs", value: k.totalGps, color: "from-slate-800 to-slate-900" },
        { label: "DSC Registered", value: k.dscRegistered, color: "from-blue-600 to-indigo-700" },
        { label: "Approved", value: k.approved, color: "from-emerald-600 to-teal-700" },
        { label: "Initiated", value: k.initiated, color: "from-sky-500 to-blue-600" },
        { label: "Pending", value: k.pending, color: "from-amber-500 to-orange-600" },
        { label: "Rejected", value: k.rejected, color: "from-rose-600 to-red-700" },
      ];
    }
    if (activeModule === "rec-exp") {
      return [
        { label: "Total Entities", value: k.totalEntities, color: "from-slate-800 to-slate-900" },
        { label: "Opening Balance [A]", value: formatMoney(k.openingBalance, moneyUnit), color: "from-blue-600 to-indigo-700" },
        { label: "Receipts [B+C]", value: formatMoney(k.receipts, moneyUnit), color: "from-emerald-600 to-teal-700" },
        { label: "Total Funds [A+B+C]", value: formatMoney(k.totalFunds, moneyUnit), color: "from-indigo-600 to-violet-700" },
        { label: "Expenditure [D]", value: formatMoney(k.expenditure, moneyUnit), color: "from-amber-500 to-orange-600" },
        { label: "Remaining Balance", value: formatMoney(k.remainingBalance, moneyUnit), color: "from-teal-600 to-emerald-700" },
      ];
    }
    if (activeModule === "payment-register") {
      return [
        { label: "Total ePOs", value: k.totalEpos, color: "from-slate-800 to-slate-900" },
        { label: "Total Amount", value: formatMoney(k.totalAmount, moneyUnit), color: "from-indigo-600 to-violet-700" },
        { label: "With Maker (PS)", value: k.makerCount, color: "from-amber-500 to-orange-600" },
        { label: "With Checker", value: k.checkerCount, color: "from-blue-600 to-indigo-700" },
        { label: "With PFMS/Bank", value: k.pfmsCount, color: "from-cyan-600 to-blue-700" },
        { label: "Paid", value: k.paidCount, color: "from-emerald-600 to-teal-700" },
        { label: "Rejected", value: k.rejectedCount, color: "from-rose-600 to-red-700" },
      ];
    }
    return [];
  }, [resultData, activeModule, moneyUnit]);

  return (
    <div className="space-y-5 w-full max-w-full">
      <style>{`
        @media print {
          header, nav, aside, .no-print { display: none !important; }
          body, main { background: #fff !important; }
        }
      `}</style>

      {/* Hub Header */}
      {!activeModule ? (
        <div className="space-y-5">
          <div className="rounded-3xl bg-gradient-to-r from-[#071122] via-[#0d2447] to-[#123363] text-white p-6 sm:p-8 shadow-xl border border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] font-black uppercase tracking-widest text-sky-200">
                  <Landmark size={13} />
                  <span>Native E-Vedhika Live Console</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  Daily Reports & Payment Register
                </h1>
                <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">
                  100% in-app live reports fetched directly through E-Vedhika backend proxies from AuditOnline, eGramSwaraj, and Meri Panchayat — zero external redirects, zero mock data.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-extrabold shrink-0 w-fit">
                <ShieldCheck size={16} />
                <span>State: {DEFAULT_STATE_NAME} ({DEFAULT_STATE_CODE})</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => openModule(mod.id)}
                  className={`group text-left p-5 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between gap-4 ${mod.accent}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${mod.iconBg}`}>
                        <Icon size={22} />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
                        {mod.badge}
                      </span>
                    </div>
                    <div>
                      <h2 className="text-base font-black text-slate-900 group-hover:text-blue-700 transition-colors">
                        {mod.title}
                      </h2>
                      <p className="text-xs text-slate-500 leading-relaxed mt-1">
                        {mod.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs font-extrabold text-[#0d3b66] group-hover:text-blue-600 flex items-center gap-1">
                    Open Report Workspace →
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* Active Module Workspace */
        <div className="space-y-5">
          {/* Top Bar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setActiveModule(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft size={14} /> Back to Daily Reports
              </button>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-black text-slate-900 truncate">
                  {activeMeta?.title}
                </h2>
                <p className="text-[11px] text-slate-500 font-semibold truncate">
                  Live in-app report • {DEFAULT_STATE_NAME} ({DEFAULT_STATE_CODE})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!resultData || filteredRows.length === 0}
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
              >
                <FileSpreadsheet size={14} /> Export Excel
              </button>
              <button
                type="button"
                disabled={!resultData}
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
              >
                <Printer size={14} /> Print Report
              </button>
            </div>
          </div>

          {/* Filter Control Panel */}
          <div className="no-print bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                  State
                </label>
                <input
                  readOnly
                  value={`${DEFAULT_STATE_NAME} (${DEFAULT_STATE_CODE})`}
                  className="w-full mb-0 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                  District (33 Telangana)
                </label>
                <select
                  value={districtCode}
                  onChange={(e) => setDistrictCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                >
                  {TELANGANA_DISTRICTS.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                  Mandal / Block {mandalsSource === "live" ? "(Live LGD)" : ""}
                </label>
                <select
                  value={mandalCode}
                  onChange={(e) => setMandalCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                >
                  <option value="all">All Mandals</option>
                  {mandals.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                  Financial Year
                </label>
                <select
                  value={finYear}
                  onChange={(e) => setFinYear(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                >
                  {CENTRAL_FIN_YEARS.map((fy) => (
                    <option key={fy} value={fy}>
                      {fy}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Module-specific filter row */}
            <div className="flex flex-wrap items-end gap-3 pt-2 border-t border-slate-100">
              {activeModule === "audit-online" && (
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer pb-2">
                  <input
                    type="checkbox"
                    checked={includeAtr}
                    onChange={(e) => setIncludeAtr(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  Include ATR Status Report
                </label>
              )}

              {(activeModule === "pfms" || activeModule === "dsc") && (
                <>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      Tier
                    </label>
                    <select
                      value={reportType}
                      onChange={(e) => setReportType(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                    >
                      <option value="VP">VP (Village Panchayat)</option>
                      <option value="BP">BP (Block / Mandal)</option>
                      <option value="ZP">ZP (Zila Parishad)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      Scheme Type
                    </label>
                    <select
                      value={schemeType}
                      onChange={(e) => setSchemeType(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                    >
                      <option value="C">Central (C)</option>
                      <option value="S">State (S)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      Scheme
                    </label>
                    <select
                      value={schemeId}
                      onChange={(e) => setSchemeId(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                    >
                      {CENTRAL_SCHEMES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {activeModule === "rec-exp" && (
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    Tier
                  </label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                  >
                    <option value="ALL">All 3 Tiers (ZP+BP+VP)</option>
                    <option value="ZP">ZP (Zila Parishad)</option>
                    <option value="BP">BP (Block / Mandal)</option>
                    <option value="VP">VP (Village Panchayat)</option>
                  </select>
                </div>
              )}

              {activeModule === "payment-register" && (
                <>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      GP LGD Code (Optional)
                    </label>
                    <input
                      type="text"
                      value={gpLgdCode}
                      onChange={(e) => setGpLgdCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="e.g., 210456"
                      className="mb-0 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold w-40"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      ePO Stage Filter
                    </label>
                    <select
                      value={epoFilter}
                      onChange={(e) => setEpoFilter(e.target.value as EpoFilterId)}
                      className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                    >
                      {EPO_FILTER_OPTIONS.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {activeModule === "dsc" && (
                <div className="flex flex-wrap items-end gap-2 bg-indigo-50/70 border border-indigo-200 rounded-2xl p-2.5">
                  <div className="flex items-center gap-2">
                    {captchaLoading ? (
                      <div className="h-10 w-28 rounded-lg bg-white border border-indigo-100 flex items-center justify-center">
                        <Loader2 size={16} className="animate-spin text-indigo-600" />
                      </div>
                    ) : captchaImage ? (
                      <img
                        src={captchaImage}
                        alt="Live eGramSwaraj CAPTCHA"
                        className="h-10 rounded-lg border border-indigo-200 bg-white px-1"
                      />
                    ) : (
                      <div className="h-10 px-3 rounded-lg bg-white border border-rose-200 text-[10px] font-bold text-rose-600 flex items-center">
                        CAPTCHA unavailable
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={loadDscCaptcha}
                      title="Refresh live CAPTCHA"
                      className="p-2 rounded-lg bg-white hover:bg-indigo-100 border border-indigo-200 text-indigo-700 cursor-pointer"
                    >
                      <RefreshCw size={14} />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={captchaAnswer}
                    onChange={(e) => setCaptchaAnswer(e.target.value)}
                    placeholder="Enter CAPTCHA"
                    className="mb-0 px-3 py-2 rounded-lg bg-white border border-indigo-200 text-xs font-black tracking-wider w-36"
                  />
                </div>
              )}

              <button
                type="button"
                disabled={loading || (activeModule === "dsc" && (!captchaSessionId || !captchaAnswer.trim()))}
                onClick={handleFetchReport}
                className="ml-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0d3b66] hover:bg-[#134e85] disabled:opacity-50 text-white text-xs font-black uppercase tracking-wider shadow-md cursor-pointer"
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                <span>{loading ? `Fetching ${formatElapsed(elapsedSec)}` : "Fetch Live Report"}</span>
              </button>
            </div>
          </div>

          {/* Live Fetching Indicator */}
          {loading && (
            <div className="rounded-2xl bg-blue-50 border border-blue-200 p-6 flex items-center justify-center gap-3 text-blue-900">
              <Loader2 size={22} className="animate-spin text-blue-600" />
              <div>
                <div className="text-sm font-black">Fetching live government portal data...</div>
                <div className="text-xs font-mono font-bold text-blue-700">
                  Elapsed time: {formatElapsed(elapsedSec)}
                </div>
              </div>
            </div>
          )}

          {/* Honest Error Banner (zero mock data!) */}
          {errorMsg && !loading && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-rose-900">
              <AlertCircle size={19} className="text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm font-semibold leading-relaxed">
                <div className="font-black text-rose-800 mb-0.5">Live Portal Notice</div>
                {errorMsg}
              </div>
            </div>
          )}

          {/* KPI Summary Cards */}
          {kpiCards.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 xl:grid-cols-7 gap-3">
              {kpiCards.map((c) => (
                <div
                  key={c.label}
                  className={`rounded-2xl bg-gradient-to-br ${c.color} text-white p-3.5 shadow-md`}
                >
                  <div className="text-[9px] font-black uppercase tracking-wider text-white/80">
                    {c.label}
                  </div>
                  <div className="text-lg sm:text-xl font-black mt-1 tracking-tight">
                    {c.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Results Table & Controls */}
          {resultData && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="no-print p-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2.5 bg-slate-50/70">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search GP, Mandal, Work Code..."
                      className="mb-0 pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold w-60"
                    />
                  </div>

                  {tableMandals.length > 0 && (
                    <select
                      value={tableMandalFilter}
                      onChange={(e) => setTableMandalFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold"
                    >
                      <option value="all">All Mandals ({tableMandals.length})</option>
                      {tableMandals.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  )}

                  {Array.isArray(resultData?.mandalAbstract) && resultData.mandalAbstract.length > 0 && (
                    <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => setViewMode("gp")}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer ${viewMode === "gp" ? "bg-[#0d3b66] text-white" : "text-slate-600"}`}
                      >
                        GP Rows ({filteredRows.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("mandal")}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer ${viewMode === "mandal" ? "bg-[#0d3b66] text-white" : "text-slate-600"}`}
                      >
                        Mandal Abstract ({filteredMandalAbstract.length})
                      </button>
                    </div>
                  )}
                </div>

                {activeModule === "rec-exp" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
                      {(["RS", "LK", "CR"] as const).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setMoneyUnit(u)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer ${moneyUnit === u ? "bg-indigo-600 text-white" : "text-slate-600"}`}
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                    <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
                      {[
                        { id: "consolidated", label: "Consolidated" },
                        { id: "untied", label: "Basic Untied" },
                        { id: "tied", label: "Tied Grant" },
                      ].map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setGrantTab(g.id as any)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer ${grantTab === g.id ? "bg-teal-600 text-white" : "text-slate-600"}`}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-wider">
                    {activeModule === "audit-online" && viewMode === "gp" && (
                      <tr>
                        <th className="p-3">LGD Code</th>
                        <th className="p-3">Mandal</th>
                        <th className="p-3">GP Name</th>
                        <th className="p-3">Yearbook</th>
                        <th className="p-3">Audit Plan</th>
                        <th className="p-3">Observations</th>
                        <th className="p-3">Audit Report</th>
                        <th className="p-3">Settlement</th>
                        <th className="p-3">ATR</th>
                      </tr>
                    )}
                    {activeModule === "pfms" && viewMode === "gp" && (
                      <tr>
                        <th className="p-3">Mandal</th>
                        <th className="p-3">GP</th>
                        <th className="p-3">LGD Code</th>
                        <th className="p-3">PFMS Agency Code</th>
                        <th className="p-3">Bank Status</th>
                        <th className="p-3">IFSC</th>
                        <th className="p-3">DSC Status</th>
                      </tr>
                    )}
                    {activeModule === "dsc" && (
                      <tr>
                        <th className="p-3">Mandal</th>
                        <th className="p-3">GP</th>
                        <th className="p-3">Maker (PS) DSC</th>
                        <th className="p-3">Checker (Sarpanch) DSC</th>
                      </tr>
                    )}
                    {activeModule === "rec-exp" && (
                      <tr>
                        <th className="p-3">S.No</th>
                        <th className="p-3">Tier</th>
                        <th className="p-3">Mandal</th>
                        <th className="p-3">Panchayat</th>
                        <th className="p-3 text-right">Opening Balance [A]</th>
                        <th className="p-3 text-right">Receipts [B+C]</th>
                        <th className="p-3 text-right">Total Funds [A+B+C]</th>
                        <th className="p-3 text-right">Expenditure [D]</th>
                        <th className="p-3 text-right">Remaining Balance</th>
                      </tr>
                    )}
                    {activeModule === "payment-register" && (
                      <tr>
                        <th className="p-3">Work Code</th>
                        <th className="p-3">Purpose</th>
                        <th className="p-3">Paid To</th>
                        <th className="p-3 text-right">Amount</th>
                        <th className="p-3">Account No</th>
                        <th className="p-3">Voucher No/Date</th>
                        <th className="p-3">Signed By Sachiv</th>
                        <th className="p-3">Signed By Sarpanch</th>
                        <th className="p-3">Ack.</th>
                        <th className="p-3">Payment</th>
                        <th className="p-3 no-print">Action</th>
                      </tr>
                    )}
                    {viewMode === "mandal" && filteredMandalAbstract.length > 0 && (
                      <tr>
                        {Object.keys(filteredMandalAbstract[0]).map((col) => (
                          <th key={col} className="p-3">{col}</th>
                        ))}
                      </tr>
                    )}
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {viewMode === "mandal" && filteredMandalAbstract.length > 0
                      ? filteredMandalAbstract.map((m, i) => (
                          <tr key={i} className="hover:bg-slate-50">
                            {Object.values(m).map((val: any, ci) => (
                              <td key={ci} className="p-3 font-semibold text-slate-700">{String(val)}</td>
                            ))}
                          </tr>
                        ))
                      : filteredRows.map((r, i) => (
                          <tr key={i} className="hover:bg-blue-50/40">
                            {activeModule === "audit-online" && (
                              <>
                                <td className="p-3 font-mono font-bold">{r.lgdCode}</td>
                                <td className="p-3">{r.mandal}</td>
                                <td className="p-3 font-bold text-slate-900">{r.gpName}</td>
                                <td className="p-3">{r.yearbookClosed ? "✅" : "—"}</td>
                                <td className="p-3">{r.auditPlan ? "✅" : "—"}</td>
                                <td className="p-3 font-bold">{r.observations}</td>
                                <td className="p-3">{r.auditReport ? "✅" : "—"}</td>
                                <td className="p-3">{r.settlementReport ? "✅" : "—"}</td>
                                <td className="p-3">{r.atrProgressed ? "✅" : "—"}</td>
                              </>
                            )}
                            {activeModule === "pfms" && (
                              <>
                                <td className="p-3">{r.mandal}</td>
                                <td className="p-3 font-bold text-slate-900">{r.gpName}</td>
                                <td className="p-3 font-mono">{r.lgdCode}</td>
                                <td className="p-3 font-mono">{r.pfmsAgencyCode}</td>
                                <td className="p-3">{r.bankStatus}</td>
                                <td className="p-3 font-mono">{r.ifsc}</td>
                                <td className="p-3">{r.dscStatus}</td>
                              </>
                            )}
                            {activeModule === "dsc" && (
                              <>
                                <td className="p-3">{r.mandal}</td>
                                <td className="p-3 font-bold text-slate-900">{r.gpName}</td>
                                <td className="p-3">{r.makerStatus}</td>
                                <td className="p-3">{r.checkerStatus}</td>
                              </>
                            )}
                            {activeModule === "rec-exp" && (() => {
                              const ob = grantTab === "untied" ? r.untiedOpening : grantTab === "tied" ? r.tiedOpening : r.openingBalance;
                              const rc = grantTab === "untied" ? r.untiedReceipts : grantTab === "tied" ? r.tiedReceipts : r.receipts;
                              const tf = grantTab === "untied" ? (r.untiedTotal ?? ob + rc) : grantTab === "tied" ? (r.tiedTotal ?? ob + rc) : r.totalFunds;
                              const ex = grantTab === "untied" ? r.untiedExpenditure : grantTab === "tied" ? r.tiedExpenditure : r.expenditure;
                              const rm = grantTab === "untied" ? (r.untiedRemaining ?? tf - ex) : grantTab === "tied" ? (r.tiedRemaining ?? tf - ex) : r.remainingBalance;
                              return (
                                <>
                                  <td className="p-3">{r.sNo}</td>
                                  <td className="p-3 font-bold">{r.tier}</td>
                                  <td className="p-3">{r.mandal}</td>
                                  <td className="p-3 font-bold text-slate-900">{r.panchayat}</td>
                                  <td className="p-3 text-right font-mono">{formatMoney(ob, moneyUnit)}</td>
                                  <td className="p-3 text-right font-mono">{formatMoney(rc, moneyUnit)}</td>
                                  <td className="p-3 text-right font-mono font-bold">{formatMoney(tf, moneyUnit)}</td>
                                  <td className="p-3 text-right font-mono">{formatMoney(ex, moneyUnit)}</td>
                                  <td className="p-3 text-right font-mono font-bold text-emerald-700">{formatMoney(rm, moneyUnit)}</td>
                                </>
                              );
                            })()}
                            {activeModule === "payment-register" && (
                              <>
                                <td className="p-3 font-mono font-bold">{r.workCode}</td>
                                <td className="p-3">{r.purpose}</td>
                                <td className="p-3 font-semibold">{r.paidTo}</td>
                                <td className="p-3 text-right font-mono font-bold">{formatMoney(r.amount, moneyUnit)}</td>
                                <td className="p-3 font-mono">{r.accountNo}</td>
                                <td className="p-3">{r.voucherNoDate}</td>
                                <td className="p-3">{r.signedBySachiv}</td>
                                <td className="p-3">{r.signedBySarpanch}</td>
                                <td className="p-3">{r.ackReceived}</td>
                                <td className="p-3">{r.paymentReceived}</td>
                                <td className="p-3 no-print">
                                  <button
                                    type="button"
                                    onClick={() => setActivityModalRow(r)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-black cursor-pointer"
                                  >
                                    <Eye size={11} /> View Activities
                                  </button>
                                </td>
                              </>
                            )}
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* View Activities Modal for Payment Register rows */}
      {activityModalRow && (
        <div className="fixed inset-0 z-[3000] bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#0d3b66] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black">Voucher & Activity Details</h3>
                <p className="text-[11px] text-blue-200 font-mono">{activityModalRow.workCode}</p>
              </div>
              <button
                type="button"
                onClick={() => setActivityModalRow(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-3 text-xs">
              {[
                ["Purpose", activityModalRow.purpose],
                ["Paid To", activityModalRow.paidTo],
                ["Amount", formatMoney(activityModalRow.amount, "RS")],
                ["Account No", activityModalRow.accountNo],
                ["Voucher No / Date", activityModalRow.voucherNoDate],
                ["ePO Stage", activityModalRow.epoStatus],
                ["Signed By Sachiv", activityModalRow.signedBySachiv],
                ["Signed By Sarpanch", activityModalRow.signedBySarpanch],
                ["Acknowledgement", activityModalRow.ackReceived],
                ["Payment Status", activityModalRow.paymentReceived],
              ].map(([label, val]) => (
                <div key={String(label)} className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                  <div className="text-[9px] font-black uppercase text-slate-400">{label}</div>
                  <div className="font-bold text-slate-800 mt-0.5 break-words">{String(val || "—")}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
