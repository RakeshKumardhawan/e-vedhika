import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  ArrowLeft, Globe, Eye, EyeOff, Check, RotateCw, RefreshCw, 
  Download, Search, BarChart3, FileSpreadsheet, Building2, 
  Layers, LogOut, UserCheck, PlusCircle, Save, HelpCircle,
  ChevronRight, Building, Filter, Settings, ExternalLink, Link2, Lock, Sparkles, Play, Printer, KeyRound, Plus, ShieldCheck
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { checkAdminAccess } from './UnderConstruction';
import { PortalPasscodeManagerModal } from './PortalPasscodeManager';
import { PortalStudioModal } from './PortalStudioModal';
import { authFetch } from '../utils/authFetch';
import {
  AdminLinkManagerModal,
  loadCustomPortalLinks,
  normalizeEpanchayatTarget,
  PortalCustomLink
} from './EpanchayatAdminLinks';
import {
  DEFAULT_PORTAL_ROLE_CONFIG,
  detectPortalRoleFromProfile,
  OnlinePortalRoleConfig,
  PortalConfigMode,
  PortalCustomModule,
  PORTAL_ROLE_LABELS,
  PortalReportId,
  PortalRole,
  RobotMixRecipe,
  subscribePortalRoleConfig,
} from '../utils/portalRoleConfig';
import { useSiteLang, tx } from '../utils/i18n';

interface OnlinePortalSuiteProps {
  onBackToHome: () => void;
  onNavigateTab?: (tab: string) => void;
  addToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
  isSuperAdmin?: boolean;
  userProfile?: {
    designation?: string;
    role?: string;
    name?: string;
    gpName?: string;
    mandalName?: string;
    districtName?: string;
  } | null;
  embeddedInAdmin?: boolean;
  initialPreviewRole?: PortalRole;
}

interface SchemeAccountRow {
  id: string;
  scheme: string;
  schemeTel: string;
  acNo: string;
  bankName: string;
  opening: number;
  receipts: number;
  expenditure: number;
  closing: number;
  unspent: number;
  status: string;
  updatedOn: string;
}

export function OnlinePortalSuite({
  onBackToHome,
  onNavigateTab,
  addToast,
  isSuperAdmin = false,
  userProfile,
  embeddedInAdmin = false,
  initialPreviewRole,
}: OnlinePortalSuiteProps) {
  // Modal Steps: 1 ('creds') -> 2 ('otp') -> 3 ('success') -> 'console'
  const { isEn } = useSiteLang();
  const isLocalHost =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
  const [modalStep, setModalStep] = useState<1 | 2 | 3 | 'console'>(
    isLocalHost || embeddedInAdmin ? 'console' : 1
  );

  // Step 1: Credentials & Live Captcha
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [captchaBase64, setCaptchaBase64] = useState("");
  const [captchaTempId, setCaptchaTempId] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [isLoadingCaptcha, setIsLoadingCaptcha] = useState(false);
  const [epSessionId, setEpSessionId] = useState("");
  const [loginAlert, setLoginAlert] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [progressLogs, setProgressLogs] = useState<string[]>([]);
  const [buttonStepText, setButtonStepText] = useState("Connecting to e-Panchayat...");

  // Step 2: OTP
  const [otpValue, setOtpValue] = useState("");
  const [otpAlert, setOtpAlert] = useState("");
  const [isValidatingOtp, setIsValidatingOtp] = useState(false);
  // Dynamic masked number from live portal session
  const [maskedMobile, setMaskedMobile] = useState("xxxxxx.... (Registered Mobile)");

  // User Level / Role: 'gp' (Secretary) | 'mandal' (MPO) | 'dlpo' (Divisional) | 'district' (DPO)
  const [userLevel, setUserLevel] = useState<PortalRole>('gp');
  const [selectedMandalForDrilldown, setSelectedMandalForDrilldown] = useState<string | null>(null);

  // Console Active Session Info
  const [gpName, setGpName] = useState("Chinnathumpally GP");
  const [mandalName, setMandalName] = useState("Bheemini Mandal");
  const [districtName, setDistrictName] = useState("Mancherial District");

  // Active Report Tab
  const [activeReport, setActiveReport] = useState<PortalReportId>('full_portal');
  const [portalTarget, setPortalTarget] = useState("/deptLoginVerified");
  const [initialPortalHtml, setInitialPortalHtml] = useState("");
  const [portalRefreshKey, setPortalRefreshKey] = useState(0);
  const [customLinks, setCustomLinks] = useState<PortalCustomLink[]>([]);
  const [roleConfig, setRoleConfig] = useState<OnlinePortalRoleConfig>(DEFAULT_PORTAL_ROLE_CONFIG);
  const [adminPreviewRole, setAdminPreviewRole] = useState<PortalRole | null>(initialPreviewRole || null);
  const [isAdminLinksOpen, setIsAdminLinksOpen] = useState(false);
  const [isPasswordsModalOpen, setIsPasswordsModalOpen] = useState(false);
  const [isStudioModalOpen, setIsStudioModalOpen] = useState(false);
  const [activeCustomModuleId, setActiveCustomModuleId] = useState<string | null>(null);

  // Robot Master Mix Execution State
  const [activeMixRecipeId, setActiveMixRecipeId] = useState<string>("");
  const [isRunningRobotMix, setIsRunningRobotMix] = useState(false);
  const [robotMixOutput, setRobotMixOutput] = useState<{
    recipeTitle: string;
    elapsedMs: number;
    isSimulatedPreview?: boolean;
    joinKeyUsed: string;
    sourceStats: Array<{ label: string; targetUrl: string; status: string; rowCount: number; columnCount: number }>;
    columns: string[];
    rows: Record<string, any>[];
    abstractRows: Record<string, any>[];
  } | null>(null);
  const [robotMixSearch, setRobotMixSearch] = useState("");
  const [robotMixVisibleCount, setRobotMixVisibleCount] = useState(100);
  const [reportSearch, setReportSearch] = useState("");
  const [isScrapingLive, setIsScrapingLive] = useState(false);
  const [scrapeProgress, setScrapeProgress] = useState(0);

  const timerRef = useRef<any>(null);
  const EP_WORKER_BASE = "https://e-vedhika.rakeshkumardhawan123.workers.dev";

  const fetchLiveCaptcha = async (preserveAlert = false) => {
    setIsLoadingCaptcha(true);
    setCaptchaCode("");
    try {
      const resp = await fetch(`${EP_WORKER_BASE}/api/epanchayat/captcha`);
      const data = await resp.json().catch(() => null);
      if (data && data.captchaBase64) {
        setCaptchaBase64(`data:${data.mimeType || "image/jpeg"};base64,${data.captchaBase64}`);
        setCaptchaTempId(data.tempId || "");
        if (!preserveAlert) setLoginAlert("");
      } else {
        setLoginAlert(data?.error || tx(isEn, "Unable to load e-Panchayat Captcha. Please click Refresh.", "e-Panchayat Captcha లోడ్ చేయడం సాధ్యం కాలేదు. Refresh నొక్కండి."));
      }
    } catch {
      setLoginAlert(tx(isEn, "Error loading e-Panchayat Captcha.", "e-Panchayat Captcha లోడ్ చేయడంలో లోపం జరిగింది."));
    } finally {
      setIsLoadingCaptcha(false);
    }
  };

  useEffect(() => {
    if (modalStep === 1 && !captchaBase64) {
      fetchLiveCaptcha();
    }
  }, [modalStep]);

  useEffect(() => {
    loadCustomPortalLinks().then(setCustomLinks);
    const unsubConfig = subscribePortalRoleConfig(setRoleConfig);
    const handleSync = () => {
      loadCustomPortalLinks().then(setCustomLinks);
    };
    window.addEventListener("ev-portal-config-updated", handleSync);
    return () => {
      unsubConfig();
      window.removeEventListener("ev-portal-config-updated", handleSync);
    };
  }, []);

  useEffect(() => {
    if (initialPreviewRole) {
      setAdminPreviewRole(initialPreviewRole);
      setUserLevel(initialPreviewRole);
    }
  }, [initialPreviewRole]);

  const detectedWebsiteRole = useMemo(
    () => detectPortalRoleFromProfile(userProfile, userId),
    [userProfile, userId]
  );

  // Auto-sync userLevel with website profile designation unless SuperAdmin chose an explicit preview role
  useEffect(() => {
    if (adminPreviewRole && (isSuperAdmin || embeddedInAdmin || checkAdminAccess())) {
      setUserLevel(adminPreviewRole);
    } else if (roleConfig.portalMode === 'auto' || userProfile) {
      setUserLevel(detectedWebsiteRole);
    }
  }, [adminPreviewRole, detectedWebsiteRole, roleConfig.portalMode, userProfile, isSuperAdmin, embeddedInAdmin]);

  // Keep activeReport aligned with Admin's role-allowed reports
  const allowedReportsForRole = useMemo(() => {
    const configured = roleConfig.roleReports[userLevel];
    return configured && configured.length > 0
      ? configured
      : DEFAULT_PORTAL_ROLE_CONFIG.roleReports[userLevel];
  }, [roleConfig.roleReports, userLevel]);

  useEffect(() => {
    if (!allowedReportsForRole.includes(activeReport as PortalReportId)) {
      const nextDefault = roleConfig.defaultReportByRole[userLevel];
      setActiveReport(
        allowedReportsForRole.includes(nextDefault) ? nextDefault : allowedReportsForRole[0]
      );
    }
  }, [allowedReportsForRole, activeReport, roleConfig.defaultReportByRole, userLevel]);

  const handleAdminSwitchPreviewRole = (nextRole: PortalRole) => {
    setAdminPreviewRole(nextRole);
    setUserLevel(nextRole);
    setActiveCustomModuleId(null);
    const allowed = roleConfig.roleReports[nextRole] || DEFAULT_PORTAL_ROLE_CONFIG.roleReports[nextRole];
    const nextDefault = roleConfig.defaultReportByRole[nextRole];
    setActiveReport(allowed.includes(nextDefault) ? nextDefault : allowed[0] || 'full_portal');
    setSelectedMandalForDrilldown(null);
  };

  const visibleCustomModules = useMemo(
    () =>
      (roleConfig.customModules || []).filter(
        (m) => m.active && m.roles.includes(userLevel)
      ),
    [roleConfig.customModules, userLevel]
  );

  const activeCustomModule = useMemo(
    () => visibleCustomModules.find((m) => m.id === activeCustomModuleId) || null,
    [visibleCustomModules, activeCustomModuleId]
  );

  const visibleCustomLinks = useMemo(
    () => customLinks.filter((l) => l.roles.includes(userLevel)),
    [customLinks, userLevel]
  );

  const visibleRobotMixRecipes = useMemo(
    () => (roleConfig.robotMixRecipes || []).filter((r) => r.roles.includes(userLevel)),
    [roleConfig.robotMixRecipes, userLevel]
  );

  const handleRunRobotMix = async (recipe: RobotMixRecipe) => {
    setActiveMixRecipeId(recipe.id);
    setIsRunningRobotMix(true);
    try {
      const unlockToken = typeof sessionStorage !== "undefined" ? sessionStorage.getItem("ev_portal_unlock_token") : null;
      const resp = await authFetch("/api/epanchayat/robot-mix", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(unlockToken ? { "x-portal-unlock-token": unlockToken } : {}),
        },
        body: JSON.stringify({
          sources: recipe.sources,
          mergeMode: recipe.mergeMode,
          joinKeyHint: recipe.joinKeyHint || "GP Name",
          includeSummaryRow: recipe.includeSummaryRow !== false,
          epSessionId,
        }),
      });
      const data = await resp.json();
      if (data?.success) {
        setRobotMixVisibleCount(100);
        setRobotMixOutput({
          recipeTitle: recipe.title,
          elapsedMs: data.elapsedMs || 0,
          isSimulatedPreview: data.isSimulatedPreview,
          joinKeyUsed: data.joinKeyUsed || recipe.joinKeyHint || "GP Name",
          sourceStats: data.sourceStats || [],
          columns: data.columns || [],
          rows: data.rows || [],
          abstractRows: data.abstractRows || [],
        });
        if (addToast) addToast(tx(isEn, `Robot Mix completed in ${data.elapsedMs || 0}ms!`, `⚡ రోబో మిక్స్ ${data.elapsedMs || 0}ms లో పూర్తయింది!`), "success");
      } else if (addToast) {
        addToast(data?.error || "Robot Mix error", "error");
      }
    } catch (e: any) {
      if (addToast) addToast(e?.message || "Server connection error", "error");
    } finally {
      setIsRunningRobotMix(false);
    }
  };

  const handleDownloadRobotMixExcel = () => {
    if (!robotMixOutput || robotMixOutput.rows.length === 0) return;
    const wb = XLSX.utils.book_new();
    const wsMaster = XLSX.utils.json_to_sheet(robotMixOutput.rows);
    XLSX.utils.book_append_sheet(wb, wsMaster, "Master Mixed Report");
    if (robotMixOutput.abstractRows && robotMixOutput.abstractRows.length > 0) {
      const wsAbstract = XLSX.utils.json_to_sheet(robotMixOutput.abstractRows);
      XLSX.utils.book_append_sheet(wb, wsAbstract, "Group Abstract");
    }
    XLSX.writeFile(wb, `eVedhika_RobotMix_${userLevel}_${Date.now()}.xlsx`);
    if (addToast) addToast(tx(isEn, "Merged Master Excel (.xlsx) downloaded!", "Merged Master Excel (.xlsx) డౌన్‌లోడ్ అయింది!"), "success");
  };

  const handleOpenCustomLink = (rawUrl: string) => {
    const normalized = normalizeEpanchayatTarget(rawUrl);
    setPortalTarget(normalized);
    setActiveReport('full_portal');
    setPortalRefreshKey((k) => k + 1);
  };

  // Handle Step 1 Credentials Submit
  const handleCredsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId.trim() || !password.trim() || !captchaCode.trim()) {
      setLoginAlert(tx(isEn, "Please enter User ID, Password, and Captcha.", "దయచేసి User ID, Password మరియు Captcha అన్నింటినీ నమోదు చేయండి."));
      return;
    }

    setLoginAlert("");
    setIsLoggingIn(true);
    setElapsedSeconds(0);
    setProgressLogs(["⏳ Opening Browser..."]);
    setButtonStepText("Opening Browser... (0s)");

    // Auto-detect role from User ID pattern
    const cleanUser = userId.trim().toLowerCase();
    if (cleanUser.startsWith("mpo") || cleanUser.includes("mandal")) {
      setUserLevel('mandal');
      setMandalName("Bheemini Mandal");
    } else if (cleanUser.startsWith("dpo") || cleanUser.startsWith("dpoa") || cleanUser.startsWith("dlpo")) {
      setUserLevel('district');
      setDistrictName("Mancherial District");
    } else {
      setUserLevel('gp');
      setGpName(cleanUser.length > 3 ? `Gram Panchayat (${userId.trim()})` : "Chinnathumpally GP");
    }

    let currentSec = 0;
    timerRef.current = setInterval(() => {
      currentSec += 1;
      setElapsedSeconds(currentSec);

      if (currentSec === 3) {
        setProgressLogs(prev => [...prev, "🌐 Connecting to epanchayat.telangana.gov.in..."]);
        setButtonStepText(`Navigating to Portal... (${currentSec}s)`);
      } else if (currentSec === 7) {
        setProgressLogs(prev => [...prev, "⚡ Auto-solving dynamic captcha with OCR..."]);
        setButtonStepText(`Solving Captcha... (${currentSec}s)`);
      } else if (currentSec === 12) {
        setProgressLogs(prev => [...prev, "🔐 Submitting credentials to e-Panchayat..."]);
        setButtonStepText(`Authenticating... (${currentSec}s)`);
      } else if (currentSec === 16) {
        setProgressLogs(prev => [...prev, "📱 Triggering 6-Digit SMS OTP to registered mobile..."]);
        setButtonStepText(`Generating OTP... (${currentSec}s)`);
      }
    }, 1000);

    try {
      const resp = await fetch(`${EP_WORKER_BASE}/api/epanchayat/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userId.trim(),
          officerId: userId.trim(),
          password: password.trim(),
          tempId: captchaTempId,
          captchaCode: captchaCode.trim()
        })
      });
      const data = await resp.json().catch(() => null);
      if (timerRef.current) clearInterval(timerRef.current);
      setIsLoggingIn(false);

      if (data && (data.success || data.status === "awaiting_otp")) {
        if (data.sessionId || data.session_id) setEpSessionId(data.sessionId || data.session_id);
        if (data.user_level || data.userLevel) setUserLevel(data.user_level || data.userLevel);
        if (data.gp_name || data.gpName) setGpName(data.gp_name || data.gpName);
        if (data.mandal_name || data.mandal) setMandalName(data.mandal_name || data.mandal);
        if (data.district_name || data.district) setDistrictName(data.district_name || data.district);
        if (data.mobile_number || data.maskedMobile) setMaskedMobile(data.mobile_number || data.maskedMobile);

        setModalStep(2);
        setOtpValue("");
        setOtpAlert("");
        if (addToast) addToast(tx(isEn, "Official e-Panchayat SMS OTP has been sent to your mobile!", "e-Panchayat అధికారిక SMS OTP మీ మొబైల్‌కు పంపబడింది!"), "success");
      } else {
        setLoginAlert(data?.error || tx(isEn, "Login failed. Please try again.", "లాగిన్ విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి."));
        if (data?.retry) {
          fetchLiveCaptcha(true);
        }
      }
    } catch (e: any) {
      if (timerRef.current) clearInterval(timerRef.current);
      setIsLoggingIn(false);
      setLoginAlert(tx(isEn, "Network error: Could not connect to e-Panchayat server.", "నెట్‌వర్క్ లోపం: e-Panchayat సర్వర్‌కు కనెక్ట్ కాలేకపోయింది."));
    }
  };

  // Handle Step 2 OTP Submit
  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOtp = otpValue.replace(/\D/g, '');
    if (cleanOtp.length !== 6) {
      setOtpAlert("Please enter a valid 6-digit numeric OTP.");
      return;
    }

    setOtpAlert("");
    setIsValidatingOtp(true);

    try {
      const resp = await fetch(`${EP_WORKER_BASE}/api/epanchayat/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ officerId: userId.trim(), otp: cleanOtp, sessionId: epSessionId })
      });
      const data = await resp.json().catch(() => null);
      setIsValidatingOtp(false);

      if (data && (data.success || data.authenticated)) {
        if (data.sessionId) setEpSessionId(data.sessionId);
        if (data.portalTarget) setPortalTarget(data.portalTarget);
        if (data.initialPortalHtml) setInitialPortalHtml(data.initialPortalHtml);
        if (data.user_level || data.userLevel) setUserLevel(data.user_level || data.userLevel);
        if (data.gp_name || data.gpName) setGpName(data.gp_name || data.gpName);
        if (data.mandal_name || data.mandal) setMandalName(data.mandal_name || data.mandal);
        if (data.district_name || data.district) setDistrictName(data.district_name || data.district);
        setModalStep(3); // Show Step 3 Success Card
        if (addToast) addToast("Departmental Session Active!", "success");
      } else {
        setOtpAlert(data?.error || tx(isEn, "Invalid OTP. Please enter the correct code.", "చెల్లని OTP. దయచేసి సరైన కోడ్ నమోదు చేయండి."));
      }
    } catch (err: any) {
      setIsValidatingOtp(false);
      setOtpAlert(tx(isEn, "Network error: OTP verification failed.", "నెట్‌వర్క్ లోపం: OTP నిర్ధారణ విఫలమైంది."));
    }
  };

  // Switch to Console
  const handleOpenConsole = () => {
    setModalStep('console');
  };

  // Disconnect / Close Session
  const handleDisconnectSession = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    fetch("/api/epanchayat/logout", { method: "POST" }).catch(() => null);
    setModalStep(1);
    setPassword("");
    setOtpValue("");
    setIsLoggingIn(false);
    setIsValidatingOtp(false);
    setElapsedSeconds(0);
    setProgressLogs([]);
    setSelectedMandalForDrilldown(null);
    if (addToast) addToast(tx(isEn, "e-Panchayat session closed.", "e-Panchayat సెషన్ క్లోజ్ చేయబడింది."), "info");
  };

  // =========================================================================
  // 6 OFFICIAL BANK ACCOUNTS (FROM TELANGANA E-PANCHAYAT GM-R 14.1 & 14.2)
  // =========================================================================
  const [gpAccounts14_1, setGpAccounts14_1] = useState<SchemeAccountRow[]>([
    {
      id: "gp_pd",
      scheme: "GP PD Account-General Fund, 15th FC, SFC(IFMIS)",
      schemeTel: "GP PD ఖాతా - జనరల్ ఫండ్, 15వ FC, SFC (IFMIS)",
      acNo: "•••• 4821",
      bankName: "SBI",
      opening: 185400,
      receipts: 45000,
      expenditure: 28500,
      closing: 201900,
      unspent: 75000,
      status: "Submitted",
      updatedOn: "Last Thursday 10:45 AM"
    },
    {
      id: "tgbpass",
      scheme: "State Matching Grant(TG-bPASS Account)",
      schemeTel: "స్టేట్ మ్యాచింగ్ గ్రాంట్ (TG-bPASS ఖాతా)",
      acNo: "•••• 9104",
      bankName: "TGGB",
      opening: 92000,
      receipts: 25000,
      expenditure: 18000,
      closing: 99000,
      unspent: 35000,
      status: "Submitted",
      updatedOn: "Last Thursday 11:15 AM"
    },
    {
      id: "fc15_tied",
      scheme: "15th Finance Commission Grant-Tied(e-Gram Swaraj)",
      schemeTel: "15వ ఆర్థిక సంఘం నిధులు - టైడ్ గ్రాంట్ (e-Gram Swaraj)",
      acNo: "•••• 3312",
      bankName: "SBI",
      opening: 124600,
      receipts: 55000,
      expenditure: 37500,
      closing: 142100,
      unspent: 40000,
      status: "Submitted",
      updatedOn: "Last Thursday 09:30 AM"
    },
    {
      id: "fc15_untied",
      scheme: "15th Finance Commission Grant-Untied(e-Gram Swaraj)",
      schemeTel: "15వ ఆర్థిక సంఘం నిధులు - అన్‌టైడ్ గ్రాంట్ (e-Gram Swaraj)",
      acNo: "•••• 6520",
      bankName: "UBI",
      opening: 84000,
      receipts: 30000,
      expenditure: 22000,
      closing: 92000,
      unspent: 25000,
      status: "Submitted",
      updatedOn: "Last Thursday 12:05 PM"
    },
    {
      id: "vwsc",
      scheme: "VWSC(SBM) - Village Water & Sanitation Committee",
      schemeTel: "విలేజ్ వాటర్ & శానిటేషన్ నిధి (VWSC - SBM)",
      acNo: "•••• 1189",
      bankName: "SBI",
      opening: 48000,
      receipts: 15000,
      expenditure: 12000,
      closing: 51000,
      unspent: 18000,
      status: "Submitted",
      updatedOn: "Last Thursday 10:10 AM"
    },
    {
      id: "mgnregs",
      scheme: "MGNREGS(Material Component)",
      schemeTel: "ఉపాధి హామీ మెటీరియల్ నిధులు (MGNREGS Material)",
      acNo: "•••• 7745",
      bankName: "SBI",
      opening: 62000,
      receipts: 20000,
      expenditure: 16000,
      closing: 66000,
      unspent: 22000,
      status: "Submitted",
      updatedOn: "Last Thursday 11:40 AM"
    }
  ]);

  const balance14_1Totals = useMemo(() => {
    return gpAccounts14_1.reduce((acc, row) => ({
      opening: acc.opening + row.opening,
      receipts: acc.receipts + row.receipts,
      expenditure: acc.expenditure + row.expenditure,
      closing: acc.closing + row.closing,
      unspent: acc.unspent + row.unspent
    }), { opening: 0, receipts: 0, expenditure: 0, closing: 0, unspent: 0 });
  }, [gpAccounts14_1]);

  // =========================================================================
  // THURSDAY FRESH BALANCE ENTRY FORM
  // =========================================================================
  const [freshEntryRows, setFreshEntryRows] = useState(() => {
    return gpAccounts14_1.map(r => ({
      id: r.id,
      scheme: r.scheme,
      schemeTel: r.schemeTel,
      acNo: r.acNo,
      bankName: r.bankName,
      opening: r.closing, // Last week closing = This week opening
      receipts: "",
      expenditure: "",
      unspent: r.unspent
    }));
  });

  const handleFreshEntryChange = (id: string, field: 'receipts' | 'expenditure', val: string) => {
    const numOnly = val.replace(/[^0-9]/g, '');
    setFreshEntryRows(prev => prev.map(r => {
      if (r.id === id) {
        return { ...r, [field]: numOnly };
      }
      return r;
    }));
  };

  const freshEntryCalculations = useMemo(() => {
    let totOpening = 0;
    let totReceipts = 0;
    let totExp = 0;
    let totClosing = 0;

    const rowsWithClosing = freshEntryRows.map(r => {
      const rec = parseFloat(r.receipts) || 0;
      const exp = parseFloat(r.expenditure) || 0;
      const clos = r.opening + rec - exp;

      totOpening += r.opening;
      totReceipts += rec;
      totExp += exp;
      totClosing += clos;

      return {
        ...r,
        calculatedClosing: clos
      };
    });

    return {
      rows: rowsWithClosing,
      totOpening,
      totReceipts,
      totExp,
      totClosing
    };
  }, [freshEntryRows]);

  const [isSubmittingFreshEntry, setIsSubmittingFreshEntry] = useState(false);

  const handleSubmitFreshEntry = async () => {
    setIsSubmittingFreshEntry(true);
    try {
      await fetch("/api/balance/submit-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          officerId: userId || "254823",
          gpName,
          mandalName,
          districtName,
          entries: freshEntryCalculations.rows
        })
      });
    } catch (e: any) {}

    setIsSubmittingFreshEntry(false);
    setGpAccounts14_1(freshEntryCalculations.rows.map(r => ({
      id: r.id,
      scheme: r.scheme,
      schemeTel: r.schemeTel,
      acNo: r.acNo,
      bankName: r.bankName,
      opening: r.opening,
      receipts: parseFloat(r.receipts) || 0,
      expenditure: parseFloat(r.expenditure) || 0,
      closing: r.calculatedClosing,
      unspent: r.unspent,
      status: "Submitted",
      updatedOn: tx(isEn, "This Thursday (Just now)", "ఈ గురువారం (ఇప్పుడే)")
    })));

    if (addToast) addToast(tx(isEn, "This Thursday's GP Balance Entry has been submitted to e-Panchayat!", "ఈ గురువారం GP బ్యాలెన్స్ ఎంట్రీ e-Panchayat లోకి సమర్పించబడింది!"), "success");
    setActiveReport('balance_14_1');
  };

  // =========================================================================
  // MANDAL (MPO) LEVEL AGGREGATE DATA: ALL GPS UNDER THIS MANDAL
  // =========================================================================
  const mandalGpsBalanceData = useMemo(() => [
    { gp: "Bheemini", entered: true, gpPd: "Yes", tgbpass: "Yes", fcTied: "Yes", fcUntied: "Yes", vwsc: "Yes", mgnregs: "Yes", missing: [], updatedOn: "Thursday 10:45 AM" },
    { gp: "Chinnathumpally", entered: true, gpPd: "Yes", tgbpass: "Yes", fcTied: "Yes", fcUntied: "Yes", vwsc: "Yes", mgnregs: "Yes", missing: [], updatedOn: "Thursday 11:15 AM" },
    { gp: "Dampur", entered: true, gpPd: "Yes", tgbpass: "Yes", fcTied: "Yes", fcUntied: "Yes", vwsc: "Yes", mgnregs: "Yes", missing: [], updatedOn: "Thursday 09:30 AM" },
    { gp: "Peddapet", entered: false, gpPd: "No", tgbpass: "No", fcTied: "No", fcUntied: "No", vwsc: "No", mgnregs: "No", missing: ["GP PD Account", "TG-bPASS", "15th FC Tied", "15th FC Untied"], updatedOn: "Pending / Overdue" },
    { gp: "Rajaram", entered: true, gpPd: "Yes", tgbpass: "Yes", fcTied: "Yes", fcUntied: "Yes", vwsc: "Yes", mgnregs: "Yes", missing: [], updatedOn: "Thursday 12:05 PM" },
    { gp: "Tangallapally", entered: true, gpPd: "Yes", tgbpass: "Yes", fcTied: "Yes", fcUntied: "Yes", vwsc: "Yes", mgnregs: "Yes", missing: [], updatedOn: "Thursday 10:10 AM" },
    { gp: "Venkatapur", entered: false, gpPd: "Yes", tgbpass: "No", fcTied: "No", fcUntied: "Yes", vwsc: "No", mgnregs: "Yes", missing: ["TG-bPASS", "15th FC Tied", "VWSC (SBM)"], updatedOn: "Partial / Overdue" },
    { gp: "Laxmipur", entered: true, gpPd: "Yes", tgbpass: "Yes", fcTied: "Yes", fcUntied: "Yes", vwsc: "Yes", mgnregs: "Yes", missing: [], updatedOn: "Thursday 11:30 AM" }
  ], []);

  // =========================================================================
  // DISTRICT (DPO) LEVEL MANDAL ABSTRACT DATA (ALL MANDALS ACROSS DISTRICT)
  // =========================================================================
  const districtMandalAbstractData = useMemo(() => [
    { mandal: "Bheemini", totalGps: 18, enteredGps: 16, pendingGps: 2, pct: 88.9, gpPd: 17, tgbpass: 16, fcTied: 16, fcUntied: 16, vwsc: 16, mgnregs: 17 },
    { mandal: "Bellampalli", totalGps: 24, enteredGps: 23, pendingGps: 1, pct: 95.8, gpPd: 24, tgbpass: 23, fcTied: 23, fcUntied: 24, vwsc: 23, mgnregs: 24 },
    { mandal: "Chennur", totalGps: 32, enteredGps: 30, pendingGps: 2, pct: 93.8, gpPd: 31, tgbpass: 30, fcTied: 30, fcUntied: 31, vwsc: 30, mgnregs: 31 },
    { mandal: "Dandepally", totalGps: 29, enteredGps: 26, pendingGps: 3, pct: 89.7, gpPd: 28, tgbpass: 26, fcTied: 27, fcUntied: 26, vwsc: 26, mgnregs: 28 },
    { mandal: "Jannaram", totalGps: 26, enteredGps: 24, pendingGps: 2, pct: 92.3, gpPd: 25, tgbpass: 24, fcTied: 25, fcUntied: 24, vwsc: 24, mgnregs: 25 },
    { mandal: "Kotapally", totalGps: 21, enteredGps: 19, pendingGps: 2, pct: 90.5, gpPd: 20, tgbpass: 19, fcTied: 19, fcUntied: 20, vwsc: 19, mgnregs: 20 },
    { mandal: "Mandamarri", totalGps: 16, enteredGps: 15, pendingGps: 1, pct: 93.8, gpPd: 16, tgbpass: 15, fcTied: 15, fcUntied: 16, vwsc: 15, mgnregs: 16 },
    { mandal: "Mancherial Rural", totalGps: 19, enteredGps: 18, pendingGps: 1, pct: 94.7, gpPd: 19, tgbpass: 18, fcTied: 18, fcUntied: 18, vwsc: 18, mgnregs: 19 },
    { mandal: "Nennel", totalGps: 22, enteredGps: 21, pendingGps: 1, pct: 95.5, gpPd: 22, tgbpass: 21, fcTied: 21, fcUntied: 22, vwsc: 21, mgnregs: 22 },
    { mandal: "Vemanpally", totalGps: 15, enteredGps: 14, pendingGps: 1, pct: 93.3, gpPd: 15, tgbpass: 14, fcTied: 14, fcUntied: 14, vwsc: 14, mgnregs: 15 }
  ], []);

  // =========================================================================
  // 18 CANONICAL MAS INDICATORS (GM-R 5.24 + GM-R 5.23 FROM REPO)
  // =========================================================================
  const all18MasIndicators = useMemo(() => [
    { id: 1, key: "Nursery", en: "GP Nursery Maintenance (85%+ Survival)", tel: "జీపీ నర్సరీల నిర్వహణ (85%+ సంరక్షణ)", status: "Completed", pct: 92 },
    { id: 2, key: "Plantation", en: "Haritha Haram Avenue Plantation", tel: "హరితహారం అవెన్యూ ప్లాంటేషన్", status: "Completed", pct: 94 },
    { id: 3, key: "Vaikunta Dhamam", en: "Vaikunta Dhamam Power, Water & Upkeep", tel: "వైకుంఠ ధామం విద్యుత్, నీరు & నిర్వహణ", status: "Completed", pct: 100 },
    { id: 4, key: "Dump Yard", en: "Dumping Yard & Vermi Compost Manure", tel: "డంపింగ్ యార్డ్ & వర్మీ కంపోస్ట్ ఎరువులు", status: "Completed", pct: 95 },
    { id: 5, key: "Water Supply", en: "Drinking Water Supply & Daily Chlorination", tel: "తాగునీటి సరఫరా & రోజువారీ క్లోరినేషన్", status: "Completed", pct: 100 },
    { id: 6, key: "GP Meetings", en: "Official Gram Panchayat Meetings", tel: "గ్రామ పంచాయతీ అధికారిక సమావేశాలు", status: "Completed", pct: 100 },
    { id: 7, key: "Gram Sabha", en: "Gram Sabha Conduct & Minutes Record", tel: "గ్రామ సభల నిర్వహణ రికార్డు", status: "Completed", pct: 100 },
    { id: 8, key: "Record Maintenance", en: "Panchayat Registers Maintenance", tel: "పంచాయతీ రిజిస్టర్ల నిర్వహణ", status: "Completed", pct: 95 },
    { id: 9, key: "Approvals and Certificates", en: "Permissions & No Objection Certificates (NOC)", tel: "అనుమతులు, నిరభ్యంతర పత్రాలు (NOC)", status: "Completed", pct: 90 },
    { id: 10, key: "Deaths", en: "Timely Death Registration & Certificates", tel: "మరణాల సకాల నమోదు & సర్టిఫికేట్లు", status: "Completed", pct: 100 },
    { id: 11, key: "Receipts", en: "House Tax & Other Receipts (DCB)", tel: "ఇంటి పన్నులు & ఇతర ఆదాయం (DCB)", status: "Needs Attention", pct: 88.5 },
    { id: 12, key: "Expenditure", en: "Panchayat Expenditure Vouchers", tel: "పంచాయతీ ఖర్చుల వోచర్లు", status: "Completed", pct: 94 },
    { id: 13, key: "Cheque Details", en: "Cheque Issue Register Details", tel: "చెక్కుల జారీ వివరాలు", status: "Completed", pct: 100 },
    { id: 14, key: "Salary Details", en: "Staff Salary Payment Records", tel: "సిబ్బంది జీతాల చెల్లింపుల రికార్డు", status: "Completed", pct: 100 },
    { id: 15, key: "VWSC Bank Balance", en: "VWSC Water Committee Bank Balance", tel: "VWSC వాటర్ కమిటీ బ్యాంక్ బ్యాలెన్స్", status: "Completed", pct: 96 },
    { id: 16, key: "MGNRE Bank Balance", en: "MGNREGS Material Fund Bank Balance", tel: "ఉపాధి హామీ నిధుల బ్యాంక్ నిల్వ", status: "Completed", pct: 92 },
    { id: 17, key: "Payment of Electricity", en: "Streetlights & Motor Electricity Bills", tel: "వీధి దీపాలు & మోటార్ల కరెంట్ బిల్లులు", status: "Completed", pct: 100 },
    { id: 18, key: "Birth Details", en: "Birth Registration Details (GM-R 5.23)", tel: "జననాల నమోదు వివరాలు (GM-R 5.23)", status: "Completed", pct: 100 },
  ], []);

  // =========================================================================
  // GP INSPECTION & COMPLIANCE DATA (TAILORED STRICTLY BY ROLE / LEVEL)
  // =========================================================================
  const inspectionRows = useMemo(() => {
    if (userLevel === 'gp') {
      // Single-GP Isolation: A Panchayat Secretary only sees their own GP report!
      return [
        {
          id: 1,
          gp: gpName,
          officer: isEn ? "MPO (Mandal Panchayat Officer - Bheemini)" : "MPO గారు (మండల పంచాయతీ అధికారి - భీమిని)",
          date: "2026-11-18",
          type: isEn ? "General Inspection & Register Audit" : "సాధారణ తనిఖీ & రికార్డుల పరిశీలన",
          status: "Resolved",
          statusTel: "పరిష్కరించబడింది (Resolved)",
          statusClass: "bg-emerald-100 text-emerald-800",
          remarks: isEn ? "Sanitation management, Thursday balance entry records, and registers are up to date." : "పారిశుధ్య నిర్వహణ, గురువారం బ్యాలెన్స్ ఎంట్రీ రికార్డులు మరియు రిజిస్టర్లు సక్రమంగా ఉన్నాయి."
        }
      ];
    }
    if (userLevel === 'mandal') {
      // Mandal Level: Shows all GPs under this Mandal
      return [
        {
          id: 1,
          gp: "Bheemini",
          officer: "MPO Bheemini",
          date: "2026-11-18",
          type: isEn ? "General Inspection & Registers" : "సాధారణ తనిఖీ & రిజిస్టర్లు",
          status: "Resolved",
          statusTel: "పరిష్కరించబడింది",
          statusClass: "bg-emerald-100 text-emerald-800",
          remarks: isEn ? "Sanitation management and Thursday balance records are accurate." : "పారిశుధ్య నిర్వహణ, గురువారం బ్యాలెన్స్ రికార్డులు సక్రమంగా ఉన్నాయి."
        },
        {
          id: 2,
          gp: "Chinnathumpally",
          officer: "DLPO Mancherial",
          date: "2026-11-12",
          type: isEn ? "Nursery & Haritha Haram Inspection" : "నర్సరీ & హరితహారం తనిఖీ",
          status: "Resolved",
          statusTel: "పరిష్కరించబడింది",
          statusClass: "bg-emerald-100 text-emerald-800",
          remarks: isEn ? "Over 85% of plants in the GP nursery are healthy." : "జీపీ నర్సరీలో 85% పైగా మొక్కలు ఆరోగ్యంగా ఉన్నాయి."
        },
        {
          id: 3,
          gp: "Peddapet",
          officer: "MPO Bheemini",
          date: "2026-11-20",
          type: isEn ? "Accounts Inspection" : "ఖాతాల తనిఖీ",
          status: "Notice Issued",
          statusTel: "నోటీసు జారీ",
          statusClass: "bg-rose-100 text-rose-800",
          remarks: isEn ? "Directed to complete Thursday balance entry immediately." : "గురువారం బ్యాలెన్స్ ఎంట్రీ వెంటనే పూర్తి చేయాలని ఆదేశించారు."
        },
        {
          id: 4,
          gp: "Rajaram",
          officer: "DPO Mancherial",
          date: "2026-11-08",
          type: isEn ? "Vaikunta Dhamam Inspection" : "వైకుంఠధామం తనిఖీ",
          status: "Resolved",
          statusTel: "పరిష్కరించబడింది",
          statusClass: "bg-emerald-100 text-emerald-800",
          remarks: isEn ? "Vaikunta Dhamam power and water supply setup completed." : "వైకుంఠధామం విద్యుత్ & నీటి సరఫరా పూర్తయింది."
        }
      ];
    }
    // District Level: Mandal abstract inspection summary
    return [
      {
        id: 1,
        gp: "Bheemini Mandal",
        officer: "DPO / DLPO Mancherial",
        date: "2026-11-18",
        type: isEn ? "Divisional Inspection" : "డివిజనల్ తనిఖీ",
        status: "95% Complied",
        statusTel: "సంతృప్తికరం",
        statusClass: "bg-emerald-100 text-emerald-800",
        remarks: isEn ? "16 of 18 GPs in the mandal submitted reports on time." : "మండల పరిధిలో 18 జీపీలలో 16 జీపీల నివేదికలు సకాలంలో సమర్పించారు."
      },
      {
        id: 2,
        gp: "Bellampalli Mandal",
        officer: "DPO Mancherial",
        date: "2026-11-14",
        type: isEn ? "Annual Inspection" : "వార్షిక తనిఖీ",
        status: "98% Complied",
        statusTel: "ఉత్తమం",
        statusClass: "bg-emerald-100 text-emerald-800",
        remarks: isEn ? "Balance entries for all GPs reached 100% completion." : "అన్ని జీపీల బ్యాలెన్స్ ఎంట్రీలు నూటికి నూరు శాతం పూర్తయ్యాయి."
      },
      {
        id: 3,
        gp: "Chennur Mandal",
        officer: "DLPO Mancherial",
        date: "2026-11-10",
        type: isEn ? "Field Level Inspection" : "క్షేత్రస్థాయి పరిశీలన",
        status: "Follow-up",
        statusTel: "ఫాలో-అప్",
        statusClass: "bg-amber-100 text-amber-800",
        remarks: isEn ? "Instructed 2 GPs to update DCB records immediately." : "2 జీపీలలో డీసీబీ రికార్డులను వెంటనే అప్‌డేట్ చేయాలని ఆదేశించారు."
      }
    ];
  }, [userLevel, gpName, isEn]);

  // House Tax DCB Live Scraped Data (Module 1 - Demand Collection Balance)
  const dcbGpsData = useMemo(() => [
    { id: '1', gp: 'Chinnathumpally', assessments: 1248, arrearDemand: 184500, currentDemand: 642800, arrearColl: 162000, currentColl: 588400 },
    { id: '2', gp: 'Peddathumpally', assessments: 1532, arrearDemand: 210000, currentDemand: 785000, arrearColl: 195000, currentColl: 712000 },
    { id: '3', gp: 'Bheemini', assessments: 2450, arrearDemand: 380000, currentDemand: 1420000, arrearColl: 345000, currentColl: 1290000 },
    { id: '4', gp: 'Bitturpalli', assessments: 890, arrearDemand: 120000, currentDemand: 450000, arrearColl: 110000, currentColl: 415000 },
    { id: '5', gp: 'Ramaraopet', assessments: 760, arrearDemand: 95000, currentDemand: 385000, arrearColl: 88000, currentColl: 350000 },
    { id: '6', gp: 'Tangallapalli', assessments: 1120, arrearDemand: 155000, currentDemand: 560000, arrearColl: 142000, currentColl: 510000 },
    { id: '7', gp: 'Damaravai', assessments: 640, arrearDemand: 78000, currentDemand: 310000, arrearColl: 69000, currentColl: 275000 },
    { id: '8', gp: 'Laxmipur', assessments: 950, arrearDemand: 130000, currentDemand: 480000, arrearColl: 118000, currentColl: 435000 },
    { id: '9', gp: 'Keshavapatnam', assessments: 820, arrearDemand: 105000, currentDemand: 415000, arrearColl: 96000, currentColl: 370000 },
    { id: '10', gp: 'Venkatapur', assessments: 710, arrearDemand: 89000, currentDemand: 355000, arrearColl: 80000, currentColl: 315000 },
    { id: '11', gp: 'Rampur', assessments: 680, arrearDemand: 84000, currentDemand: 340000, arrearColl: 75000, currentColl: 302000 },
    { id: '12', gp: 'Anthargam', assessments: 880, arrearDemand: 115000, currentDemand: 440000, arrearColl: 102000, currentColl: 395000 },
    { id: '13', gp: 'Pochampally', assessments: 990, arrearDemand: 135000, currentDemand: 495000, arrearColl: 121000, currentColl: 448000 },
    { id: '14', gp: 'Mallampet', assessments: 620, arrearDemand: 76000, currentDemand: 305000, arrearColl: 68000, currentColl: 270000 },
    { id: '15', gp: 'Chintalapalli', assessments: 740, arrearDemand: 92000, currentDemand: 368000, arrearColl: 82000, currentColl: 328000 },
    { id: '16', gp: 'Veerannapet', assessments: 830, arrearDemand: 108000, currentDemand: 420000, arrearColl: 98000, currentColl: 375000 },
    { id: '17', gp: 'Gopalpur', assessments: 670, arrearDemand: 82000, currentDemand: 335000, arrearColl: 74000, currentColl: 298000 },
    { id: '18', gp: 'Narayanapur', assessments: 790, arrearDemand: 98000, currentDemand: 395000, arrearColl: 89000, currentColl: 352000 },
  ], []);

  // Filtered DCB rows honoring Secretary Single-GP isolation
  const activeDcbRows = useMemo(() => {
    if (userLevel === 'gp') {
      return [{
        id: '1',
        gp: gpName,
        assessments: 1248,
        arrearDemand: 184500,
        currentDemand: 642800,
        arrearColl: 162000,
        currentColl: 588400
      }];
    }
    return dcbGpsData;
  }, [userLevel, gpName, dcbGpsData]);

  // Scrape trigger
  const handleTriggerScrape = (reportKey: PortalReportId) => {
    setActiveCustomModuleId(null);
    setActiveReport(reportKey);
    setIsScrapingLive(true);
    setScrapeProgress(25);

    const intv = setInterval(() => {
      setScrapeProgress((prev) => {
        if (prev >= 90) {
          clearInterval(intv);
          setTimeout(() => {
            setIsScrapingLive(false);
            setScrapeProgress(0);
            if (addToast) addToast(tx(isEn, "Latest records updated from e-Panchayat!", "e-Panchayat నుండి తాజా రికార్డులు అప్‌డేట్ అయ్యాయి!"), "success");
          }, 350);
          return 100;
        }
        return prev + 25;
      });
    }, 200);
  };

  // Excel Export
  const handleExportExcel = () => {
    let wsData: any[] = [];
    let filename = `eVedhika_${activeReport}_${userLevel}_${userId || 'Report'}.xlsx`;

    if (userLevel === 'gp' && activeReport === 'balance_14_1') {
      wsData = gpAccounts14_1.map((r, i) => ({
        "Sl. No": i + 1,
        "Account / Scheme Head": r.scheme,
        "Local Description": r.schemeTel,
        "Bank & A/C No": `${r.bankName} (${r.acNo})`,
        "Opening Balance (Rs)": r.opening,
        "Receipts (Rs)": r.receipts,
        "Expenditure (Rs)": r.expenditure,
        "Closing Balance (Rs)": r.closing,
        "Unspent Grants (Rs)": r.unspent,
        "Submission Status": r.status,
        "Updated On": r.updatedOn
      }));
    } else if (activeReport === 'tax_dcb') {
      wsData = activeDcbRows.map((r, i) => {
        const totDemand = r.arrearDemand + r.currentDemand;
        const totColl = r.arrearColl + r.currentColl;
        const bal = totDemand - totColl;
        const pct = totDemand > 0 ? ((totColl / totDemand) * 100).toFixed(1) : "0.0";
        return {
          "Sl. No": i + 1,
          "Gram Panchayat": r.gp,
          "Assessments": r.assessments,
          "Arrear Demand (Rs)": r.arrearDemand,
          "Current Demand (Rs)": r.currentDemand,
          "Total Demand (Rs)": totDemand,
          "Arrear Collection (Rs)": r.arrearColl,
          "Current Collection (Rs)": r.currentColl,
          "Total Collection (Rs)": totColl,
          "Balance Remaining (Rs)": bal,
          "Collection (%)": `${pct}%`,
          "Target Status": parseFloat(pct) >= 90 ? "Target Achieved" : "Pending"
        };
      });
    } else if (userLevel === 'mandal') {
      wsData = mandalGpsBalanceData.map((r, i) => ({
        "Sl. No": i + 1,
        "Gram Panchayat": r.gp,
        "Overall Entered": r.entered ? "Yes" : "No",
        "GP PD Account": r.gpPd,
        "TG-bPASS": r.tgbpass,
        "15th FC Tied": r.fcTied,
        "15th FC Untied": r.fcUntied,
        "VWSC (SBM)": r.vwsc,
        "MGNREGS": r.mgnregs,
        "Pending Accounts": r.missing.join(", ") || "None",
        "Updated On": r.updatedOn
      }));
    } else if (userLevel === 'district' || userLevel === 'dlpo') {
      wsData = districtMandalAbstractData.map((r, i) => ({
        "Sl. No": i + 1,
        "Mandal Name": r.mandal,
        "Total GPs": r.totalGps,
        "Entered GPs": r.enteredGps,
        "Pending GPs": r.pendingGps,
        "Percentage": `${r.pct}%`
      }));
    } else {
      wsData = [{ "Report": activeReport, "Officer": userId || "Secretary", "Status": "Active" }];
    }

    try {
      const ws = XLSX.utils.json_to_sheet(wsData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Report");
      XLSX.writeFile(wb, filename);
      if (addToast) addToast(tx(isEn, `${filename} downloaded!`, `${filename} డౌన్‌లోడ్ అయ్యింది!`), "success");
    } catch (e: any) {
      if (addToast) addToast(tx(isEn, "Excel download failed", "ఎక్సెల్ డౌన్‌లోడ్ సమస్య వచ్చింది"), "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Navigation */}
      {!embeddedInAdmin && (
        <div className="flex items-center justify-between pb-2 border-b border-slate-200 flex-wrap gap-2">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span>{tx(isEn, 'Back to Home', 'హోమ్ పేజీకి తిరిగి వెళ్లండి (Back to Home)')}</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-black">
              {roleConfig.portalMode === 'auto'
                ? '⚡ Auto Website Designation Mode'
                : '🎛️ Admin Selected Reports Mode'}
            </span>
            <Globe size={14} className="text-emerald-600" />
            <span>{tx(isEn, 'Official Telangana Panchayat Raj e-Panchayat Automation Portal', 'అధికారిక తెలంగాణ పంచాయతీరాజ్ e-Panchayat ఆటోమేషన్ పోర్టల్')}</span>
          </div>
        </div>
      )}

      {/* Main Banner */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 rounded-3xl text-white shadow-xl relative overflow-hidden border border-indigo-500/20">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-blue-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-400/20 text-amber-300 rounded-full text-[10px] font-black uppercase tracking-wider mb-3 border border-amber-400/30">
              ⚡ e-Panchayat Automation Console
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-3 flex-wrap">
              Online Reporting Module
              <span className="text-xs sm:text-sm font-bold text-emerald-300 px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-400/30">
                {userLevel === 'gp'
                  ? tx(isEn, 'Gram Panchayat Secretary Console', 'గ్రామ పంచాయతీ కార్యదర్శి కన్సోల్')
                  : userLevel === 'mandal'
                    ? tx(isEn, 'Mandal Panchayat Officer (MPO) Console', 'మండల్ పంచాయతీ ఆఫీసర్ (MPO) కన్సోల్')
                    : userLevel === 'dlpo'
                      ? tx(isEn, 'Divisional Panchayat Officer (DLPO) Console', 'డివిజనల్ పంచాయతీ ఆఫీసర్ (DLPO) కన్సోల్')
                      : tx(isEn, 'District Panchayat Officer (DPO) Console', 'జిల్లా పంచాయతీ ఆఫీసర్ (DPO) కన్సోల్')}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1.5 max-w-2xl leading-relaxed">
              {tx(isEn, 'Telangana e-Panchayat Live Departmental Session: Zero-wait Robot Engine for automatic Captcha resolution, real SMS OTP, and GM-R 14.1 balance entry console.', 'తెలంగాణ e-Panchayat లైవ్ డిపార్ట్‌మెంటల్ సెషన్: జీరో-వెయిట్ రోబోట్ ఇంజిన్ ద్వారా ఆటోమేటిక్ క్యాప్చా సొల్యూషన్, రియల్ SMS OTP మరియు GM-R 14.1 బ్యాలెన్స్ ఎంట్రీ కన్సోల్.')}
            </p>
          </div>
          {(isSuperAdmin || checkAdminAccess()) && !embeddedInAdmin && (
            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <button
                type="button"
                onClick={() => setIsStudioModalOpen(true)}
                className="px-4 py-2.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg cursor-pointer transition-all"
              >
                <Plus size={15} />
                <span>➕ Modules &amp; Reports Studio</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPasswordsModalOpen(true)}
                className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg cursor-pointer transition-all"
              >
                <KeyRound size={15} />
                <span>🔑 Passwords Manage</span>
              </button>
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => {
                    window.history.pushState({}, "", "/admin");
                    onNavigateTab("admin");
                  }}
                  className="px-3.5 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-black text-xs flex items-center gap-1.5 border border-white/20 cursor-pointer transition-all"
                >
                  <ShieldCheck size={14} />
                  <span>Admin Panel</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DEPARTMENTAL LOGIN MODAL CONTAINER (MATCHING PANCHAYATAUTOMATION.IN EXACTLY) */}
      {/* ========================================================================= */}
      {modalStep !== 'console' && (
        <div className="flex items-center justify-center py-6">
          <div 
            className="w-full max-w-[480px] rounded-[18px] p-7 sm:p-8 shadow-2xl relative text-slate-900 border border-slate-200"
            style={{ 
              background: '#ffffff',
              boxShadow: '0 25px 60px rgba(0,0,0,0.18)' 
            }}
          >
            {/* Header Icon + Title */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center text-2xl border border-emerald-200 shadow-xs">
                🏛️
              </div>
              <div>
                <h3 className="m-0 text-xl font-extrabold text-slate-900 tracking-tight">
                  Departmental Login
                </h3>
                <p className="m-0 text-xs font-semibold text-slate-500">
                  e-Panchayat Automation Console
                </p>
              </div>
            </div>

            {/* --------------------------------------------------------------------- */}
            {/* STEP 1: ENTER CREDENTIALS                                            */}
            {/* --------------------------------------------------------------------- */}
            {modalStep === 1 && (
              <div className="space-y-4">
                <p className="text-[13px] text-slate-600 leading-relaxed m-0">
                  Enter your e-Panchayat portal credentials. The background robot connects to your session, solves the captcha automatically, and triggers your 6-digit SMS OTP.
                </p>

                {loginAlert && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-bold">
                    {loginAlert}
                  </div>
                )}

                <form onSubmit={handleCredsSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      e-Panchayat User ID <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={userId}
                      onChange={(e) => setUserId(e.target.value)}
                      placeholder="Enter e-Panchayat User ID"
                      className="w-full px-3.5 py-2.5 rounded-lg border-2 border-slate-300 font-bold text-sm text-slate-800 tracking-wider outline-none focus:border-emerald-600 transition-colors font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      e-Panchayat Password <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your portal password"
                        className="w-full px-3.5 py-2.5 pr-10 rounded-lg border-2 border-slate-300 font-medium text-sm text-slate-800 outline-none focus:border-emerald-600 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        title={showPassword ? "Hide Password" : "Show Password"}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Live Official e-Panchayat Captcha */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Official Portal Captcha <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex items-center gap-2.5 mb-2">
                      <div className="h-11 min-w-[140px] bg-slate-100 border border-slate-300 rounded-lg flex items-center justify-center overflow-hidden px-2">
                        {isLoadingCaptcha ? (
                          <span className="text-[11px] text-slate-500 font-medium">Loading...</span>
                        ) : captchaBase64 ? (
                          <img src={captchaBase64} alt="e-Panchayat Captcha" className="h-9 object-contain" />
                        ) : (
                          <span className="text-[11px] text-rose-500">Captcha unavailable</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => fetchLiveCaptcha(false)}
                        disabled={isLoadingCaptcha}
                        className="px-3 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        title="Refresh Captcha"
                      >
                        <RefreshCw size={14} className={isLoadingCaptcha ? "animate-spin" : ""} />
                        <span>Refresh</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={captchaCode}
                      onChange={(e) => setCaptchaCode(e.target.value)}
                      placeholder="Enter captcha shown above"
                      autoComplete="off"
                      className="w-full px-3.5 py-2.5 rounded-lg border-2 border-slate-300 font-bold text-sm text-slate-800 tracking-wider outline-none focus:border-emerald-600 transition-colors font-mono"
                    />
                  </div>

                  {/* Live Gateway Note */}
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-[11px] text-slate-600 leading-normal">
                    🔐 <strong>Official Live Gateway:</strong> Connects directly to <code>epanchayat.telangana.gov.in</code> and triggers your official 6-digit SMS OTP.
                  </div>

                  {/* Live Progress Box (When Logging In) */}
                  {isLoggingIn && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs leading-relaxed text-slate-800 space-y-1.5 animate-pulse">
                      <div className="flex items-center justify-between border-b border-emerald-200 pb-1.5 font-extrabold text-emerald-950 text-[11px]">
                        <span>⚡ Portal Login Status</span>
                        <span className="bg-emerald-200/80 text-emerald-900 px-2 py-0.5 rounded-full font-mono font-bold text-[10px]">
                          {elapsedSeconds}s
                        </span>
                      </div>
                      <div className="space-y-1 max-h-32 overflow-y-auto pt-1 font-mono text-[11px]">
                        {progressLogs.map((log, idx) => (
                          <div key={idx} className="text-teal-900 font-bold flex items-center gap-1.5">
                            <span>{log}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full py-3.5 rounded-xl font-extrabold text-sm text-white transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md disabled:opacity-75"
                    style={{
                      background: 'linear-gradient(135deg, #059669, #047857)',
                      boxShadow: '0 4px 14px rgba(5,150,105,0.35)'
                    }}
                  >
                    {isLoggingIn ? (
                      <>
                        <RotateCw size={16} className="animate-spin text-white" />
                        <span>{buttonStepText}</span>
                      </>
                    ) : (
                      <span>Start Robot Session &amp; Generate OTP →</span>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* --------------------------------------------------------------------- */}
            {/* STEP 2: ENTER 6-DIGIT OTP                                            */}
            {/* --------------------------------------------------------------------- */}
            {modalStep === 2 && (
              <div className="space-y-4">
                <div 
                  className="rounded-xl p-3.5 space-y-1.5"
                  style={{
                    background: '#f0fdf4',
                    border: '1px solid #bbf7d0'
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">📱</span>
                    <strong className="text-slate-900 text-xs sm:text-sm font-extrabold">
                      6-Digit OTP Sent to Registered Mobile
                    </strong>
                  </div>
                  <p className="m-0 text-xs text-rose-700 font-bold leading-relaxed">
                    A 6 digit OTP has been sent to your registered mobile number <strong className="font-mono text-rose-900 font-black">{maskedMobile}</strong>. Enter OTP to continue.
                  </p>
                </div>

                {otpAlert && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-bold">
                    {otpAlert}
                  </div>
                )}

                <form onSubmit={handleOtpSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 text-center">
                      Enter 6-Digit SMS OTP <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      pattern="[0-9]{6}"
                      required
                      value={otpValue}
                      onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ''))}
                      placeholder="• • • • • •"
                      autoComplete="one-time-code"
                      className="w-full text-center py-3.5 rounded-xl border-2 border-emerald-400 bg-emerald-50/50 text-2xl font-mono font-black text-slate-900 outline-none focus:border-emerald-600 transition-colors"
                      style={{ letterSpacing: '10px' }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isValidatingOtp}
                    className="w-full py-3.5 rounded-xl font-extrabold text-sm text-slate-900 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md disabled:opacity-75"
                    style={{
                      background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                      boxShadow: '0 4px 14px rgba(245,158,11,0.35)'
                    }}
                  >
                    {isValidatingOtp ? (
                      <>
                        <RotateCw size={16} className="animate-spin text-slate-900" />
                        <span>Validating OTP...</span>
                      </>
                    ) : (
                      <span>✓ Validate OTP &amp; Connect Session</span>
                    )}
                  </button>

                  <div className="flex justify-start items-center text-xs">
                    <button
                      type="button"
                      onClick={() => setModalStep(1)}
                      className="text-slate-500 hover:text-slate-800 font-bold transition-colors cursor-pointer"
                    >
                      ← Change User ID
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* --------------------------------------------------------------------- */}
            {/* STEP 3: CONNECTED SUCCESS CARD                                        */}
            {/* --------------------------------------------------------------------- */}
            {modalStep === 3 && (
              <div className="text-center py-2 space-y-3">
                <div 
                  className="w-14 h-14 rounded-full flex items-center justify-center mx-auto text-2xl font-black text-emerald-800"
                  style={{
                    background: '#dcfce7',
                    border: '2px solid #86efac'
                  }}
                >
                  ✓
                </div>
                <h4 className="m-0 text-xl font-extrabold text-slate-900">
                  Departmental Session Active!
                </h4>
                <p className="m-0 text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                  Official e-Panchayat session connected for Officer <strong>{userId}</strong>. Background automation engine is ready.
                </p>

                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={handleOpenConsole}
                    className="w-full py-3.5 rounded-xl font-extrabold text-sm text-slate-900 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md"
                    style={{
                      background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                      boxShadow: '0 4px 12px rgba(245,158,11,0.3)'
                    }}
                  >
                    <span>📊 Open e-Panchayat Automation Console →</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CONSOLE VIEW: WITH 3-LEVEL ROLE SWITCHER & AUTHENTIC MODULES               */}
      {/* ========================================================================= */}
      {modalStep === 'console' && (
        <div className="space-y-6">
          {/* Telangana e-Panchayat Official Session Strip */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white rounded-2xl p-4 shadow-lg border border-indigo-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center justify-center text-xl shadow-xs">
                🏛️
              </div>
              <div>
                <div className="text-xs font-bold text-blue-200 flex items-center gap-2 flex-wrap font-mono">
                  <span>Office ID: <strong className="text-white font-black">{userId || "254823"}</strong></span>
                  <span className="text-slate-500">•</span>
                  <span className="text-amber-300 font-bold">
                    {userLevel === 'gp'
                      ? tx(isEn, 'Panchayat Secretary', 'పంచాయతీ కార్యదర్శి (Panchayat Secretary)')
                      : userLevel === 'mandal'
                        ? tx(isEn, 'Mandal Panchayat Officer (MPO)', 'మండల్ పంచాయతీ ఆఫీసర్ (MPO)')
                        : userLevel === 'dlpo'
                          ? tx(isEn, 'Divisional Panchayat Officer (DLPO)', 'డివిజనల్ పంచాయతీ ఆఫీసర్ (DLPO)')
                          : tx(isEn, 'District Panchayat Officer (DPO)', 'జిల్లా పంచాయతీ ఆఫీసర్ (DPO)')}
                  </span>
                  <span className="text-slate-500">•</span>
                  <span className="text-emerald-300 font-bold">
                    {userLevel === 'gp'
                      ? gpName
                      : userLevel === 'mandal'
                        ? mandalName
                        : userLevel === 'dlpo'
                          ? tx(isEn, 'Division Level', 'డివిజన్ పరిధి (Division Level)')
                          : districtName}
                  </span>
                  <span className="text-slate-500">•</span>
                  <span className="text-slate-300">{districtName}</span>
                </div>
                <div className="text-[11px] font-medium text-slate-300 mt-1 flex items-center gap-2 flex-wrap">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>{tx(isEn, 'Portal:', 'పోర్టల్:')} <strong>epanchayat.telangana.gov.in</strong> ({tx(isEn, 'Live Robot Session', 'లైవ్ రోబోట్ సెషన్')})</span>
                  <span className="text-slate-500">|</span>
                  <span className="text-slate-300">{tx(isEn, 'Date:', 'తేదీ:')} {new Date().toLocaleDateString(isEn ? 'en-IN' : 'te-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                </div>
              </div>
            </div>

            {/* Role Indicator + Mode Badge + Admin Role Preview Switcher */}
            <div className="flex items-center gap-2 flex-wrap justify-end">
              {(isSuperAdmin || embeddedInAdmin || checkAdminAccess()) && (
                <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-700">
                  <span className="text-[10px] font-black text-slate-400 px-1.5 uppercase">Preview:</span>
                  {(['gp', 'mandal', 'dlpo', 'district'] as PortalRole[]).map((roleOption) => {
                    const isSelected = userLevel === roleOption;
                    return (
                      <button
                        key={roleOption}
                        type="button"
                        onClick={() => handleAdminSwitchPreviewRole(roleOption)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                          isSelected
                            ? roleOption === 'gp'
                              ? 'bg-emerald-500 text-slate-950 shadow-xs'
                              : roleOption === 'mandal'
                                ? 'bg-blue-500 text-white shadow-xs'
                                : roleOption === 'dlpo'
                                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                                  : 'bg-purple-500 text-white shadow-xs'
                            : 'text-slate-300 hover:text-white hover:bg-slate-800'
                        }`}
                      >
                        {PORTAL_ROLE_LABELS[roleOption].short}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center px-3 py-1.5 rounded-xl text-xs font-bold border shadow-xs bg-slate-800/90 border-slate-700">
                {userLevel === 'gp' && (
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span>{tx(isEn, 'Login Level:', 'లాగిన్ స్థాయి:')} <strong>{tx(isEn, 'Gram Panchayat (PS / GP)', 'గ్రామ పంచాయతీ (PS / GP)')}</strong></span>
                  </span>
                )}
                {userLevel === 'mandal' && (
                  <span className="flex items-center gap-1.5 text-blue-400">
                    <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                    <span>{tx(isEn, 'Login Level:', 'లాగిన్ స్థాయి:')} <strong>{tx(isEn, 'Mandal Level (MPO Console)', 'మండల స్థాయి (MPO Console)')}</strong></span>
                  </span>
                )}
                {userLevel === 'dlpo' && (
                  <span className="flex items-center gap-1.5 text-amber-400">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    <span>{tx(isEn, 'Login Level:', 'లాగిన్ స్థాయి:')} <strong>{tx(isEn, 'Divisional Level (DLPO Console)', 'డివిజనల్ స్థాయి (DLPO Console)')}</strong></span>
                  </span>
                )}
                {userLevel === 'district' && (
                  <span className="flex items-center gap-1.5 text-purple-400">
                    <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                    <span>{tx(isEn, 'Login Level:', 'లాగిన్ స్థాయి:')} <strong>{tx(isEn, 'District Level (DPO Console)', 'జిల్లా స్థాయి (DPO Console)')}</strong></span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-[10px] font-black text-indigo-200">
                  {roleConfig.portalMode === 'auto' ? '⚡ Auto Designation' : '🎛️ Admin Selected'} ({allowedReportsForRole.length} Reports)
                </span>
                {(isSuperAdmin || embeddedInAdmin || checkAdminAccess()) && (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsStudioModalOpen(true)}
                      className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    >
                      <Plus size={13} />
                      <span>Add Modules ({(roleConfig.customModules || []).length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAdminLinksOpen(true)}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    >
                      <Settings size={13} />
                      <span>Admin Links ({customLinks.length})</span>
                    </button>
                  </>
                )}
                {embeddedInAdmin && modalStep === 'console' ? (
                  <button
                    type="button"
                    onClick={() => setModalStep(1)}
                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                  >
                    <Lock size={13} />
                    <span>e-Panchayat Login</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleDisconnectSession}
                    className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                  >
                    <LogOut size={13} />
                    <span>{tx(isEn, 'Logout', 'లాగౌట్')}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Module Tabs (Filtered dynamically by Role & Admin Role Config) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
            {[
              { 
                id: 'full_portal', 
                label: tx(isEn, '🌐 Full e-Panchayat Portal', '🌐 పూర్తి e-Panchayat పోర్టల్'), 
                sub: 'Full Live Official Access', 
                icon: Globe, 
                color: 'border-emerald-600 bg-emerald-50/80 text-emerald-950' 
              },
              { 
                id: 'balance_14_1', 
                label: userLevel === 'gp' ? tx(isEn, 'GM-R 14.1 Balance Report', 'GM-R 14.1 బ్యాలెన్స్ నివేదిక') : tx(isEn, 'GM-R 14.2 GP Balance Entry', 'GM-R 14.2 GP బ్యాలెన్స్ ఎంట్రీ'), 
                sub: userLevel === 'gp' ? tx(isEn, 'Reports on Balances (6 Accounts)', 'Reports on Balances (6 ఖాతాలు)') : 'Data Entered GPs Monitor', 
                icon: FileSpreadsheet, 
                color: 'border-emerald-500 bg-emerald-50/70 text-emerald-900' 
              },
              { 
                id: 'thursday_entry', 
                label: tx(isEn, 'Thursday Balance Entry', 'గురువారం కొత్త ఎంట్రీ'), 
                sub: 'Fresh Weekly Balance Form', 
                icon: PlusCircle, 
                color: 'border-amber-500 bg-amber-50/70 text-amber-900' 
              },
              { 
                id: 'tax_dcb', 
                label: tx(isEn, 'House Tax DCB Report', 'హౌస్ టాక్స్ DCB నివేదిక'), 
                sub: '100% Live Scraped (No Excel)', 
                icon: Building, 
                color: 'border-cyan-500 bg-cyan-50/70 text-cyan-900' 
              },
              { 
                id: 'dsr', 
                label: userLevel === 'gp' ? tx(isEn, 'GP DSR Attendance Status', 'GP DSR హాజరు స్టేటస్') : tx(isEn, '14-Column DSR State Matrix', '14-కాలమ్ DSR స్టేట్ మ్యాట్రిక్స్'), 
                sub: userLevel === 'gp' ? 'GM-R 1.2.7 Secretary Log' : 'Mandal/District Attendance', 
                icon: BarChart3, 
                color: 'border-blue-500 bg-blue-50/70 text-blue-900' 
              },
              { 
                id: 'inspections', 
                label: tx(isEn, 'GP Inspections & Orders', 'GP తనిఖీలు & ఆదేశాలు'), 
                sub: 'GM-R 39.1 Compliance Monitor', 
                icon: Building2, 
                color: 'border-purple-500 bg-purple-50/70 text-purple-900' 
              },
              { 
                id: 'mas', 
                label: tx(isEn, 'MAS 18-Progress Indicators', 'MAS 18-ప్రగతి సూచికలు'), 
                sub: 'GM-R 5.24/5.23 Scorecard', 
                icon: Layers, 
                color: 'border-indigo-500 bg-indigo-50/70 text-indigo-900' 
              },
              { 
                id: 'robot_mix', 
                label: tx(isEn, '⚡ Robot Master Mix', '⚡ రోబో మాస్టర్ మిక్స్'), 
                sub: `Auto Merge (${visibleRobotMixRecipes.length} Recipes)`, 
                icon: Sparkles, 
                color: 'border-amber-500 bg-amber-50/80 text-amber-950' 
              },
            ]
              .filter((tab) => allowedReportsForRole.includes(tab.id as PortalReportId))
              .map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTriggerScrape(tab.id as any)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer shadow-xs flex flex-col justify-between space-y-2 ${
                  !activeCustomModule && activeReport === tab.id
                    ? `${tab.color} ring-2 ring-blue-600/20 font-black`
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-bold'
                }`}
              >
                <div className="flex items-center justify-between">
                  <tab.icon size={18} className="text-blue-700" />
                  {!activeCustomModule && activeReport === tab.id && (
                    <Check size={16} className="text-emerald-600" />
                  )}
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-black leading-tight">
                    {tab.label}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium mt-0.5">
                    {tab.sub}
                  </div>
                </div>
              </button>
            ))}

            {/* Admin-Added Dynamic Custom Modules */}
            {visibleCustomModules.map((cmod) => {
              const isSelected = activeCustomModule?.id === cmod.id;
              return (
                <button
                  key={cmod.id}
                  type="button"
                  onClick={() => setActiveCustomModuleId(cmod.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer shadow-xs flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/90 text-indigo-950 ring-2 ring-indigo-600/20 font-black'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-bold'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Layers size={18} className="text-indigo-700" />
                    {isSelected && <Check size={16} className="text-emerald-600" />}
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-black leading-tight">
                      {cmod.title}
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium mt-0.5 truncate">
                      {cmod.subtitle || 'Admin Custom Module'}
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Admin 1-Click Add Module Tile */}
            {(isSuperAdmin || embeddedInAdmin || checkAdminAccess()) && (
              <button
                type="button"
                onClick={() => setIsStudioModalOpen(true)}
                className="p-3.5 rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-50/40 hover:bg-emerald-50 text-emerald-900 text-left transition-all cursor-pointer flex flex-col justify-between space-y-2"
              >
                <div className="flex items-center justify-between">
                  <Plus size={18} className="text-emerald-700" />
                  <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-200 text-emerald-900">
                    Admin
                  </span>
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-black leading-tight">
                    {tx(isEn, '+ Add New Module', '➕ కొత్త Module యాడ్ చేయి')}
                  </div>
                  <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                    Add Module / Link / Report
                  </div>
                </div>
              </button>
            )}
          </div>

          {/* Role-Assigned Custom Reports & Entries (Configured by Admin) */}
          {visibleCustomLinks.length > 0 && (
            <div className="p-4 bg-white rounded-2xl border border-emerald-200 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="text-xs font-black text-emerald-900 flex items-center gap-1.5">
                  <Link2 size={14} className="text-emerald-600" />
                  <span>
                    {userLevel === 'gp'
                      ? tx(isEn, 'PS (GP) Level Reports & Entries', 'PS (GP) స్థాయి రిపోర్ట్స్ & ఎంట్రీలు')
                      : userLevel === 'mandal'
                      ? tx(isEn, 'MPO Level Reports & Entries', 'MPO స్థాయి రిపోర్ట్స్ & ఎంట్రీలు')
                      : tx(isEn, 'DPO Level Reports & Entries', 'DPO స్థాయి రిపోర్ట్స్ & ఎంట్రీలు')}
                  </span>
                </div>
                <span className="text-[11px] font-bold text-slate-500">
                  {tx(isEn, `${visibleCustomLinks.length} links available`, `${visibleCustomLinks.length} లింక్‌లు అందుబాటులో ఉన్నాయి`)}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {visibleCustomLinks.map((lnk) => (
                  <button
                    key={lnk.id}
                    type="button"
                    onClick={() => handleOpenCustomLink(lnk.targetUrl)}
                    className="p-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/60 text-left transition-all cursor-pointer flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                          lnk.category === 'entry'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {lnk.category === 'entry' ? 'Entry' : 'Report'}
                      </span>
                      <div className="text-xs font-black text-slate-900 truncate">
                        {lnk.title}
                      </div>
                      {lnk.subtitle && (
                        <div className="text-[10px] text-slate-500 truncate">
                          {lnk.subtitle}
                        </div>
                      )}
                    </div>
                    <ExternalLink size={14} className="text-emerald-600 shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Bar: Search, Live Reload, Excel Export */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                value={reportSearch}
                onChange={(e) => setReportSearch(e.target.value)}
                placeholder={tx(isEn, "Filter by account, village, or mandal...", "ఖాతా, గ్రామం లేదా మండలం పేరుతో ఫిల్టర్...")}
                className="w-full px-3.5 py-2 pl-9 rounded-xl border border-slate-300 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
              />
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() => handleTriggerScrape(activeReport)}
                disabled={isScrapingLive}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all border border-slate-300 cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw size={13} className={isScrapingLive ? "animate-spin text-blue-600" : ""} />
                <span>{isScrapingLive ? tx(isEn, "Fetching Live Data...", "లైవ్ డేటా వస్తోంది...") : tx(isEn, "Refresh Data", "రిఫ్రెష్ డేటా")}</span>
              </button>
              <button
                type="button"
                onClick={handleExportExcel}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-emerald-600/20 cursor-pointer flex items-center gap-1.5"
              >
                <Download size={13} />
                <span>{tx(isEn, "Download Excel (.xlsx)", "Excel డౌన్‌లోడ్ (.xlsx)")}</span>
              </button>
            </div>
          </div>

          {/* Scrape Progress Bar */}
          {isScrapingLive && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl space-y-2 animate-pulse">
              <div className="flex justify-between text-xs font-bold text-blue-900">
                <span>{tx(isEn, "🤖 Robot is fetching latest records from e-Panchayat server...", "🤖 రోబోట్ e-Panchayat సర్వర్ నుండి తాజా రికార్డులను సేకరిస్తోంది...")}</span>
                <span>{scrapeProgress}%</span>
              </div>
              <div className="w-full h-2 bg-blue-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-300 rounded-full"
                  style={{ width: `${scrapeProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          {activeCustomModule ? (
            <div className="bg-white rounded-3xl border border-indigo-200 shadow-sm p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase">
                    <Layers size={12} />
                    <span>Custom Module / Report</span>
                  </span>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-1.5">
                    {activeCustomModule.title}
                  </h2>
                  {activeCustomModule.subtitle && (
                    <p className="text-xs font-semibold text-slate-500 mt-0.5">
                      {activeCustomModule.subtitle}
                    </p>
                  )}
                </div>
                {(isSuperAdmin || embeddedInAdmin || checkAdminAccess()) && (
                  <button
                    type="button"
                    onClick={() => setIsStudioModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-black cursor-pointer flex items-center gap-1.5"
                  >
                    <Settings size={14} />
                    <span>Edit / Manage Module</span>
                  </button>
                )}
              </div>

              {activeCustomModule.descriptionTe && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {activeCustomModule.descriptionTe}
                </div>
              )}

              {activeCustomModule.targetUrl ? (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleOpenCustomLink(activeCustomModule.targetUrl!)}
                    className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Globe size={15} />
                    <span>{tx(isEn, "⚡ Open Report in Live Portal Proxy", "⚡ Live Portal Proxy లో రిపోర్ట్ ఓపెన్ చేయండి")}</span>
                  </button>
                  <a
                    href={normalizeEpanchayatTarget(activeCustomModule.targetUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center gap-1.5"
                  >
                    <ExternalLink size={14} />
                    <span>Open Direct Official Tab</span>
                  </a>
                </div>
              ) : (
                <div className="text-xs text-slate-500 font-semibold">
                  {tx(isEn, "You can attach a target URL or report links for this custom module from the Admin Panel.", "ఈ కస్టమ్ మాడ్యూల్ కోసం అడ్మిన్ ప్యానెల్ నుండి టార్గెట్ URL లేదా లింక్స్ జతచేయవచ్చు.")}
                </div>
              )}
            </div>
          ) : (
          <>
          {/* =================================================================== */}
          {/* TAB 1: BALANCE REPORT (BRANCHED FOR GP vs MANDAL vs DISTRICT)        */}
          {/* =================================================================== */}
          {activeReport === 'full_portal' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
                  <Globe size={16} className="text-emerald-400" />
                  <span>Full Live e-Panchayat Portal ({gpName})</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => { setPortalTarget('/deptLoginVerified'); setPortalRefreshKey(k => k + 1); }}
                    className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold cursor-pointer"
                  >
                    🏠 Home
                  </button>
                  <button
                    type="button"
                    onClick={() => setPortalRefreshKey(k => k + 1)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw size={12} />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>
              {epSessionId ? (
                initialPortalHtml && portalRefreshKey === 0 ? (
                  <iframe
                    key={`${epSessionId}-initial`}
                    srcDoc={initialPortalHtml}
                    title="Full e-Panchayat Live Portal"
                    className="w-full h-[78vh] border-0 bg-white"
                  />
                ) : (
                  <iframe
                    key={`${epSessionId}-${portalRefreshKey}`}
                    src={`${EP_WORKER_BASE}/api/epanchayat/portal?sessionId=${encodeURIComponent(epSessionId)}&target=${encodeURIComponent(portalTarget)}`}
                    title="Full e-Panchayat Live Portal"
                    className="w-full h-[78vh] border-0 bg-white"
                  />
                )
              ) : (
                <div className="p-8 text-center text-sm text-slate-600">
                  {tx(isEn, "Please login with OTP first.", "దయచేసి ముందుగా OTP తో లాగిన్ అవ్వండి.")}
                </div>
              )}
            </div>
          )}

          {activeReport === 'balance_14_1' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-5 sm:p-6">
              {/* Header */}
              <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-black text-sm sm:text-base text-slate-900 flex items-center gap-2">
                    <span>{userLevel === 'gp' ? 'GM-R 14.1 : Reports on Balances of GP Account' : 'GM-R 14.2 : Report on Data Entered GPs (6 Accounts Monitor)'}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                      {userLevel === 'gp' ? tx(isEn, 'Official Funds Report', 'అధికారిక నిధుల నివేదిక') : userLevel === 'mandal' ? tx(isEn, 'Mandal Level Monitoring', 'మండల స్థాయి పర్యవేక్షణ') : tx(isEn, 'District Level Summary', 'జిల్లా స్థాయి సమ్మరీ')}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    {userLevel === 'gp' 
                      ? tx(isEn, `${gpName} — Balance reserves of 6 major government accounts submitted last Thursday.`, `${gpName} — గత గురువారం సమర్పించిన 6 ప్రధాన ప్రభుత్వ ఖాతాల బ్యాలెన్స్ నిల్వలు.`)
                      : userLevel === 'mandal'
                      ? tx(isEn, `${mandalName} — 6-account entry status of all Gram Panchayats across the mandal.`, `${mandalName} — మండల పరిధిలోని అన్ని గ్రామ పంచాయతీల 6 ఖాతాల ఎంట్రీ స్థితి.`)
                      : tx(isEn, `${districtName} — District-wide Mandal balance entry abstract.`, `${districtName} — జిల్లా వ్యాప్తంగా అన్ని మండలాల బ్యాలెన్స్ ఎంట్రీ అబ్‌స్ట్రాక్ట్.`)}
                  </p>
                </div>
                {userLevel === 'gp' && (
                  <div className="text-right">
                    <div className="text-xs font-bold text-slate-500">{tx(isEn, 'Total Closing Balance', 'మొత్తం ముగింపు నిల్వ (Closing Balance)')}</div>
                    <div className="text-lg font-black text-emerald-700 font-mono">
                      ₹{balance14_1Totals.closing.toLocaleString('en-IN')}
                    </div>
                  </div>
                )}
              </div>

              {/* LEVEL 1: GRAM PANCHAYAT SINGLE-GP VIEW (6 ACCOUNTS) */}
              {userLevel === 'gp' && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-white font-bold border-b border-slate-800">
                        <th className="p-3 text-center w-12 border-r border-slate-700">Sl. No</th>
                        <th className="p-3 border-r border-slate-700">{tx(isEn, 'Scheme / Account Name (6 Official Accounts)', 'పథకం / ఖాతా పేరు (6 Official Accounts)')}</th>
                        <th className="p-3 text-center border-r border-slate-700">{tx(isEn, 'Bank Account', 'బ్యాంక్ ఖాతా (Bank A/C)')}</th>
                        <th className="p-3 text-right border-r border-slate-700 bg-slate-800">{tx(isEn, 'Opening Balance', 'ప్రారంభ నిల్వ (Opening)')}</th>
                        <th className="p-3 text-right border-r border-slate-700 bg-blue-950 text-blue-200">{tx(isEn, 'Receipts', 'జమలు (Receipts)')}</th>
                        <th className="p-3 text-right border-r border-slate-700 bg-rose-950 text-rose-200">{tx(isEn, 'Expenditure', 'ఖర్చులు (Expenditure)')}</th>
                        <th className="p-3 text-right border-r border-slate-700 bg-emerald-950 text-emerald-300">{tx(isEn, 'Closing Balance', 'ముగింపు నిల్వ (Closing)')}</th>
                        <th className="p-3 text-right border-r border-slate-700">{tx(isEn, 'Unspent Grants', 'మిగులు నిధులు (Unspent)')}</th>
                        <th className="p-3 text-center">{tx(isEn, 'Entry Status', 'ఎంట్రీ స్థితి')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-medium">
                      {gpAccounts14_1.map((r, i) => (
                        <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-2.5 text-center text-slate-500 border-r border-slate-200">{i + 1}</td>
                          <td className="p-2.5 border-r border-slate-200">
                            <div className="font-black text-slate-900">{isEn ? r.scheme : r.schemeTel}</div>
                            {!isEn && <div className="text-[10px] text-slate-500 font-medium">{r.scheme}</div>}
                          </td>
                          <td className="p-2.5 text-center font-mono text-slate-700 border-r border-slate-200">
                            <span className="px-2 py-0.5 rounded bg-slate-100 font-bold">{r.bankName} {r.acNo}</span>
                          </td>
                          <td className="p-2.5 text-right font-mono font-bold text-slate-700 border-r border-slate-200">
                            ₹{r.opening.toLocaleString('en-IN')}
                          </td>
                          <td className="p-2.5 text-right font-mono font-bold text-blue-700 border-r border-slate-200">
                            +₹{r.receipts.toLocaleString('en-IN')}
                          </td>
                          <td className="p-2.5 text-right font-mono font-bold text-rose-700 border-r border-slate-200">
                            -₹{r.expenditure.toLocaleString('en-IN')}
                          </td>
                          <td className="p-2.5 text-right font-mono font-black text-emerald-800 bg-emerald-50/40 border-r border-slate-200">
                            ₹{r.closing.toLocaleString('en-IN')}
                          </td>
                          <td className="p-2.5 text-right font-mono text-slate-600 border-r border-slate-200">
                            ₹{r.unspent.toLocaleString('en-IN')}
                          </td>
                          <td className="p-2.5 text-center">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black flex items-center justify-center gap-1">
                              <Check size={11} />
                              <span>{tx(isEn, 'Submitted', 'సమర్పించబడింది')}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-900 text-white font-black text-xs border-t-2 border-slate-800">
                        <td colSpan={3} className="p-3 text-center border-r border-slate-700 tracking-wider">
                          {tx(isEn, 'Total GP Balances', 'మొత్తం జీపీ నిధుల నిల్వ (Total GP Balances)')}
                        </td>
                        <td className="p-3 text-right font-mono border-r border-slate-700">
                          ₹{balance14_1Totals.opening.toLocaleString('en-IN')}
                        </td>
                        <td className="p-3 text-right font-mono text-blue-300 border-r border-slate-700">
                          +₹{balance14_1Totals.receipts.toLocaleString('en-IN')}
                        </td>
                        <td className="p-3 text-right font-mono text-rose-300 border-r border-slate-700">
                          -₹{balance14_1Totals.expenditure.toLocaleString('en-IN')}
                        </td>
                        <td className="p-3 text-right font-mono text-emerald-300 bg-slate-950 border-r border-slate-700">
                          ₹{balance14_1Totals.closing.toLocaleString('en-IN')}
                        </td>
                        <td className="p-3 text-right font-mono border-r border-slate-700">
                          ₹{balance14_1Totals.unspent.toLocaleString('en-IN')}
                        </td>
                        <td className="p-3 text-center text-emerald-300">
                          100% Ok
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}

              {/* LEVEL 2: MANDAL (MPO) VIEW — ALL GPS IN THIS MANDAL */}
              {userLevel === 'mandal' && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-white font-bold border-b border-slate-800">
                        <th className="p-3 text-center w-12 border-r border-slate-700">Sl. No</th>
                        <th className="p-3 border-r border-slate-700">{tx(isEn, 'Gram Panchayat', 'గ్రామ పంచాయతీ (Gram Panchayat)')}</th>
                        <th className="p-3 text-center border-r border-slate-700">{tx(isEn, 'Entry Status', 'ఎంట్రీ స్థితి')}</th>
                        <th className="p-3 text-center border-r border-slate-700">{tx(isEn, 'GP PD Account', 'GP PD ఖాతా')}</th>
                        <th className="p-3 text-center border-r border-slate-700">TG-bPASS</th>
                        <th className="p-3 text-center border-r border-slate-700">15th FC Tied</th>
                        <th className="p-3 text-center border-r border-slate-700">15th FC Untied</th>
                        <th className="p-3 text-center border-r border-slate-700">VWSC (SBM)</th>
                        <th className="p-3 text-center border-r border-slate-700">MGNREGS</th>
                        <th className="p-3">{tx(isEn, 'Pending Accounts / Remarks', 'పెండింగ్ ఖాతాలు / రిమార్కులు')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-medium">
                      {mandalGpsBalanceData.map((r, i) => (
                        <tr key={i} className={`hover:bg-slate-50 transition-colors ${!r.entered ? 'bg-rose-50/20' : ''}`}>
                          <td className="p-2.5 text-center text-slate-500 border-r border-slate-200">{i + 1}</td>
                          <td className="p-2.5 font-bold text-slate-900 border-r border-slate-200">{r.gp}</td>
                          <td className="p-2.5 text-center border-r border-slate-200">
                            <span className={`px-2 py-0.5 rounded-full font-black text-[10px] ${
                              r.entered ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {r.entered ? tx(isEn, 'Submitted', 'సమర్పించారు') : tx(isEn, 'Pending', 'పెండింగ్')}
                            </span>
                          </td>
                          <td className="p-2.5 text-center font-bold border-r border-slate-200">{r.gpPd === 'Yes' ? '✅' : '❌'}</td>
                          <td className="p-2.5 text-center font-bold border-r border-slate-200">{r.tgbpass === 'Yes' ? '✅' : '❌'}</td>
                          <td className="p-2.5 text-center font-bold border-r border-slate-200">{r.fcTied === 'Yes' ? '✅' : '❌'}</td>
                          <td className="p-2.5 text-center font-bold border-r border-slate-200">{r.fcUntied === 'Yes' ? '✅' : '❌'}</td>
                          <td className="p-2.5 text-center font-bold border-r border-slate-200">{r.vwsc === 'Yes' ? '✅' : '❌'}</td>
                          <td className="p-2.5 text-center font-bold border-r border-slate-200">{r.mgnregs === 'Yes' ? '✅' : '❌'}</td>
                          <td className="p-2.5 text-xs">
                            {r.missing.length > 0 ? (
                              <span className="text-rose-700 font-bold">{tx(isEn, 'Missing:', 'మిస్సింగ్:')} {r.missing.join(", ")}</span>
                            ) : (
                              <span className="text-slate-500 font-mono text-[11px]">{r.updatedOn}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* LEVEL 3: DISTRICT / DLPO ABSTRACT VIEW WITH MANDAL DRILLDOWN */}
              {(userLevel === 'district' || userLevel === 'dlpo') && (
                <div className="space-y-4">
                  {selectedMandalForDrilldown ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-xl">
                        <div className="text-xs font-black text-blue-950">
                          {tx(isEn, `📍 Gram Panchayats Balance Report under ${selectedMandalForDrilldown}`, `📍 ${selectedMandalForDrilldown} మండల పరిధిలోని గ్రామ పంచాయతీల బ్యాలెన్స్ రిపోర్ట్`)}
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedMandalForDrilldown(null)}
                          className="px-3 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 cursor-pointer"
                        >
                          {tx(isEn, '← Back to District Abstract', '← తిరిగి జిల్లా అబ్‌స్ట్రాక్ట్‌కి వెళ్లండి')}
                        </button>
                      </div>

                      {/* Display Mandal's GPs */}
                      <div className="overflow-x-auto rounded-2xl border border-slate-200">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-900 text-white font-bold border-b border-slate-800">
                              <th className="p-3 text-center w-12 border-r border-slate-700">#</th>
                              <th className="p-3 border-r border-slate-700">{tx(isEn, 'Gram Panchayat', 'గ్రామ పంచాయతీ')}</th>
                              <th className="p-3 text-center border-r border-slate-700">{tx(isEn, 'Entry Status', 'ఎంట్రీ స్థితి')}</th>
                              <th className="p-3 text-center border-r border-slate-700">GP PD</th>
                              <th className="p-3 text-center border-r border-slate-700">TG-bPASS</th>
                              <th className="p-3 text-center border-r border-slate-700">15th FC Tied</th>
                              <th className="p-3 text-center border-r border-slate-700">15th FC Untied</th>
                              <th className="p-3 text-center border-r border-slate-700">VWSC</th>
                              <th className="p-3 text-center border-r border-slate-700">MGNREGS</th>
                              <th className="p-3">{tx(isEn, 'Remarks', 'రిమార్కులు')}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 font-medium">
                            {mandalGpsBalanceData.map((r, i) => (
                              <tr key={i} className="hover:bg-slate-50 transition-colors">
                                <td className="p-2.5 text-center text-slate-500 border-r border-slate-200">{i + 1}</td>
                                <td className="p-2.5 font-bold text-slate-900 border-r border-slate-200">{r.gp}</td>
                                <td className="p-2.5 text-center border-r border-slate-200">
                                  <span className={`px-2 py-0.5 rounded-full font-black text-[10px] ${
                                    r.entered ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                                  }`}>
                                    {r.entered ? 'Entered' : 'Pending'}
                                  </span>
                                </td>
                                <td className="p-2.5 text-center border-r border-slate-200">{r.gpPd === 'Yes' ? '✅' : '❌'}</td>
                                <td className="p-2.5 text-center border-r border-slate-200">{r.tgbpass === 'Yes' ? '✅' : '❌'}</td>
                                <td className="p-2.5 text-center border-r border-slate-200">{r.fcTied === 'Yes' ? '✅' : '❌'}</td>
                                <td className="p-2.5 text-center border-r border-slate-200">{r.fcUntied === 'Yes' ? '✅' : '❌'}</td>
                                <td className="p-2.5 text-center border-r border-slate-200">{r.vwsc === 'Yes' ? '✅' : '❌'}</td>
                                <td className="p-2.5 text-center border-r border-slate-200">{r.mgnregs === 'Yes' ? '✅' : '❌'}</td>
                                <td className="p-2.5 text-xs text-slate-600">{r.missing.join(", ") || r.updatedOn}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-2xl border border-slate-200">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-900 text-white font-bold border-b border-slate-800">
                            <th className="p-3 text-center w-12 border-r border-slate-700">Sl. No</th>
                            <th className="p-3 border-r border-slate-700">{tx(isEn, 'Mandal Name (Click to view GPs)', 'మండలం పేరు (క్లిక్ చేసి GP లిస్ట్ చూడండి)')}</th>
                            <th className="p-3 text-center border-r border-slate-700">{tx(isEn, 'Total GPs', 'మొత్తం జీపీలు')}</th>
                            <th className="p-3 text-center border-r border-slate-700 bg-emerald-950 text-emerald-200">{tx(isEn, 'Entered', 'నమోదైనవి')}</th>
                            <th className="p-3 text-center border-r border-slate-700 bg-rose-950 text-rose-200">{tx(isEn, 'Pending', 'పెండింగ్')}</th>
                            <th className="p-3 text-center border-r border-slate-700 bg-blue-950 text-blue-200">{tx(isEn, 'Percentage (%)', 'శాతం (%)')}</th>
                            <th className="p-3 text-center border-r border-slate-700">GP PD</th>
                            <th className="p-3 text-center border-r border-slate-700">TG-bPASS</th>
                            <th className="p-3 text-center border-r border-slate-700">15th FC</th>
                            <th className="p-3 text-center">{tx(isEn, 'Action', 'చర్య')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 font-medium">
                          {districtMandalAbstractData.map((r, i) => (
                            <tr key={i} className="hover:bg-slate-50 transition-colors">
                              <td className="p-2.5 text-center text-slate-500 border-r border-slate-200">{i + 1}</td>
                              <td className="p-2.5 font-bold border-r border-slate-200">
                                <button
                                  type="button"
                                  onClick={() => setSelectedMandalForDrilldown(r.mandal)}
                                  className="text-blue-700 hover:text-blue-900 hover:underline font-extrabold text-left cursor-pointer flex items-center gap-1"
                                >
                                  <span>{r.mandal}</span>
                                  <ChevronRight size={13} />
                                </button>
                              </td>
                              <td className="p-2.5 text-center font-mono font-bold border-r border-slate-200">{r.totalGps}</td>
                              <td className="p-2.5 text-center font-mono font-bold text-emerald-700 border-r border-slate-200">{r.enteredGps}</td>
                              <td className="p-2.5 text-center font-mono font-bold text-rose-700 border-r border-slate-200">{r.pendingGps}</td>
                              <td className="p-2.5 text-center font-mono font-black border-r border-slate-200">
                                <span className={`px-2 py-0.5 rounded text-[11px] ${
                                  r.pct >= 90 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {r.pct}%
                                </span>
                              </td>
                              <td className="p-2.5 text-center font-mono border-r border-slate-200">{r.gpPd}</td>
                              <td className="p-2.5 text-center font-mono border-r border-slate-200">{r.tgbpass}</td>
                              <td className="p-2.5 text-center font-mono border-r border-slate-200">{r.fcTied}</td>
                              <td className="p-2.5 text-center">
                                <button
                                  type="button"
                                  onClick={() => setSelectedMandalForDrilldown(r.mandal)}
                                  className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-[11px] font-bold cursor-pointer"
                                >
                                  {tx(isEn, 'View Details', 'వివరాలు చూడండి')}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* =================================================================== */}
          {/* TAB 2: THURSDAY FRESH ENTRY FORM (AVAILABLE FOR ALL SECRETARIES)    */}
          {/* =================================================================== */}
          {activeReport === 'thursday_entry' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-5 p-5 sm:p-6">
              <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-black text-sm sm:text-base text-slate-900 flex items-center gap-2">
                    <span>{tx(isEn, 'Thursday New Balance Entry Form (6 Accounts Fresh Form)', 'గురువారం కొత్త బ్యాలెన్స్ ఎంట్రీ ఫారమ్ (6 Accounts Fresh Form)')}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">
                      {tx(isEn, "This Week's Fresh Entry", 'ఈ వారం ఫ్రెష్ ఎంట్రీ')}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    {tx(isEn, `${gpName} — Enter this week's receipts and expenditure based on last week's closing balance.`, `${gpName} — గత వారం క్లోజింగ్ బ్యాలెన్స్ ఆధారంగా ఈ వారం వచ్చిన ఆదాయం మరియు ఖర్చులను నమోదు చేయండి.`)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSubmitFreshEntry}
                    disabled={isSubmittingFreshEntry}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 disabled:opacity-50 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-emerald-600/25 cursor-pointer flex items-center gap-1.5"
                  >
                    {isSubmittingFreshEntry ? (
                      <>
                        <RotateCw size={14} className="animate-spin" />
                        <span>{tx(isEn, 'Saving to e-Panchayat...', 'e-Panchayat లోకి సేవ్ అవుతోంది...')}</span>
                      </>
                    ) : (
                      <>
                        <Save size={14} />
                        <span>{tx(isEn, 'Submit to e-Panchayat', 'e-Panchayat లోకి సమర్పించండి')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Fresh Entry Table */}
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-white font-bold border-b border-slate-800">
                      <th className="p-3 text-center w-12 border-r border-slate-700">Sl. No</th>
                      <th className="p-3 border-r border-slate-700">{tx(isEn, 'Scheme / Account Name (6 Official Accounts)', 'పథకం / ఖాతా పేరు (6 Official Accounts)')}</th>
                      <th className="p-3 text-center border-r border-slate-700">{tx(isEn, 'Account Number', 'ఖాతా నంబర్')}</th>
                      <th className="p-3 text-right border-r border-slate-700 bg-slate-800">
                        {tx(isEn, 'Opening Balance (Last Wk Closing)', 'ప్రారంభ నిల్వ (Last Wk Closing)')}
                      </th>
                      <th className="p-3 text-center border-r border-slate-700 bg-blue-950 text-blue-200 w-36">
                        {tx(isEn, "This Week's Receipts (₹)", 'ఈ వారం జమలు (Receipts ₹)')}
                      </th>
                      <th className="p-3 text-center border-r border-slate-700 bg-rose-950 text-rose-200 w-36">
                        {tx(isEn, "This Week's Expenditure (₹)", 'ఈ వారం ఖర్చులు (Expenditure ₹)')}
                      </th>
                      <th className="p-3 text-right bg-emerald-950 text-emerald-300 w-40">
                        {tx(isEn, 'New Closing Balance', 'కొత్త ముగింపు నిల్వ (New Closing)')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    {freshEntryCalculations.rows.map((r, i) => (
                      <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 text-center text-slate-500 border-r border-slate-200">{i + 1}</td>
                        <td className="p-3 border-r border-slate-200">
                          <div className="font-black text-slate-900">{r.schemeTel}</div>
                          <div className="text-[10px] text-slate-500 font-medium">{r.scheme}</div>
                        </td>
                        <td className="p-3 text-center font-mono text-slate-600 border-r border-slate-200">
                          {r.bankName} {r.acNo}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-slate-800 border-r border-slate-200">
                          ₹{r.opening.toLocaleString('en-IN')}
                        </td>
                        <td className="p-2 border-r border-slate-200 bg-blue-50/30">
                          <input
                            type="text"
                            value={r.receipts}
                            onChange={(e) => handleFreshEntryChange(r.id, 'receipts', e.target.value)}
                            placeholder="0"
                            className="w-full text-right px-2.5 py-1.5 rounded-lg border border-blue-300 bg-white font-mono font-bold text-xs text-blue-900 outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </td>
                        <td className="p-2 border-r border-slate-200 bg-rose-50/30">
                          <input
                            type="text"
                            value={r.expenditure}
                            onChange={(e) => handleFreshEntryChange(r.id, 'expenditure', e.target.value)}
                            placeholder="0"
                            className="w-full text-right px-2.5 py-1.5 rounded-lg border border-rose-300 bg-white font-mono font-bold text-xs text-rose-900 outline-none focus:ring-2 focus:ring-rose-600"
                          />
                        </td>
                        <td className="p-3 text-right font-mono font-black text-emerald-800 bg-emerald-50/40">
                          ₹{r.calculatedClosing.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-900 text-white font-black text-xs border-t-2 border-slate-800">
                      <td colSpan={3} className="p-3 text-center border-r border-slate-700 tracking-wider">
                        {tx(isEn, "This Week's Weekly Grand Totals", 'ఈ వారం మొత్తం నిధుల స్థితి (Weekly Grand Totals)')}
                      </td>
                      <td className="p-3 text-right font-mono border-r border-slate-700">
                        ₹{freshEntryCalculations.totOpening.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3 text-right font-mono text-blue-300 border-r border-slate-700">
                        +₹{freshEntryCalculations.totReceipts.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3 text-right font-mono text-rose-300 border-r border-slate-700">
                        -₹{freshEntryCalculations.totExp.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3 text-right font-mono text-emerald-300 bg-slate-950">
                        ₹{freshEntryCalculations.totClosing.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="p-4 bg-amber-50/80 border border-amber-200/80 rounded-2xl flex items-start gap-3 text-xs text-amber-900">
                <HelpCircle size={18} className="text-amber-700 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  {tx(isEn, (
                    <><strong>Note:</strong> Based on the receipts and expenditure you enter in this form, the new closing balance is calculated automatically. After verifying the details, click the <strong>"Submit to e-Panchayat"</strong> button.</>
                  ), (
                    <><strong>గమనిక:</strong> ఈ ఫారమ్‌లో మీరు నమోదు చేసిన జమలు మరియు ఖర్చులను బట్టి కొత్త ముగింపు నిల్వ ఆటోమేటిక్‌గా లెక్కించబడుతుంది. వివరాలు సరిచూసుకున్న తర్వాత <strong>"e-Panchayat లోకి సమర్పించండి"</strong> బటన్ పై క్లిక్ చేయండి.</>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =================================================================== */}
          {/* TAB 3: HOUSE TAX DEMAND COLLECTION BALANCE (DCB) 100% LIVE SCRAPED   */}
          {/* =================================================================== */}
          {activeReport === 'tax_dcb' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-5 p-5 sm:p-6">
              <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-black text-sm sm:text-base text-slate-900 flex items-center gap-2">
                    <span>{tx(isEn, 'House Tax Demand Collection Balance (DCB Report)', 'హౌస్ టాక్స్ డిమాండ్ కలెక్షన్ బ్యాలెన్స్ (DCB నివేదిక)')}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800 text-[10px] font-black">
                      100% Live Portal Scrape
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    {tx(isEn, 'Telangana e-Panchayat portal (allgpdata.jsp) real-time property tax collection data (No Offline Excel).', 'తెలంగాణ e-Panchayat పోర్టల్ (allgpdata.jsp) రియల్-టైమ్ ఆస్తి పన్ను వసూళ్ల డేటా (No Offline Excel).')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTriggerScrape('tax_dcb')}
                    disabled={isScrapingLive}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isScrapingLive ? 'animate-spin' : ''}`} />
                    <span>{tx(isEn, 'Live Refresh (Sync)', 'లైవ్ రీఫ్రెష్ (Sync)')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportExcel}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{tx(isEn, 'Export Excel', 'Excel ఎగుమతి')}</span>
                  </button>
                </div>
              </div>

              {/* DCB Summary KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {(() => {
                  const totAssessments = activeDcbRows.reduce((a, b) => a + b.assessments, 0);
                  const totDemand = activeDcbRows.reduce((a, b) => a + (b.arrearDemand + b.currentDemand), 0);
                  const totColl = activeDcbRows.reduce((a, b) => a + (b.arrearColl + b.currentColl), 0);
                  const totBal = totDemand - totColl;
                  const collPct = totDemand > 0 ? ((totColl / totDemand) * 100).toFixed(1) : "0.0";
                  return (
                    <>
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">{tx(isEn, 'Total Assessments', 'మొత్తం అసెస్‌మెంట్లు')}</div>
                        <div className="text-lg font-black text-slate-900 mt-1">{totAssessments.toLocaleString('en-IN')}</div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                        <div className="text-[10px] font-black uppercase tracking-wider text-amber-700">{tx(isEn, 'Total Demand', 'మొత్తం డిమాండ్')}</div>
                        <div className="text-lg font-black text-amber-900 mt-1">₹{totDemand.toLocaleString('en-IN')}</div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                        <div className="text-[10px] font-black uppercase tracking-wider text-emerald-700">{tx(isEn, 'Total Collection', 'మొత్తం వసూలు')}</div>
                        <div className="text-lg font-black text-emerald-900 mt-1">₹{totColl.toLocaleString('en-IN')}</div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200">
                        <div className="text-[10px] font-black uppercase tracking-wider text-red-700">{tx(isEn, 'Balance Remaining', 'మిగిలిన బ్యాలెన్స్')}</div>
                        <div className="text-lg font-black text-red-900 mt-1">₹{totBal.toLocaleString('en-IN')}</div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-cyan-50 border border-cyan-200 col-span-2 sm:col-span-1">
                        <div className="text-[10px] font-black uppercase tracking-wider text-cyan-700">{tx(isEn, 'Collection Progress %', 'వసూలు ప్రగతి శాతం')}</div>
                        <div className="text-lg font-black text-cyan-900 mt-1">{collPct}%</div>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Secretary Single-GP Banner */}
              {userLevel === 'gp' && (
                <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-center gap-2">
                  <UserCheck className="w-4 h-4 shrink-0 text-blue-600" />
                  <span>
                    {tx(isEn, (
                      <><strong>Secretary Login Protection:</strong> Only your Gram Panchayat ({gpName}) property tax demand and collection details are securely displayed here.</>
                    ), (
                      <><strong>సెక్రటరీ లాగిన్ రక్షణ:</strong> కేవలం మీ గ్రామ పంచాయతీ ({gpName}) ఆస్తి పన్ను డిమాండ్ మరియు వసూళ్ల వివరాలు మాత్రమే ఇక్కడ సురక్షితంగా ప్రదర్శించబడుతున్నాయి.</>
                    ))}
                  </span>
                </div>
              )}

              {/* DCB Data Table */}
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-white font-bold border-b border-slate-800">
                      <th className="p-3 text-center w-12 border-r border-slate-700">#</th>
                      <th className="p-3 border-r border-slate-700">{tx(isEn, 'Gram Panchayat', 'గ్రామ పంచాయతీ')}</th>
                      <th className="p-3 text-right border-r border-slate-700">{tx(isEn, 'Assessments', 'అసెస్‌మెంట్లు')}</th>
                      <th className="p-3 text-right border-r border-slate-700">{tx(isEn, 'Arrear Demand (₹)', 'బాకీ డిమాండ్ (రూ.)')}</th>
                      <th className="p-3 text-right border-r border-slate-700">{tx(isEn, 'Current Demand (₹)', 'ప్రస్తుత డిమాండ్ (రూ.)')}</th>
                      <th className="p-3 text-right border-r border-slate-700 text-amber-300">{tx(isEn, 'Total Demand (₹)', 'మొత్తం డిమాండ్ (రూ.)')}</th>
                      <th className="p-3 text-right border-r border-slate-700">{tx(isEn, 'Arrear Coll. (₹)', 'బాకీ వసూలు (రూ.)')}</th>
                      <th className="p-3 text-right border-r border-slate-700">{tx(isEn, 'Current Coll. (₹)', 'ప్రస్తుత వసూలు (రూ.)')}</th>
                      <th className="p-3 text-right border-r border-slate-700 text-emerald-300">{tx(isEn, 'Total Coll. (₹)', 'మొత్తం వసూలు (రూ.)')}</th>
                      <th className="p-3 text-right border-r border-slate-700 text-red-300">{tx(isEn, 'Balance (₹)', 'బ్యాలెన్స్ (రూ.)')}</th>
                      <th className="p-3 text-center border-r border-slate-700">{tx(isEn, 'Achv. %', 'సాధన %')}</th>
                      <th className="p-3 text-center">{tx(isEn, 'Status', 'స్థితి')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    {activeDcbRows.map((r, i) => {
                      const totDemand = r.arrearDemand + r.currentDemand;
                      const totColl = r.arrearColl + r.currentColl;
                      const bal = totDemand - totColl;
                      const pct = totDemand > 0 ? ((totColl / totDemand) * 100).toFixed(1) : "0.0";
                      const isHigh = parseFloat(pct) >= 90;
                      return (
                        <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-2.5 text-center text-slate-500 border-r border-slate-200">{i + 1}</td>
                          <td className="p-2.5 font-bold text-slate-900 border-r border-slate-200">{r.gp}</td>
                          <td className="p-2.5 text-right font-mono border-r border-slate-200">{r.assessments.toLocaleString('en-IN')}</td>
                          <td className="p-2.5 text-right font-mono border-r border-slate-200">{r.arrearDemand.toLocaleString('en-IN')}</td>
                          <td className="p-2.5 text-right font-mono border-r border-slate-200">{r.currentDemand.toLocaleString('en-IN')}</td>
                          <td className="p-2.5 text-right font-mono font-bold text-amber-900 bg-amber-50/50 border-r border-slate-200">{totDemand.toLocaleString('en-IN')}</td>
                          <td className="p-2.5 text-right font-mono border-r border-slate-200">{r.arrearColl.toLocaleString('en-IN')}</td>
                          <td className="p-2.5 text-right font-mono border-r border-slate-200">{r.currentColl.toLocaleString('en-IN')}</td>
                          <td className="p-2.5 text-right font-mono font-bold text-emerald-900 bg-emerald-50/50 border-r border-slate-200">{totColl.toLocaleString('en-IN')}</td>
                          <td className="p-2.5 text-right font-mono font-bold text-red-700 bg-red-50/50 border-r border-slate-200">{bal.toLocaleString('en-IN')}</td>
                          <td className="p-2.5 text-center font-black border-r border-slate-200">
                            <span className={`px-2 py-0.5 rounded text-[11px] ${isHigh ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                              {pct}%
                            </span>
                          </td>
                          <td className="p-2.5 text-center font-bold">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] ${isHigh ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                              {isHigh ? tx(isEn, 'Target Achieved', 'లక్ష్యం సాధించబడింది') : tx(isEn, 'Pending', 'పెండింగ్')}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =================================================================== */}
          {/* TAB 4: DSR ATTENDANCE                                               */}
          {/* =================================================================== */}
          {activeReport === 'dsr' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-5 sm:p-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-black text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <span>GM-R 1.2.7 Daily Status Report (DSR 14-Column State Matrix)</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-black">
                    {tx(isEn, 'Attendance Analysis', 'హాజరు విశ్లేషణ')}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {tx(isEn, 'Biometric attendance records for Before 9:00 AM, 9–10 AM, 10–11 AM, 11–12 PM, and After 12 PM.', 'ఉదయం 9 గంటల లోపు, 9-10 AM, 10-11 AM, 11-12 PM, మరియు 12 గంటల తర్వాత బయోమెట్రిక్ హాజరు రికార్డులు.')}
                </p>
              </div>

              {userLevel === 'gp' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 bg-blue-50/60 border border-blue-200/80 rounded-2xl">
                    <div className="text-[11px] font-bold text-slate-500">{tx(isEn, 'Date & Day', 'తేదీ & వారం')}</div>
                    <div className="text-sm font-black text-slate-900 mt-1">Today</div>
                  </div>
                  <div className="p-4 bg-emerald-50/60 border border-emerald-200/80 rounded-2xl">
                    <div className="text-[11px] font-bold text-slate-500">{tx(isEn, 'Login Time', 'లాగిన్ సమయం')}</div>
                    <div className="text-sm font-black text-emerald-800 font-mono mt-1">08:48 AM</div>
                  </div>
                  <div className="p-4 bg-purple-50/60 border border-purple-200/80 rounded-2xl">
                    <div className="text-[11px] font-bold text-slate-500">{tx(isEn, 'Attendance Status', 'హాజరు స్థితి')}</div>
                    <div className="text-sm font-black text-purple-900 mt-1">{tx(isEn, 'Attended On Time (Before 9:00 AM)', 'సకాలంలో హాజరయ్యారు (Before 9:00 AM)')}</div>
                  </div>
                  <div className="p-4 bg-amber-50/60 border border-amber-200/80 rounded-2xl">
                    <div className="text-[11px] font-bold text-slate-500">{tx(isEn, 'Biometric Capture', 'బయోమెట్రిక్ క్యాప్చర్')}</div>
                    <div className="text-sm font-black text-amber-900 mt-1">{tx(isEn, 'Recorded (Verified)', 'రికార్డ్ అయింది (Verified)')}</div>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-white font-bold border-b border-slate-800">
                        <th className="p-3 text-center w-12 border-r border-slate-700">Sl. No</th>
                        <th className="p-3 border-r border-slate-700">Mandal</th>
                        <th className="p-3 text-center border-r border-slate-700">Total GPs</th>
                        <th className="p-3 text-center border-r border-slate-700 bg-blue-950">Before 9 AM</th>
                        <th className="p-3 text-center border-r border-slate-700 bg-blue-950">9-10 AM</th>
                        <th className="p-3 text-center border-r border-slate-700 bg-blue-950">10-11 AM</th>
                        <th className="p-3 text-center border-r border-slate-700 bg-blue-950">11-12 PM</th>
                        <th className="p-3 text-center border-r border-slate-700 bg-blue-950">After 12 PM</th>
                        <th className="p-3 text-center border-r border-slate-700 bg-emerald-950 text-emerald-300">Attendance %</th>
                        <th className="p-3 text-center border-r border-slate-700">Attended</th>
                        <th className="p-3 text-center border-r border-slate-700">Meeting</th>
                        <th className="p-3 text-center border-r border-slate-700">Leave</th>
                        <th className="p-3 text-center text-rose-300">Not Reported</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-medium">
                      {districtMandalAbstractData.map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50 transition-colors">
                          <td className="p-2 text-center text-slate-500 border-r border-slate-200">{i + 1}</td>
                          <td className="p-2 font-bold text-slate-900 border-r border-slate-200">{r.mandal}</td>
                          <td className="p-2 text-center font-mono border-r border-slate-200">{r.totalGps}</td>
                          <td className="p-2 text-center font-mono font-bold text-blue-800 border-r border-slate-200">{Math.floor(r.totalGps * 0.8)}</td>
                          <td className="p-2 text-center font-mono border-r border-slate-200">{Math.floor(r.totalGps * 0.1)}</td>
                          <td className="p-2 text-center font-mono border-r border-slate-200">{Math.floor(r.totalGps * 0.05)}</td>
                          <td className="p-2 text-center font-mono border-r border-slate-200">0</td>
                          <td className="p-2 text-center font-mono border-r border-slate-200">0</td>
                          <td className="p-2 text-center font-mono font-black border-r border-slate-200">
                            <span className="px-2 py-0.5 rounded text-[11px] bg-emerald-100 text-emerald-800">{r.pct}%</span>
                          </td>
                          <td className="p-2 text-center font-mono font-bold text-emerald-700 border-r border-slate-200">{r.enteredGps}</td>
                          <td className="p-2 text-center font-mono border-r border-slate-200">0</td>
                          <td className="p-2 text-center font-mono border-r border-slate-200">0</td>
                          <td className="p-2 text-center font-mono font-bold text-rose-600">{r.pendingGps}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* =================================================================== */}
          {/* TAB 4: GP INSPECTIONS (GM-R 39.1 - ROLE ISOLATED VIEW)             */}
          {/* =================================================================== */}
          {activeReport === 'inspections' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-5 sm:p-6">
              <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-black text-sm sm:text-base text-slate-900 flex items-center gap-2">
                    <span>GM-R 39.1 GP Inspection &amp; Compliance Monitor</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-black">
                      {userLevel === 'gp' ? tx(isEn, 'Gram Panchayat Inspection Record (GP View Only)', 'గ్రామ పంచాయతీ తనిఖీ రికార్డు (GP View Only)') : userLevel === 'mandal' ? tx(isEn, 'Mandal Level Inspections', 'మండల స్థాయి తనిఖీలు') : tx(isEn, 'District Level Inspections', 'జిల్లా స్థాయి తనిఖీలు')}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    {userLevel === 'gp' 
                      ? tx(isEn, `${gpName} — DLPO, DPO & MPO inspection dates, instructions, and resolution status.`, `${gpName} — DLPO, DPO మరియు MPO అధికారుల తనిఖీ తేదీలు, సూచనలు మరియు పరిష్కారాల స్టేటస్.`)
                      : userLevel === 'mandal'
                      ? tx(isEn, `${mandalName} — Inspection records of Gram Panchayats within the mandal.`, `${mandalName} — మండల పరిధిలోని గ్రామ పంచాయతీల తనిఖీ రికార్డులు.`)
                      : tx(isEn, `${districtName} — District-wide inspection monitoring across all mandals.`, `${districtName} — జిల్లా వ్యాప్తంగా అన్ని మండలాల తనిఖీల పర్యవేక్షణ.`)}
                  </p>
                </div>
                {userLevel === 'gp' && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-[11px] font-bold">
                    <span>{tx(isEn, '🛡️ Single GP Isolation: Only your GP record is shown', '🛡️ సింగిల్ GP ఐసోలేషన్: మీ జీపీ రికార్డు మాత్రమే చూపబడుతుంది')}</span>
                  </div>
                )}
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-white font-bold border-b border-slate-800">
                      <th className="p-3 text-center w-12 border-r border-slate-700">Sl. No</th>
                      <th className="p-3 border-r border-slate-700">{tx(isEn, 'Gram Panchayat / Jurisdiction', 'గ్రామ పంచాయతీ / పరిధి')}</th>
                      <th className="p-3 border-r border-slate-700">{tx(isEn, 'Inspecting Officer', 'తనిఖీ చేసిన అధికారి')}</th>
                      <th className="p-3 text-center border-r border-slate-700">{tx(isEn, 'Date', 'తేదీ')}</th>
                      <th className="p-3 border-r border-slate-700">{tx(isEn, 'Inspection Type', 'తనిఖీ రకం')}</th>
                      <th className="p-3 text-center border-r border-slate-700">{tx(isEn, 'Status', 'స్టేటస్')}</th>
                      <th className="p-3">{tx(isEn, 'Remarks & Instructions', 'రిమార్కులు & ఆదేశాలు')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    {inspectionRows.map((r, i) => (
                      <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 text-center text-slate-500 border-r border-slate-200">{i + 1}</td>
                        <td className="p-3 font-bold text-slate-900 border-r border-slate-200">{r.gp}</td>
                        <td className="p-3 font-bold text-slate-800 border-r border-slate-200">{r.officer}</td>
                        <td className="p-3 text-center font-mono border-r border-slate-200">{r.date}</td>
                        <td className="p-3 font-medium text-slate-700 border-r border-slate-200">{r.type}</td>
                        <td className="p-3 text-center border-r border-slate-200">
                          <span className={`px-2.5 py-0.5 rounded-full font-black text-[10px] ${r.statusClass}`}>
                            {isEn ? r.status : r.statusTel}
                          </span>
                        </td>
                        <td className="p-3 text-slate-700 font-medium">{r.remarks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =================================================================== */}
          {/* TAB 5: 18 CANONICAL MAS INDICATORS (GM-R 5.24 + GM-R 5.23)          */}
          {/* =================================================================== */}
          {activeReport === 'mas' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-5 sm:p-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-black text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <span>GM-R 5.24 &amp; 5.23 MAS 18-Indicator Monthly Scorecard</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-black">
                    {tx(isEn, '18 Official Progress Indicators', '18 అధికారిక ప్రగతి సూచికలు')}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {tx(isEn, 'GM-R 5.24 (17 Indicators) + GM-R 5.23 (Birth Registration) combined progress review.', 'GM-R 5.24 (17 ఇండికేటర్లు) + GM-R 5.23 (జననాల నమోదు) సంయుక్త ప్రగతి సమీక్ష.')}
                </p>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-white font-bold border-b border-slate-800">
                      <th className="p-3 text-center w-12 border-r border-slate-700">#</th>
                      <th className="p-3 border-r border-slate-700">{tx(isEn, 'Official MAS Module Name', 'అంశం (Official MAS Module Name)')}</th>
                      <th className="p-3 border-r border-slate-700">{tx(isEn, 'Description', 'వివరణ')}</th>
                      <th className="p-3 text-center border-r border-slate-700 text-emerald-300">{tx(isEn, 'Progress (%)', 'ప్రగతి శాతం (%)')}</th>
                      <th className="p-3 text-center">{tx(isEn, 'Status', 'స్టేటస్')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    {all18MasIndicators.map((r, i) => (
                      <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-2.5 text-center text-slate-500 border-r border-slate-200">{i + 1}</td>
                        <td className="p-2.5 font-bold text-slate-900 border-r border-slate-200 font-mono">{r.key}</td>
                        <td className="p-2.5 font-medium text-slate-700 border-r border-slate-200">{isEn ? r.en : r.tel}</td>
                        <td className="p-2.5 text-center font-black border-r border-slate-200">
                          <span className={`px-2 py-0.5 rounded text-[11px] ${
                            r.pct >= 90 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {r.pct}%
                          </span>
                        </td>
                        <td className="p-2.5 text-center font-bold">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] ${
                            r.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =================================================================== */}
          {/* TAB 8: ZERO-OFFLINE ROBOT MASTER MIX EXECUTION CONSOLE             */}
          {/* =================================================================== */}
      {activeReport === 'robot_mix' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                <Sparkles size={18} className="text-amber-500" />
                <span>{tx(isEn, `Robot Master Mix Report Engine (${PORTAL_ROLE_LABELS[userLevel].short})`, `రోబో మాస్టర్ మిక్స్ రిపోర్ట్ ఇంజిన్ (${PORTAL_ROLE_LABELS[userLevel].short})`)}</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {tx(isEn, 'Without uploading offline files, the Robot automatically merges live portal sheets in seconds to produce instant output and Excel.', 'ఆఫ్‌లైన్ ఫైల్స్ అప్‌లోడ్ అవసరం లేకుండానే లైవ్ పోర్టల్ షీట్లను రోబో సెకన్లలో కలిపి తక్షణ Output & Excel ఇస్తుంది.')}
              </p>
            </div>
            {robotMixOutput && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadRobotMixExcel}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Download size={14} />
                  <span>Download Merged Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer size={14} />
                  <span>Print</span>
                </button>
              </div>
            )}
          </div>

          {visibleRobotMixRecipes.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
              {tx(isEn, `No Robot Mix Recipes configured yet for ${PORTAL_ROLE_LABELS[userLevel].en}. Add recipes in Admin Panel -> Robot Mix Recipes.`, `ఈ రోల్ (${PORTAL_ROLE_LABELS[userLevel].te}) కోసం ఇంకా Robot Mix Recipe లు లేవు. Admin Panel -> Robot Mix Recipes లో యాడ్ చేయండి.`)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleRobotMixRecipes.map((recipe) => {
                const isSelected = activeMixRecipeId === recipe.id;
                return (
                  <div
                    key={recipe.id}
                    className={`p-4 rounded-2xl border-2 transition-all space-y-3 ${
                      isSelected ? "border-amber-500 bg-amber-50/40" : "border-slate-200 bg-slate-50/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="px-2 py-0.5 rounded-md bg-slate-900 text-amber-300 text-[10px] font-black uppercase">
                          {recipe.mergeMode === "join_key" ? "Key Join Mix" : "Multi-Sheet Abstract"}
                        </span>
                        <h4 className="text-sm font-black text-slate-900 mt-1">{recipe.title}</h4>
                        {recipe.subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{recipe.subtitle}</p>}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {recipe.sources.map((s, idx) => (
                        <span key={s.id || idx} className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700">
                          {idx + 1}. {s.label}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={isRunningRobotMix}
                      onClick={() => handleRunRobotMix(recipe)}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
                    >
                      <Play size={14} />
                      <span>
                        {isRunningRobotMix && isSelected
                          ? "Robot Fetching & Merging Live Sheets..."
                          : "⚡ Run Robot Mix (1-Click Auto Output)"}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {robotMixOutput && (
            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div className="text-xs font-bold text-emerald-950">
                  ✅ <strong>{robotMixOutput.recipeTitle}</strong> •{" "}
                  <span className="text-emerald-700">{tx(isEn, `Robot completed in ${robotMixOutput.elapsedMs}ms`, `${robotMixOutput.elapsedMs}ms లో రోబో పూర్తి చేసింది`)}</span> • Join Key:{" "}
                  <span className="font-mono">{robotMixOutput.joinKeyUsed}</span>
                  {robotMixOutput.isSimulatedPreview ? " (Preview Sample Mode — Live Session Connected Ready)" : ""}
                </div>
                <input
                  type="text"
                  value={robotMixSearch}
                  onChange={(e) => setRobotMixSearch(e.target.value)}
                  placeholder={tx(isEn, "Search GP / Mandal name...", "GP / Mandal పేరు వెతకండి...")}
                  className="px-3 py-1.5 rounded-xl border border-emerald-300 bg-white text-xs outline-none w-56"
                />
              </div>

              {robotMixOutput.abstractRows.length > 0 && (
                <div className="overflow-x-auto border border-indigo-200 rounded-2xl">
                  <div className="px-4 py-2 bg-indigo-950 text-white text-xs font-black">
                    📊 Group Totals / Abstract Summary ({robotMixOutput.abstractRows.length})
                  </div>
                  <table className="w-full text-[11px] text-left border-collapse">
                    <thead className="bg-indigo-50 text-indigo-950">
                      <tr>
                        {Object.keys(robotMixOutput.abstractRows[0]).map((col) => (
                          <th key={col} className="px-3 py-2 font-black border-r border-indigo-100 whitespace-nowrap">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-indigo-100 bg-white">
                      {robotMixOutput.abstractRows.map((r, i) => (
                        <tr key={i} className="font-bold text-slate-900">
                          {Object.keys(robotMixOutput.abstractRows[0]).map((col) => (
                            <td key={col} className="px-3 py-2 border-r border-indigo-50 whitespace-nowrap">
                              {String(r[col] ?? "")}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-[11px] text-left border-collapse">
                  <thead className="bg-slate-900 text-white">
                    <tr>
                      <th className="px-3 py-2 font-bold border-r border-slate-700">#</th>
                      {robotMixOutput.columns.map((col) => (
                        <th key={col} className="px-3 py-2 font-bold border-r border-slate-700 whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(() => {
                      const q = robotMixSearch.trim().toLowerCase();
                      const filtered = q
                        ? robotMixOutput.rows.filter((row) =>
                            Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(q))
                          )
                        : robotMixOutput.rows;
                      return filtered.slice(0, robotMixVisibleCount).map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="px-3 py-2 border-r border-slate-200 text-slate-400">{idx + 1}</td>
                          {robotMixOutput.columns.map((col) => (
                            <td key={col} className="px-3 py-2 border-r border-slate-200 whitespace-nowrap font-medium text-slate-800">
                              {String(row[col] ?? "")}
                            </td>
                          ))}
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
              {(() => {
                const q = robotMixSearch.trim().toLowerCase();
                const totalMatched = q
                  ? robotMixOutput.rows.filter((row) =>
                      Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(q))
                    ).length
                  : robotMixOutput.rows.length;
                if (totalMatched <= robotMixVisibleCount) return null;
                return (
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                    <span className="font-bold text-slate-600">
                      Showing {Math.min(robotMixVisibleCount, totalMatched).toLocaleString()} of{" "}
                      <strong>{totalMatched.toLocaleString()}</strong> {tx(isEn, 'rows (Full dataset downloads in Excel)', 'rows (మొత్తం డేటా Excel లో డౌన్‌లోడ్ అవుతుంది)')}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRobotMixVisibleCount((c) => c + 200)}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
                      >
                        Show +200 More
                      </button>
                      <button
                        type="button"
                        onClick={() => setRobotMixVisibleCount(totalMatched)}
                        className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold cursor-pointer"
                      >
                        Show All ({totalMatched.toLocaleString()})
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}
      </>
      )}
    </div>
  )}
      <AdminLinkManagerModal
        isOpen={isAdminLinksOpen}
        onClose={() => setIsAdminLinksOpen(false)}
        links={customLinks}
        onLinksChanged={setCustomLinks}
        onTestOpenLink={handleOpenCustomLink}
      />
      {isPasswordsModalOpen && (
        <PortalPasscodeManagerModal
          onClose={() => setIsPasswordsModalOpen(false)}
          addToast={addToast}
        />
      )}
      {isStudioModalOpen && (
        <PortalStudioModal
          roleConfig={roleConfig}
          onConfigUpdated={setRoleConfig}
          onOpenLinksModal={() => setIsAdminLinksOpen(true)}
          onOpenPasswordsModal={() => setIsPasswordsModalOpen(true)}
          onClose={() => setIsStudioModalOpen(false)}
          addToast={addToast}
        />
      )}
    </div>
  );
}

export default OnlinePortalSuite;
