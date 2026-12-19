import React, { useEffect, useState } from "react";
import { addDoc, collection, doc, onSnapshot, setDoc } from "firebase/firestore";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Megaphone,
  RotateCcw,
  Save,
  Shield,
  Sliders,
  Sparkles,
  Tag,
} from "lucide-react";
import { db } from "../../../firebase";
import {
  DEFAULT_FEATURE_FLAGS_DOC,
  DEFAULT_TAB_FLAGS,
  saveSiteFeatureFlags,
  SiteFeatureFlagsDoc,
  subscribeSiteFeatureFlags,
  TabAccessMode,
} from "../../utils/siteFeatureFlags";

interface DynamicSiteControlHubProps {
  user?: any;
  siteConfig?: any;
  setSiteConfig?: React.Dispatch<React.SetStateAction<any>>;
  addToast?: (msg: string, type?: "success" | "error" | "info") => void;
}

export function DynamicSiteControlHub({
  user,
  siteConfig,
  setSiteConfig,
  addToast,
}: DynamicSiteControlHubProps) {
  const [activeSubTab, setActiveSubTab] = useState<"flags" | "hero_text" | "maintenance">("flags");

  // 1. Feature Flags State
  const [flagsDoc, setFlagsDoc] = useState<SiteFeatureFlagsDoc>(DEFAULT_FEATURE_FLAGS_DOC);
  const [savingFlags, setSavingFlags] = useState(false);

  useEffect(() => {
    const unsub = subscribeSiteFeatureFlags((d) => setFlagsDoc(d));
    return () => unsub();
  }, []);

  // 2. Hero Tagline & Ticker State (synced from site_settings/home_page)
  const [heroTagline, setHeroTagline] = useState("💻 Digital Support Hub");
  const [heroSubTagline, setHeroSubTagline] = useState("TS Panchayat Technical Services Hub");
  const [heroSuiteTitle, setHeroSuiteTitle] = useState("Telangana & AP e-Panchayat Digital Suite");
  const [tickerEnabled, setTickerEnabled] = useState(false);
  const [tickerText, setTickerText] = useState("");
  const [savingHero, setSavingHero] = useState(false);

  // 3. Maintenance & Emergency Alert State
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState(
    "E-Vedhika Digital Platform is undergoing scheduled maintenance for performance and security upgrades."
  );
  const [maintenanceTime, setMaintenanceTime] = useState("Approx. 2 Hours");
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [emergencyText, setEmergencyText] = useState("");
  const [savingMaint, setSavingMaint] = useState(false);

  // 4. Master Admin PIN State
  const [newMasterPin, setNewMasterPin] = useState("");
  const [showMasterPin, setShowMasterPin] = useState(false);
  const [savingMasterPin, setSavingMasterPin] = useState(false);

  const handleUpdateMasterAdminPin = async () => {
    const clean = newMasterPin.trim();
    if (clean.length < 4 || clean.length > 8) {
      if (addToast) addToast("Master Admin PIN must be 4 to 8 characters.", "error");
      return;
    }
    setSavingMasterPin(true);
    try {
      await setDoc(
        doc(db, "settings", "admin_config"),
        {
          pin: clean,
          updatedAt: Date.now(),
          updatedBy: user?.email || "Admin",
        },
        { merge: true }
      );
      await addDoc(collection(db, "security_logs"), {
        admin: user?.email || "System Admin",
        action: "Master Admin Security PIN Modified",
        time: Date.now(),
      }).catch(() => {});
      setNewMasterPin("");
      if (addToast) addToast("🔐 Master Admin PIN updated successfully!", "success");
    } catch (err: any) {
      if (addToast) addToast("PIN update failed: " + (err?.message || "Permission error"), "error");
    } finally {
      setSavingMasterPin(false);
    }
  };

  useEffect(() => {
    if (siteConfig) {
      if (siteConfig.heroTagline) setHeroTagline(siteConfig.heroTagline);
      if (siteConfig.heroSubTagline) setHeroSubTagline(siteConfig.heroSubTagline);
      if (siteConfig.heroSuiteTitle) setHeroSuiteTitle(siteConfig.heroSuiteTitle);
      if (siteConfig.tickerEnabled !== undefined) setTickerEnabled(Boolean(siteConfig.tickerEnabled));
      if (siteConfig.tickerText !== undefined) setTickerText(String(siteConfig.tickerText || ""));
      setIsMaintenance(Boolean(siteConfig.isMaintenanceMode || siteConfig.governanceMode === "MAINTENANCE"));
      if (siteConfig.maintenanceMessage) setMaintenanceMessage(siteConfig.maintenanceMessage);
      if (siteConfig.maintenanceEstimatedTime) setMaintenanceTime(siteConfig.maintenanceEstimatedTime);
    }
  }, [siteConfig]);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "system_config", "emergency_broadcast"),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data() || {};
          setEmergencyActive(Boolean(d.active));
          setEmergencyText(String(d.message || ""));
        }
      },
      () => {}
    );
    return () => unsub();
  }, []);

  const updateTabFlag = (
    tabId: string,
    patch: Partial<{ enabled: boolean; accessMode: TabAccessMode; customLabel: string; badge: string }>
  ) => {
    setFlagsDoc((prev) => ({
      ...prev,
      tabs: {
        ...prev.tabs,
        [tabId]: {
          ...prev.tabs[tabId],
          ...patch,
        },
      },
    }));
  };

  const handleSaveFlags = async () => {
    setSavingFlags(true);
    try {
      const saved = await saveSiteFeatureFlags(flagsDoc, user?.email || "Admin");
      setFlagsDoc(saved);
      if (addToast) addToast("Website menus & access rules saved live!", "success");
    } catch (err: any) {
      if (addToast) addToast("Save failed: " + (err?.message || "Permission error"), "error");
    } finally {
      setSavingFlags(false);
    }
  };

  const handleResetFlags = async () => {
    setSavingFlags(true);
    try {
      const saved = await saveSiteFeatureFlags(DEFAULT_FEATURE_FLAGS_DOC, user?.email || "Admin");
      setFlagsDoc(saved);
      if (addToast) addToast("Default menu settings restored.", "info");
    } finally {
      setSavingFlags(false);
    }
  };

  const handleSaveHeroAndTicker = async () => {
    setSavingHero(true);
    const payload = {
      heroTagline: heroTagline.trim() || "💻 Digital Support Hub",
      heroSubTagline: heroSubTagline.trim() || "TS Panchayat Technical Services Hub",
      heroSuiteTitle: heroSuiteTitle.trim() || "Telangana & AP e-Panchayat Digital Suite",
      tickerEnabled: Boolean(tickerEnabled),
      tickerText: tickerText.trim(),
      updatedAt: Date.now(),
      updatedBy: user?.email || "Admin",
    };
    try {
      await setDoc(doc(db, "site_settings", "home_page"), payload, { merge: true });
      await setDoc(doc(db, "settings", "site_config"), payload, { merge: true }).catch(() => {});
      if (setSiteConfig) setSiteConfig((prev: any) => ({ ...prev, ...payload }));
      if (addToast) addToast("Home page tagline & ticker updated live!", "success");
    } catch (err: any) {
      if (addToast) addToast("Update failed: " + (err?.message || "Unknown error"), "error");
    } finally {
      setSavingHero(false);
    }
  };

  const handleSaveMaintenanceAndEmergency = async () => {
    setSavingMaint(true);
    const maintPayload = {
      isMaintenanceMode: isMaintenance,
      governanceMode: isMaintenance ? "MAINTENANCE" : "LIVE",
      maintenanceMessage: maintenanceMessage.trim(),
      maintenanceEstimatedTime: maintenanceTime.trim(),
      updatedAt: Date.now(),
      updatedBy: user?.email || "Admin",
    };
    try {
      await setDoc(doc(db, "site_settings", "home_page"), maintPayload, { merge: true });
      await setDoc(doc(db, "settings", "site_config"), maintPayload, { merge: true }).catch(() => {});
      await setDoc(
        doc(db, "system_config", "emergency_broadcast"),
        {
          active: emergencyActive,
          message: emergencyText.trim(),
          timestamp: Date.now(),
          adminName: user?.fullName || user?.email || "Admin",
        },
        { merge: true }
      );
      if (setSiteConfig) setSiteConfig((prev: any) => ({ ...prev, ...maintPayload }));
      if (addToast) addToast("Maintenance & emergency alert settings saved!", "success");
    } catch (err: any) {
      if (addToast) addToast("Save failed: " + (err?.message || "Error"), "error");
    } finally {
      setSavingMaint(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 rounded-3xl p-6 text-white shadow-xl border border-indigo-500/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-400/30 mb-2">
              ⚡ Dynamic Website &amp; Feature Control Center
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
              <Sliders className="text-cyan-400" size={24} />
              <span>Dynamic Website &amp; Menu Control Hub</span>
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Toggle any website tool On/Off, switch Free vs Login Only access, or edit Home Hero taglines, Ticker, and Maintenance Mode live without editing code.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span
              className={`px-3 py-1.5 rounded-xl border ${
                isMaintenance
                  ? "bg-rose-500/20 border-rose-400/40 text-rose-200"
                  : "bg-emerald-500/20 border-emerald-400/40 text-emerald-200"
              }`}
            >
              {isMaintenance ? "🔴 Maintenance Active" : "🟢 Site is Live"}
            </span>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs w-fit">
        <button
          type="button"
          onClick={() => setActiveSubTab("flags")}
          className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
            activeSubTab === "flags"
              ? "bg-indigo-700 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Shield size={14} />
          <span>1. Tabs &amp; Login/Free Flags</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab("hero_text")}
          className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
            activeSubTab === "hero_text"
              ? "bg-indigo-700 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Sparkles size={14} />
          <span>2. Live Tagline &amp; Ticker</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab("maintenance")}
          className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
            activeSubTab === "maintenance"
              ? "bg-rose-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <AlertTriangle size={14} />
          <span>3. Maintenance &amp; Emergency Banner</span>
        </button>
      </div>

      {/* TAB 1: FEATURE FLAGS */}
      {activeSubTab === "flags" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                Menu Tabs Visibility &amp; Login Control
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Set each module as Public (Free), Login Required, or Admin Only — updates take effect live immediately.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetFlags}
                disabled={savingFlags}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>Reset Defaults</span>
              </button>
              <button
                type="button"
                onClick={handleSaveFlags}
                disabled={savingFlags}
                className="px-5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-60"
              >
                <Save size={14} />
                <span>{savingFlags ? "Saving..." : "Save Live Rules"}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {DEFAULT_TAB_FLAGS.map((defItem) => {
              const cfg = flagsDoc.tabs[defItem.id] || defItem;
              return (
                <div
                  key={defItem.id}
                  className={`p-4 rounded-2xl border transition-all space-y-3 ${
                    cfg.enabled
                      ? "bg-slate-50/50 border-slate-200"
                      : "bg-rose-50/40 border-rose-200 opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono text-slate-400 block">/{defItem.id}</span>
                      <div className="text-xs font-black text-slate-900 truncate">
                        {cfg.customLabel || defItem.defaultLabel}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateTabFlag(defItem.id, { enabled: !cfg.enabled })}
                      disabled={defItem.id === "home"}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-black flex items-center gap-1 cursor-pointer ${
                        cfg.enabled
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                          : "bg-rose-100 text-rose-700 border border-rose-200"
                      } disabled:opacity-50`}
                    >
                      {cfg.enabled ? <Eye size={12} /> : <EyeOff size={12} />}
                      <span>{cfg.enabled ? "Visible" : "Hidden"}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">
                        Access Level
                      </label>
                      <select
                        value={cfg.accessMode}
                        disabled={defItem.id === "home"}
                        onChange={(e) =>
                          updateTabFlag(defItem.id, { accessMode: e.target.value as TabAccessMode })
                        }
                        className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 outline-none"
                      >
                        <option value="free">🆓 Free (No Login)</option>
                        <option value="login">🔐 Login Required</option>
                        <option value="admin">🛡️ Admin Only</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1 flex items-center gap-1">
                        <Tag size={10} /> Badge Tag
                      </label>
                      <input
                        type="text"
                        value={cfg.badge || ""}
                        onChange={(e) => updateTabFlag(defItem.id, { badge: e.target.value })}
                        placeholder="NEW / HOT / LIVE"
                        maxLength={10}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">
                      Custom Menu Title Override (Optional)
                    </label>
                    <input
                      type="text"
                      value={cfg.customLabel || ""}
                      onChange={(e) => updateTabFlag(defItem.id, { customLabel: e.target.value })}
                      placeholder={defItem.defaultLabel}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-800 outline-none"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: LIVE HERO TEXT & TICKER */}
      {activeSubTab === "hero_text" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
                <Globe size={17} className="text-blue-600" />
                <span>Home Page Hero Text, Tagline &amp; Live Scrolling Ticker</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Saving changes here immediately updates the Home Hero banner and live announcement ticker.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveHeroAndTicker}
              disabled={savingHero}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-60"
            >
              <Save size={14} />
              <span>{savingHero ? "Saving..." : "Publish Live Changes"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1.5">
                Hero Bottom Tagline
              </label>
              <input
                type="text"
                value={heroTagline}
                onChange={(e) => setHeroTagline(e.target.value)}
                placeholder="💻 Digital Support Hub"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-900 outline-none focus:border-indigo-600 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1.5">
                Hero Top Subtitle
              </label>
              <input
                type="text"
                value={heroSubTagline}
                onChange={(e) => setHeroSubTagline(e.target.value)}
                placeholder="TS Panchayat Technical Services Hub"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-900 outline-none focus:border-indigo-600 focus:bg-white"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-black text-slate-700 mb-1.5">
                Hero Bottom Suite Label (English / Subtitle)
              </label>
              <input
                type="text"
                value={heroSuiteTitle}
                onChange={(e) => setHeroSuiteTitle(e.target.value)}
                placeholder="Telangana & AP e-Panchayat Digital Suite"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-900 outline-none focus:border-indigo-600 focus:bg-white"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 text-xs font-black text-amber-950">
                <Megaphone size={16} className="text-amber-700" />
                <span>Home Page Flash / Scrolling Announcement Banner</span>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-black text-slate-800 cursor-pointer bg-white px-3 py-1.5 rounded-xl border border-amber-200">
                <input
                  type="checkbox"
                  checked={tickerEnabled}
                  onChange={(e) => setTickerEnabled(e.target.checked)}
                  className="w-4 h-4 accent-amber-600"
                />
                <span>{tickerEnabled ? "🟢 Banner On" : "⚪ Banner Off"}</span>
              </label>
            </div>
            <input
              type="text"
              value={tickerText}
              onChange={(e) => setTickerText(e.target.value)}
              placeholder="e.g., Notice: New UBD update goes live today at 5:00 PM..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300 bg-white text-xs font-bold text-slate-900 outline-none focus:border-amber-600"
            />
          </div>
        </div>
      )}

      {/* TAB 3: MAINTENANCE & EMERGENCY */}
      {activeSubTab === "maintenance" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
                <AlertTriangle size={17} className="text-rose-600" />
                <span>Maintenance Mode &amp; Emergency Alert Controller</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Control maintenance mode or live emergency alert banners from here during system upgrades.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveMaintenanceAndEmergency}
              disabled={savingMaint}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-60"
            >
              <CheckCircle2 size={14} />
              <span>{savingMaint ? "Updating..." : "Apply Status Live"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900">Website Maintenance Mode</span>
                <label className="inline-flex items-center gap-2 text-xs font-black cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isMaintenance}
                    onChange={(e) => setIsMaintenance(e.target.checked)}
                    className="w-4 h-4 accent-rose-600"
                  />
                  <span>{isMaintenance ? "🔴 Maintenance ON" : "🟢 LIVE"}</span>
                </label>
              </div>
              <input
                type="text"
                value={maintenanceMessage}
                onChange={(e) => setMaintenanceMessage(e.target.value)}
                placeholder="Maintenance message"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
              />
              <input
                type="text"
                value={maintenanceTime}
                onChange={(e) => setMaintenanceTime(e.target.value)}
                placeholder="Estimated time"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
              />
            </div>

            <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-950">Emergency Broadcast Banner</span>
                <label className="inline-flex items-center gap-2 text-xs font-black cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emergencyActive}
                    onChange={(e) => setEmergencyActive(e.target.checked)}
                    className="w-4 h-4 accent-amber-600"
                  />
                  <span>{emergencyActive ? "🚨 Active" : "⚪ Off"}</span>
                </label>
              </div>
              <textarea
                rows={3}
                value={emergencyText}
                onChange={(e) => setEmergencyText(e.target.value)}
                placeholder="Enter urgent announcement message here..."
                className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-white text-xs font-bold outline-none"
              />
            </div>

            {/* Master Admin Security PIN Change Card */}
            <div className="md:col-span-2 p-4 rounded-2xl border border-indigo-200 bg-indigo-50/60 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs sm:text-sm font-black text-indigo-950 flex items-center gap-2">
                    <KeyRound size={16} className="text-indigo-700" />
                    <span>Change Master Admin Panel Security PIN (4–8 chars)</span>
                  </h4>
                  <p className="text-[11px] text-indigo-800/80 mt-0.5">
                    Update the Master Admin entry PIN immediately across all admin sessions.
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative flex-1 max-w-sm">
                  <input
                    type={showMasterPin ? "text" : "password"}
                    value={newMasterPin}
                    onChange={(e) => setNewMasterPin(e.target.value)}
                    maxLength={8}
                    placeholder="New Master Admin PIN (4–8 chars)"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-indigo-300 bg-white text-xs font-black tracking-widest outline-none focus:border-indigo-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowMasterPin((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 cursor-pointer"
                    aria-label="Toggle Master PIN visibility"
                  >
                    {showMasterPin ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleUpdateMasterAdminPin}
                  disabled={savingMasterPin || newMasterPin.trim().length < 4}
                  className="px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <KeyRound size={14} />
                  <span>{savingMasterPin ? "Updating PIN..." : "Update Master Admin PIN"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
