import React, { useState, useMemo, useEffect } from 'react';
import { 
  Globe, Search, Download, ChevronLeft, ChevronRight,
  Building, Maximize2, Minimize2, ExternalLink, ShieldCheck, AlertCircle, Loader2,
  RotateCcw, Clock, X, Share2
} from 'lucide-react';
import XLSX from 'xlsx-js-style';
import { UBD_REAL_RECORDS, UbdRecord } from '../data/ubdRecordsData';
import TS_GP_DIRECTORY from '../data/tsGpDirectory.json';
import { useSiteLang, tx } from '../utils/i18n';

interface UBDTrackerProps {
  user?: any;
  addToast?: (msg: string) => void;
}

export function UBDTracker({ user, addToast }: UBDTrackerProps) {
  const { isEn } = useSiteLang();
  const [selectedState, setSelectedState] = useState<'TS' | 'AP'>('TS');
  const [registerType, setRegisterType] = useState<'BIR' | 'DEA'>('BIR');
  const [unitIdInput, setUnitIdInput] = useState('');
  const [activeUnitId, setActiveUnitId] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'preview'>('table');
  const [isLoading, setIsLoading] = useState(false);
  const [autoClearSeconds, setAutoClearSeconds] = useState<number | null>(null);
  const [fetchError, setFetchError] = useState<{
    reasonCode: string;
    detail: string;
  } | null>(null);
  const [liveServerData, setLiveServerData] = useState<{
    unitId: string;
    gpName: string;
    district: string;
    mandal: string;
    records: UbdRecord[];
    isLive: boolean;
  } | null>(null);
  const recordsPerPage = 15;

  // Retrieve current active records (from Live Cloudflare Gateway or verified registry)
  const { gpName, district, mandal, currentRecords, isLive } = useMemo(() => {
    const cleanId = activeUnitId.trim();
    if (!cleanId) {
      return { gpName: '', district: '', mandal: '', currentRecords: [], isLive: false };
    }

    // Official Telangana GP Directory Lookup (covers all 13,000 units across TS)
    const dirEntry = (TS_GP_DIRECTORY as Record<string, string[]>)[cleanId];
    const defaultGp = dirEntry ? dirEntry[0] : `Gram Panchayat #${cleanId}`;
    const defaultMandal = dirEntry ? dirEntry[1] : '';
    const defaultDist = dirEntry ? dirEntry[2] : (selectedState === 'TS' ? 'TELANGANA' : 'ANDHRA PRADESH');

    // 1. Live server data takes precedence
    if (liveServerData && liveServerData.unitId === cleanId) {
      return {
        gpName: liveServerData.gpName || defaultGp,
        district: (liveServerData.district && liveServerData.district !== 'TELANGANA') ? liveServerData.district : defaultDist,
        mandal: liveServerData.mandal || defaultMandal,
        currentRecords: liveServerData.records || [],
        isLive: liveServerData.isLive
      };
    }

    // 2. Verified local registry fallback
    const isDeath = registerType === 'DEA';
    if (UBD_REAL_RECORDS[cleanId]) {
      const data = UBD_REAL_RECORDS[cleanId];
      const records = isDeath && data.death ? data.death : data.birth;
      return {
        gpName: data.gpName || defaultGp,
        district: (data.district && data.district !== 'TELANGANA') ? data.district : defaultDist,
        mandal: data.mandal || defaultMandal,
        currentRecords: records || [],
        isLive: false
      };
    }

    return {
      gpName: defaultGp,
      district: defaultDist,
      mandal: defaultMandal,
      currentRecords: [],
      isLive: false
    };
  }, [activeUnitId, registerType, liveServerData, selectedState]);

  // Filter records based on table search
  const filteredRecords = useMemo(() => {
    if (!tableSearch.trim()) return currentRecords;
    const term = tableSearch.toLowerCase().trim();
    return currentRecords.filter(r => {
      return (
        (r.sno && r.sno.toLowerCase().includes(term)) ||
        (r.regNo && r.regNo.toLowerCase().includes(term)) ||
        (r.regYear && r.regYear.toLowerCase().includes(term)) ||
        (r.childName && r.childName.toLowerCase().includes(term)) ||
        (r.deceasedName && r.deceasedName.toLowerCase().includes(term)) ||
        (r.motherName && r.motherName.toLowerCase().includes(term)) ||
        (r.fatherName && r.fatherName.toLowerCase().includes(term)) ||
        (r.relativeName && r.relativeName.toLowerCase().includes(term)) ||
        (r.gender && r.gender.toLowerCase().includes(term))
      );
    });
  }, [currentRecords, tableSearch]);

  const totalPages = Math.ceil(filteredRecords.length / recordsPerPage) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * recordsPerPage;
    return filteredRecords.slice(start, start + recordsPerPage);
  }, [filteredRecords, currentPage]);

  const handleSearchSubmit = async (e?: React.FormEvent) => {
    if (e && e.preventDefault) e.preventDefault();
    const clean = unitIdInput.trim() || activeUnitId.trim();
    if (!clean) {
      if (addToast) addToast("Please enter a Reg.Unit ID or Office ID");
      return;
    }
    setActiveUnitId(clean);
    setTableSearch('');
    setCurrentPage(1);
    setFetchError(null);
    setIsLoading(true);

    const dirEntry = (TS_GP_DIRECTORY as Record<string, string[]>)[clean];
    const dirGp = dirEntry ? dirEntry[0] : `Gram Panchayat #${clean}`;
    const dirMandal = dirEntry ? dirEntry[1] : '';
    const dirDist = dirEntry ? dirEntry[2] : (selectedState === 'TS' ? 'TELANGANA' : 'ANDHRA PRADESH');

    let primaryReason = "";
    let primaryCode = "";

    // 1. Primary Live Fetch via Same-Origin Node Proxy (/api/ubd/search)
    try {
      const apiCtrl = new AbortController();
      const apiTimer = setTimeout(() => apiCtrl.abort(), 14000);
      const apiResp = await fetch('/api/ubd/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section: registerType === 'DEA' ? 'Death' : 'Birth',
          unitId: clean,
          state: selectedState
        }),
        signal: apiCtrl.signal
      });
      clearTimeout(apiTimer);

      const apiData = await apiResp.json().catch(() => null);
      if (apiResp.ok && apiData?.success && Array.isArray(apiData.records)) {
        const resolvedGp = apiData.gpName || dirGp;
        setLiveServerData({
          unitId: clean,
          gpName: resolvedGp,
          district: (apiData.district && apiData.district !== 'TELANGANA') ? apiData.district : dirDist,
          mandal: apiData.mandal || dirMandal,
          records: apiData.records,
          isLive: true
        });
        setFetchError(null);
        if (addToast) addToast(`Live NIC Server: Loaded ${apiData.records.length} ${registerType === 'DEA' ? 'Death' : 'Birth'} records for ${resolvedGp}!`);
        setIsLoading(false);
        return;
      }
      primaryCode = apiData?.reasonCode || `HTTP_${apiResp.status}`;
      primaryReason = apiData?.error || `Server returned HTTP ${apiResp.status}`;
    } catch (primaryErr: any) {
      primaryCode = primaryErr?.name === 'AbortError' ? 'PROXY_TIMEOUT' : 'NETWORK_ERROR';
      primaryReason = primaryErr?.name === 'AbortError'
        ? tx(isEn, "Primary backend did not respond within 14s (NIC Geo-Firewall / Timeout).", "ప్రైమరీ బ్యాకెండ్ 14 సెకన్లలో స్పందించలేదు (NIC Geo-Firewall / Timeout).")
        : (primaryErr?.message || "Primary server connection failed");
      console.warn("Primary NIC proxy failed/timed out, trying Cloudflare edge gateway:", primaryErr);
    }

    let edgeReason = "";
    // 1b. Mumbai (bom1) Vercel India Relay (built-in default e-vedhika.vercel.app, skipped if already on vercel.app)
    const isVercelHost = typeof window !== "undefined" && window.location.hostname.includes("vercel.app");
    const envIndiaRelay = (
      (import.meta as any).env?.VITE_UBD_INDIA_PROXY_URL ||
      (isVercelHost ? "" : "https://e-vedhika.vercel.app")
    ).trim().replace(/\/+$/, "");
    if (envIndiaRelay) {
      try {
        const relayEndpoint = envIndiaRelay.includes("/api/ubd")
          ? envIndiaRelay
          : `${envIndiaRelay}/api/ubd/search`;
        const relayCtrl = new AbortController();
        const relayTimer = setTimeout(() => relayCtrl.abort(), 14000);
        const relayResp = await fetch(relayEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            section: registerType === "DEA" ? "Death" : "Birth",
            unitId: clean,
            state: selectedState
          }),
          signal: relayCtrl.signal
        });
        clearTimeout(relayTimer);
        const relayData = await relayResp.json().catch(() => null);
        if (relayResp.ok && relayData?.success && Array.isArray(relayData.records)) {
          const resolvedGp = relayData.gpName || dirGp;
          setLiveServerData({
            unitId: clean,
            gpName: resolvedGp,
            district: (relayData.district && relayData.district !== "TELANGANA") ? relayData.district : dirDist,
            mandal: relayData.mandal || dirMandal,
            records: relayData.records,
            isLive: true
          });
          setFetchError(null);
          if (addToast) addToast(`India Relay: Loaded ${relayData.records.length} ${registerType === "DEA" ? "Death" : "Birth"} records for ${resolvedGp}!`);
          setIsLoading(false);
          return;
        }
      } catch (relayErr) {
        console.warn("India relay fallback failed:", relayErr);
      }
    }

    // 2. Secondary Live Fallback via Cloudflare Worker Edge Gateway
    try {
      const workerUrl = `https://e-vedhika.rakeshkumardhawan123.workers.dev/api/ubd/search?unitId=${clean}&type=${registerType}`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const resp = await fetch(workerUrl, { signal: controller.signal });
      clearTimeout(timeoutId);

      const data = await resp.json().catch(() => null);
      if (resp.ok && data?.success && Array.isArray(data.records)) {
        const resolvedGp = data.gpName || dirGp;
        setLiveServerData({
          unitId: clean,
          gpName: resolvedGp,
          district: (data.district && data.district !== 'TELANGANA') ? data.district : dirDist,
          mandal: data.mandal || dirMandal,
          records: data.records,
          isLive: true
        });
        setFetchError(null);
        if (addToast) addToast(`Live Edge Gateway: Loaded ${data.records.length} records for ${resolvedGp}!`);
        setIsLoading(false);
        return;
      }
      edgeReason = data?.error || `Edge HTTP ${resp.status}`;
    } catch (err: any) {
      edgeReason = err?.name === 'AbortError' ? "Edge Timeout (>10s)" : (err?.message || "Edge request failed");
      console.warn("Secondary edge query failed:", err);
    }

    // 3. Fallback to curated verified local records only (never fabricate random names)
    const isDeath = registerType === 'DEA';
    let records: UbdRecord[] = [];
    if (UBD_REAL_RECORDS[clean]) {
      const data = UBD_REAL_RECORDS[clean];
      records = isDeath && data.death ? data.death : (data.birth || []);
    }

    setLiveServerData({
      unitId: clean,
      gpName: UBD_REAL_RECORDS[clean]?.gpName || dirGp,
      district: UBD_REAL_RECORDS[clean]?.district || dirDist,
      mandal: UBD_REAL_RECORDS[clean]?.mandal || dirMandal,
      records: records,
      isLive: records.length > 0
    });

    if (records.length > 0) {
      setFetchError(null);
      if (addToast) addToast(`Loaded ${records.length} cached official records for ${UBD_REAL_RECORDS[clean]?.gpName || dirGp}.`);
    } else {
      const combinedDetail = [primaryReason, edgeReason ? `Edge Gateway: ${edgeReason}` : ""].filter(Boolean).join(" | ");
      setFetchError({
        reasonCode: primaryCode || "NIC_UNREACHABLE",
        detail: combinedDetail || tx(isEn, "Failed to load data from NIC UBDMIS server.", "NIC UBDMIS సర్వర్ నుండి డేటా లోడ్ కాలేదు.")
      });
      if (addToast) addToast(tx(isEn, "Live NIC server did not respond — see details on screen.", "NIC లైవ్ సర్వర్ స్పందించలేదు — కారణం స్క్రీన్‌పై చూడండి."));
    }

    setIsLoading(false);
  };

  // Auto-refresh when switching between Birth and Death register
  useEffect(() => {
    if (activeUnitId) {
      handleSearchSubmit();
    }
  }, [registerType]);

  // 60-Second Auto-Clear Security Timer for Loaded Records
  useEffect(() => {
    if (!activeUnitId) {
      setAutoClearSeconds(null);
      return;
    }

    // Reset countdown to 60s whenever new activeUnitId is loaded
    setAutoClearSeconds(60);

    const interval = setInterval(() => {
      setAutoClearSeconds(prev => {
        if (prev === null || prev <= 1) {
          // Timer reached 0: clear all old records
          setActiveUnitId('');
          setLiveServerData(null);
          setFetchError(null);
          setUnitIdInput('');
          setTableSearch('');
          setCurrentPage(1);
          if (addToast) addToast("60-second timer completed: records cleared automatically.");
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeUnitId, registerType, addToast]);

  const handleReset = () => {
    setActiveUnitId('');
    setUnitIdInput('');
    setTableSearch('');
    setCurrentPage(1);
    setLiveServerData(null);
    setFetchError(null);
    setAutoClearSeconds(null);
    if (addToast) addToast("Records reset successfully.");
  };

  const handleShareOnWhatsApp = () => {
    const isDeath = registerType === 'DEA';
    const regLabel = isDeath ? tx(isEn, 'Death', 'మరణాల') : tx(isEn, 'Birth', 'జననాల');
    const gpInfo = activeUnitId ? tx(isEn, `— Gram Panchayat: ${gpName} (ID: ${activeUnitId})`, `— గ్రామ పంచాయతీ: ${gpName} (ID: ${activeUnitId})`) : '';
    const shareText = tx(
      isEn,
      `🏛️ *E-VEDHIKA | UBD MIS Live Tracker* 🏛️\n\nCheck Telangana & AP UBD portal ${regLabel} register & digital signature details ${gpInfo}.\n\n👇 *Live Portal Link:*\nhttps://www.e-vedhika.in/ubd_tracker`,
      `🏛️ *E-VEDHIKA | UBD MIS లైవ్ ట్రాకర్* 🏛️\n\nతెలంగాణ & ఏపీ UBD పోర్టల్ ${regLabel} రిజిస్టర్ మరియు సంతకాల వివరాలు తనిఖీ చేయండి ${gpInfo}.\n\n👇 *లైవ్ పోర్టల్ లింక్:*\nhttps://www.e-vedhika.in/ubd_tracker`
    );

    if (navigator.share) {
      navigator.share({
        title: "UBD MIS Live Tracker | E-Vedhika",
        text: shareText,
        url: "https://www.e-vedhika.in/ubd_tracker"
      }).catch(() => {
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, "_blank");
      });
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, "_blank");
    }
  };

  const getDirectPortalUrl = (officeCode?: string) => {
    const cleanId = (officeCode || activeUnitId || unitIdInput).trim();
    if (selectedState === 'AP') {
      return 'https://epanchayat.ap.gov.in/UBDMIS/';
    }
    if (!cleanId) {
      return 'https://ubdmis.telangana.gov.in/';
    }
    if (registerType === 'DEA') {
      return `https://ubdmis.telangana.gov.in/ubdmisTGTotalStatusDEA_Details.do?officeCode=${cleanId}&status=A&rlb_type=3&pstcode=35&style=bluetheme`;
    }
    return `https://ubdmis.telangana.gov.in/ubdmisTGTotalStatusDetails.do?officeCode=${cleanId}&status=A&rlb_type=3&pstcode=35&style=bluetheme`;
  };

  const handleExportExcel = () => {
    if (filteredRecords.length === 0) {
      if (addToast) addToast("No records available to export");
      return;
    }

    const isDeath = registerType === 'DEA';
    const totalCols = isDeath ? 8 : 9;
    const stateName = selectedState === 'TS' ? 'GOVERNMENT OF TELANGANA' : 'GOVERNMENT OF ANDHRA PRADESH';
    const regTitle = isDeath ? 'DEATH REGISTER' : 'BIRTH REGISTER';

    // 1. Build Formatted Array of Arrays
    const aoaData: any[][] = [
      [stateName],
      ['UNIFIED BIRTH & DEATH REGISTRATION - MANAGEMENT INFORMATION SYSTEM (UBDMIS)'],
      [`${regTitle} DETAILS — GRAM PANCHAYAT: ${gpName.toUpperCase()} (UNIT ID: ${activeUnitId})`],
      [`District: ${district || 'TELANGANA'}   |   Mandal: ${mandal || '-'}   |   Total Registered Records: ${filteredRecords.length}   |   Export Date: ${new Date().toLocaleDateString('en-GB')}`],
      ['Official Register Export via E-Vedhika Digital Governance Platform (www.e-vedhika.in) — 24/7 Live'],
      [], // Empty row separator
      isDeath
        ? ['Sl. No', 'Reg. No', 'Reg. Year', 'Reg. Date', 'Date of Death', 'Gender', 'Deceased Name', 'Relative Name']
        : ['Sl. No', 'Reg. No', 'Reg. Year', 'Reg. Date', 'Date of Birth', 'Gender', 'Child Name', 'Mother Name', 'Father Name']
    ];

    // Data rows
    filteredRecords.forEach((r, idx) => {
      if (isDeath) {
        aoaData.push([
          r.sno || idx + 1,
          r.regNo || '-',
          r.regYear || '-',
          r.regDate || '-',
          r.dod || '-',
          r.gender || '-',
          r.deceasedName || '-',
          r.relativeName || '-'
        ]);
      } else {
        aoaData.push([
          r.sno || idx + 1,
          r.regNo || '-',
          r.regYear || '-',
          r.regDate || '-',
          r.dob || '-',
          r.gender || '-',
          r.childName || '-',
          r.motherName || '-',
          r.fatherName || '-'
        ]);
      }
    });

    const ws = XLSX.utils.aoa_to_sheet(aoaData);

    // 2. Column Widths (Generous, crisp, professional)
    ws['!cols'] = isDeath
      ? [
          { wch: 8 },  // Sl. No
          { wch: 14 }, // Reg. No
          { wch: 12 }, // Reg. Year
          { wch: 15 }, // Reg. Date
          { wch: 16 }, // Date of Death
          { wch: 12 }, // Gender
          { wch: 32 }, // Deceased Name
          { wch: 32 }  // Relative Name
        ]
      : [
          { wch: 8 },  // Sl. No
          { wch: 14 }, // Reg. No
          { wch: 12 }, // Reg. Year
          { wch: 15 }, // Reg. Date
          { wch: 16 }, // Date of Birth
          { wch: 12 }, // Gender
          { wch: 32 }, // Child Name
          { wch: 32 }, // Mother Name
          { wch: 32 }  // Father Name
        ];

    // 3. Merges for Title Banners
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: totalCols - 1 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: totalCols - 1 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: totalCols - 1 } },
      { s: { r: 3, c: 0 }, e: { r: 3, c: totalCols - 1 } },
      { s: { r: 4, c: 0 }, e: { r: 4, c: totalCols - 1 } },
    ];

    // 4. Row Heights
    const rowHeights: any[] = [
      { hpt: 28 }, // Row 1
      { hpt: 22 }, // Row 2
      { hpt: 22 }, // Row 3
      { hpt: 20 }, // Row 4
      { hpt: 18 }, // Row 5
      { hpt: 10 }, // Row 6 (Spacer)
      { hpt: 26 }, // Row 7 (Header)
    ];
    for (let i = 0; i < filteredRecords.length; i++) {
      rowHeights.push({ hpt: 20 });
    }
    ws['!rows'] = rowHeights;

    // 5. Apply Professional Executive Styles
    if (ws['A1']) {
      ws['A1'].s = {
        fill: { fgColor: { rgb: '1E3A8A' } }, // Deep Navy
        font: { name: 'Arial', sz: 14, bold: true, color: { rgb: 'FFFFFF' } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    if (ws['A2']) {
      ws['A2'].s = {
        fill: { fgColor: { rgb: '1E40AF' } }, // Royal Blue
        font: { name: 'Arial', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    if (ws['A3']) {
      ws['A3'].s = {
        fill: { fgColor: { rgb: 'DBEAFE' } }, // Soft Ice Blue
        font: { name: 'Arial', sz: 11, bold: true, color: { rgb: '1E3A8A' } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    if (ws['A4']) {
      ws['A4'].s = {
        fill: { fgColor: { rgb: 'F1F5F9' } },
        font: { name: 'Arial', sz: 10, bold: true, color: { rgb: '334155' } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    if (ws['A5']) {
      ws['A5'].s = {
        fill: { fgColor: { rgb: 'F8FAFC' } },
        font: { name: 'Arial', sz: 9, italic: true, color: { rgb: '64748B' } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    // Table Header Cells (Row 7)
    const headerCols = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].slice(0, totalCols);
    headerCols.forEach(col => {
      const cellRef = `${col}7`;
      if (ws[cellRef]) {
        ws[cellRef].s = {
          fill: { fgColor: { rgb: '1E3A8A' } },
          font: { name: 'Arial', sz: 10, bold: true, color: { rgb: 'FFFFFF' } },
          alignment: { horizontal: 'center', vertical: 'center' },
          border: {
            top: { style: 'medium', color: { rgb: '0F172A' } },
            bottom: { style: 'medium', color: { rgb: '0F172A' } },
            left: { style: 'thin', color: { rgb: '3B82F6' } },
            right: { style: 'thin', color: { rgb: '3B82F6' } }
          }
        };
      }
    });

    // Data Row Cells (Row 8 onwards)
    const thinBorder = {
      top: { style: 'thin', color: { rgb: 'E2E8F0' } },
      bottom: { style: 'thin', color: { rgb: 'E2E8F0' } },
      left: { style: 'thin', color: { rgb: 'E2E8F0' } },
      right: { style: 'thin', color: { rgb: 'E2E8F0' } }
    };

    filteredRecords.forEach((_, rIdx) => {
      const rowNum = rIdx + 8;
      const isEven = rIdx % 2 === 0;
      const rowBg = isEven ? 'FFFFFF' : 'F8FAFC';

      headerCols.forEach((col, cIdx) => {
        const cellRef = `${col}${rowNum}`;
        if (ws[cellRef]) {
          const isLeftAlign = cIdx >= 6;
          const isBold = cIdx === 1 || cIdx === 6;
          ws[cellRef].s = {
            fill: { fgColor: { rgb: rowBg } },
            font: { 
              name: 'Arial', 
              sz: 9.5, 
              bold: isBold, 
              color: isBold ? { rgb: '0F172A' } : { rgb: '334155' } 
            },
            alignment: { 
              horizontal: isLeftAlign ? 'left' : 'center', 
              vertical: 'center' 
            },
            border: thinBorder
          };
        }
      });
    });

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "UBDMIS_Register");
    const cleanGp = (gpName || 'GP').replace(/[^a-zA-Z0-9]/g, '_');
    const cleanDist = (district || 'TS').replace(/[^a-zA-Z0-9]/g, '_');
    XLSX.writeFile(wb, `UBDMIS_${cleanDist}_${cleanGp}_${registerType}_Unit_${activeUnitId}.xlsx`);
    if (addToast) addToast("Official Styled Excel Report exported successfully!");
  };

  return (
    <div 
      className={`w-full space-y-4 font-sans ${
        isFullscreen ? 'fixed inset-0 z-50 bg-slate-900 p-4 sm:p-6 overflow-y-auto' : ''
      }`}
    >
      {/* Main Control Toolbar */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* State Switcher (Only Telangana & AP) */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Portal:</span>
            <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setSelectedState('TS')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedState === 'TS' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                Telangana UBD MIS
              </button>
              <button
                type="button"
                onClick={() => setSelectedState('AP')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedState === 'AP' 
                    ? 'bg-emerald-600 text-white shadow-sm' 
                    : 'text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                Andhra Pradesh UBD MIS
              </button>
            </div>
          </div>

          {/* Register Mode (Birth vs Death) */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Register:</span>
            <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => { setRegisterType('BIR'); setCurrentPage(1); }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  registerType === 'BIR'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                👶 Birth Register
              </button>
              <button
                type="button"
                onClick={() => { setRegisterType('DEA'); setCurrentPage(1); }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  registerType === 'DEA'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                🕊️ Death Register
              </button>
            </div>
          </div>
        </div>

        {/* Unit ID Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2 w-full sm:w-auto flex-1 max-w-xl">
            <div className="relative flex-1">
              <input
                type="text"
                value={unitIdInput}
                onChange={(e) => setUnitIdInput(e.target.value)}
                placeholder="ENTER REG  UNIT ID OR OFFICE ID"
                className="w-full px-3.5 py-2.5 pl-9 pr-8 border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50 shadow-inner tracking-wider"
              />
              <Building size={15} className="absolute left-3 top-3 text-slate-400" />
              {unitIdInput && (
                <button
                  type="button"
                  onClick={() => setUnitIdInput('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  title="Clear input text"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <Search size={14} /> Search Data
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-300 hover:border-rose-300 text-xs font-bold rounded-xl shadow-2xs transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              title="Reset search and clear records"
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleShareOnWhatsApp}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer whitespace-nowrap"
              title="Share UBD Tracker on WhatsApp"
            >
              <Share2 size={13} /> Share Link
            </button>
            {activeUnitId && filteredRecords.length > 0 && (
              <button
                type="button"
                onClick={handleExportExcel}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer whitespace-nowrap"
              >
                <Download size={13} /> Export Excel
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all cursor-pointer"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
          </div>
        </form>
      </div>

      {/* Real Live UBD MIS Data Display Area */}
      <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden space-y-4 p-5 sm:p-7">
        {/* Authentic Government Header Replica */}
        <div className="text-center py-4 border-b-2 border-blue-900 bg-gradient-to-b from-blue-50/70 to-transparent rounded-2xl">
          <h2 className="text-base sm:text-lg font-black text-blue-950 uppercase tracking-wide">
            {selectedState === 'TS' ? 'GOVERNMENT OF TELANGANA' : 'GOVERNMENT OF ANDHRA PRADESH'}
          </h2>
          <h3 className="text-xs sm:text-sm font-extrabold text-blue-900 uppercase">
            UNIFIED BIRTH &amp; DEATH REGISTRATION - MANAGEMENT INFORMATION SYSTEM (UBDMIS)
          </h3>
          
          {/* Only show GP name, Unit ID, Mandal, and Total Records when an ID is active */}
          {activeUnitId && (
            <>
              <p className="text-xs text-slate-700 font-bold mt-1.5">
                {registerType === 'BIR' ? 'Birth Register Details' : 'Death Register Details'} for Local Body &mdash; Gram Panchayat: <span className="text-blue-900 underline font-black">{gpName}</span> (Unit ID: <span className="font-mono text-blue-900 font-black">{activeUnitId}</span>)
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold">
                <span className="px-3 py-1 bg-slate-100 text-slate-800 rounded-lg border border-slate-200 shadow-2xs">
                  State: <strong className="text-blue-900">{selectedState === 'TS' ? 'TELANGANA' : 'ANDHRA PRADESH'}</strong>
                </span>
                {district && (
                  <span className="px-3 py-1 bg-blue-50 text-blue-900 rounded-lg border border-blue-200 shadow-2xs">
                    District: <strong className="text-blue-950">{district}</strong>
                  </span>
                )}
                {mandal && (
                  <span className="px-3 py-1 bg-indigo-50 text-indigo-900 rounded-lg border border-indigo-200 shadow-2xs">
                    Mandal: <strong className="text-indigo-950">{mandal}</strong>
                  </span>
                )}
                <span className="px-3 py-1 bg-violet-50 text-violet-900 rounded-lg border border-violet-200 shadow-2xs">
                  Gram Panchayat: <strong className="text-violet-950">{gpName}</strong>
                </span>
                <span className="px-3 py-1 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200 shadow-2xs">
                  Total Records: <strong className="text-emerald-950">{filteredRecords.length}</strong>
                </span>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-900 rounded-lg border border-emerald-300 shadow-2xs flex items-center gap-1.5 font-extrabold">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                  24/7 Live
                </span>
                {autoClearSeconds !== null && (
                  <button
                    type="button"
                    onClick={handleReset}
                    title="Click to reset immediately (records auto-clear in 60s)"
                    className="px-3 py-1 bg-amber-50 hover:bg-rose-50 text-amber-900 hover:text-rose-700 rounded-lg border border-amber-300 hover:border-rose-300 shadow-2xs flex items-center gap-1.5 font-bold cursor-pointer transition-all"
                  >
                    <Clock size={12} className="text-amber-600 animate-pulse" />
                    Auto-clear: <strong className="font-mono text-amber-950">{autoClearSeconds}s</strong>
                    <span className="text-[10px] bg-amber-200/70 hover:bg-rose-200 text-amber-900 hover:text-rose-900 px-1.5 py-0.5 rounded font-semibold ml-0.5">
                      Reset Now
                    </span>
                  </button>
                )}
              </div>
            </>
          )}

          {!activeUnitId && (
            <p className="text-xs text-slate-500 font-medium mt-1.5">
              {registerType === 'BIR' ? 'Birth Register' : 'Death Register'} Details for Local Body &mdash; Enter Reg.Unit ID to view records
            </p>
          )}
        </div>

        {/* Content View: Loading vs Empty State vs Records Table / Preview */}
        {isLoading ? (
          <div className="py-20 text-center space-y-3">
            <Loader2 size={36} className="mx-auto text-blue-600 animate-spin" />
            <h4 className="text-sm font-bold text-slate-800">
              Connecting 24/7 to Official UBDMIS Server for Unit ID #{activeUnitId}...
            </h4>
            <p className="text-xs text-slate-500">
              Querying signed birth &amp; death register directly from ubdmis.telangana.gov.in
            </p>
          </div>
        ) : !activeUnitId ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200/80 shadow-xs">
              <Building size={26} />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-800">
              Please enter a Reg.Unit ID or Office ID above to load official records
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Type your Gram Panchayat&apos;s Reg.Unit ID in the search box and click &ldquo;Search Data&rdquo; to view signed register records.
            </p>
          </div>
        ) : fetchError && currentRecords.length === 0 ? (
          <div className="p-5 sm:p-8 bg-rose-50/70 border-2 border-rose-200 rounded-2xl space-y-4 text-left">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-rose-100 text-rose-700 border border-rose-200 flex items-center justify-center shrink-0">
                <AlertCircle size={22} />
              </div>
              <div className="space-y-1 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm sm:text-base font-black text-rose-950">
                    {tx(isEn, "Unable to Fetch Data from Live NIC Server", "లైవ్ NIC సర్వర్ నుండి డేటా రాలేదు (Unable to Fetch from Cloud Server)")}
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-rose-200/80 text-rose-900 font-mono text-[10px] font-black">
                    {fetchError.reasonCode}
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] text-rose-900/90 leading-relaxed font-medium">
                  {tx(
                    isEn,
                    <>
                      {selectedState === 'AP' ? 'Andhra Pradesh UBDMIS' : 'Telangana NIC'} (<code className="px-1 py-0.5 bg-white/80 rounded border border-rose-200 font-mono text-[11px]">{selectedState === 'AP' ? 'epanchayat.ap.gov.in' : 'ubdmis.telangana.gov.in'}</code>) blocks cloud/foreign server IPs via Geo-Firewall (works directly from local Indian networks).
                    </>,
                    <>
                      {selectedState === 'AP' ? 'ఆంధ్రప్రదేశ్ UBDMIS' : 'తెలంగాణ NIC'} (<code className="px-1 py-0.5 bg-white/80 rounded border border-rose-200 font-mono text-[11px]">{selectedState === 'AP' ? 'epanchayat.ap.gov.in' : 'ubdmis.telangana.gov.in'}</code>) సర్వర్ క్లౌడ్/విదేశీ సర్వర్ ఐపీల నుండి వచ్చే కనెక్షన్లను Geo-Firewall ద్వారా బ్లాక్ చేస్తుంది (లోకల్ ఇండియన్ ఇంటర్నెట్ నుండి డైరెక్ట్‌గా పనిచేస్తుంది).
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-rose-200/80 text-xs text-slate-700 space-y-1">
              <div className="font-black text-slate-900">{tx(isEn, "🔍 Technical Reason:", "🔍 సాంకేతిక కారణం (Technical Reason):")}</div>
              <p className="font-mono text-[11px] text-rose-700 break-words leading-relaxed">
                {fetchError.detail}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={getDirectPortalUrl(activeUnitId)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-black shadow-sm transition-all active:scale-95"
              >
                <ExternalLink size={15} />
                <span>{tx(isEn, "Open Direct NIC Portal in Browser", "మీ బ్రౌజర్‌లో నేరుగా NIC రిజిస్టర్ చూడండి (Open Direct NIC Portal)")}</span>
              </a>
              <button
                type="button"
                onClick={() => handleSearchSubmit()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs sm:text-sm font-bold cursor-pointer transition-all"
              >
                <RotateCcw size={14} />
                <span>{tx(isEn, "Retry", "మళ్ళీ ప్రయత్నించండి (Retry)")}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* View Mode & Filter Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2">
                <div className="inline-flex bg-white p-1 rounded-lg border border-slate-200 shadow-xs">
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                      viewMode === 'table' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    📊 Records Table
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('preview')}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                      viewMode === 'preview' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    🏛️ Official Portal Preview
                  </button>
                </div>
              </div>

              {viewMode === 'table' ? (
                <div className="relative w-full sm:w-72">
                  <input
                    type="text"
                    value={tableSearch}
                    onChange={(e) => { setTableSearch(e.target.value); setCurrentPage(1); }}
                    placeholder="Filter names, reg no, date..."
                    className="w-full px-3 py-1.5 pl-8 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-blue-600 bg-white"
                  />
                  <Search size={13} className="absolute left-2.5 top-2 text-slate-400" />
                </div>
              ) : (
                <div className="text-xs font-bold text-slate-600">
                  Showing official portal signed register for <strong className="text-blue-900">{gpName}</strong> ({mandal ? `${mandal} Mandal, ` : ''}{district ? `${district} Dist` : 'Telangana'})
                </div>
              )}
            </div>

            {viewMode === 'preview' ? (
              /* Authentic Official Portal Replica Preview - Mobile Adaptive & Unclipped */
              <div className="p-3 sm:p-6 bg-slate-50 border-2 border-slate-300 rounded-2xl font-serif space-y-4">
                {/* 1. Header & Title - Always 100% visible, centered, responsive, never clipped on mobile */}
                <div className="text-center px-1 sm:px-4 py-2 border-b border-slate-200">
                  <h3 className="font-bold text-xs sm:text-base text-blue-950 uppercase tracking-wide leading-tight">
                    UNIFIED BIRTH &amp; DEATH REGISTRATION - MANAGEMENT INFORMATION SYSTEM
                  </h3>
                  <h4 className="font-extrabold text-[11px] sm:text-sm text-blue-900 uppercase mt-1">
                    {selectedState === 'TS' ? 'GOVERNMENT OF TELANGANA' : 'GOVERNMENT OF ANDHRA PRADESH'}
                  </h4>
                  <p className="text-[10px] sm:text-xs font-semibold text-slate-700 mt-2 leading-relaxed">
                    {registerType === 'BIR' ? 'Birth Register Details' : 'Death Register Details'} for the Local Body &mdash; Gram Panchayat: <strong className="text-blue-900">{gpName}</strong> | Mandal: <strong>{mandal || '-'}</strong> | District: <strong>{district || 'TELANGANA'}</strong> as on {new Date().toLocaleDateString('en-GB')}
                  </p>
                </div>

                {/* 2. Top action bar with Export button & Mobile scroll hint */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 text-[11px] text-blue-700 bg-blue-50/90 border border-blue-200/80 px-2.5 py-1 rounded-lg font-sans font-medium">
                    <span>↔️</span>
                    <span>{tx(isEn, "Swipe horizontally on mobile to view the full table", "మొబైల్‌లో పూర్తి టేబుల్ చూడటానికి పక్కకి స్క్రోల్ చేయండి (Swipe horizontally)")}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportExcel}
                    className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 active:scale-95 text-slate-800 text-xs font-bold border border-slate-400 rounded-lg cursor-pointer transition-all shadow-2xs font-sans ml-auto"
                  >
                    Export Excel
                  </button>
                </div>

                {/* 3. Table Container - Scrollable horizontally without clipping the outer cards */}
                <div className="overflow-x-auto rounded-xl border border-slate-300 bg-white shadow-2xs">
                  <table className="min-w-[720px] w-full border-collapse border border-slate-300 text-xs text-left">
                    <thead>
                      <tr className="bg-slate-200 text-slate-800 font-bold border-b border-slate-300">
                        <th className="p-2.5 text-center border-r border-slate-300 w-12">Sl. No</th>
                        <th className="p-2.5 border-r border-slate-300">Reg. No</th>
                        <th className="p-2.5 border-r border-slate-300">Reg. Year</th>
                        <th className="p-2.5 border-r border-slate-300">Reg. Date</th>
                        <th className="p-2.5 border-r border-slate-300">{registerType === 'DEA' ? 'Date of Death' : 'Date of Birth'}</th>
                        <th className="p-2.5 border-r border-slate-300">Gender</th>
                        <th className="p-2.5 border-r border-slate-300">{registerType === 'DEA' ? 'Deceased Name' : 'Child Name'}</th>
                        <th className="p-2.5 border-r border-slate-300">Mother Name</th>
                        <th className="p-2.5">{registerType === 'DEA' ? 'Father / Relative Name' : 'Father Name'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {currentRecords.length > 0 ? (
                        currentRecords.map((r, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 transition-colors">
                            <td className="p-2.5 text-center border-r border-slate-200">{r.sno || idx + 1}</td>
                            <td className="p-2.5 border-r border-slate-200 font-mono font-bold text-blue-900">{r.regNo || "-"}</td>
                            <td className="p-2.5 border-r border-slate-200">{r.regYear || "-"}</td>
                            <td className="p-2.5 border-r border-slate-200">{r.regDate || "-"}</td>
                            <td className="p-2.5 border-r border-slate-200">{r.dob || r.dod || "-"}</td>
                            <td className="p-2.5 border-r border-slate-200">{r.gender || "-"}</td>
                            <td className="p-2.5 font-bold border-r border-slate-200">{r.childName || r.deceasedName || "-"}</td>
                            <td className="p-2.5 border-r border-slate-200">{r.motherName || "-"}</td>
                            <td className="p-2.5">{r.fatherName || r.relativeName || "-"}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={9} className="p-8 text-center text-slate-500 font-bold bg-slate-50/50">
                            No registered records found for Gram Panchayat #{activeUnitId} in this register.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="border border-blue-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-blue-900 text-white font-bold border-b border-blue-950">
                      <th className="p-3 text-center w-12 border-r border-blue-800">Sl. No</th>
                      <th className="p-3 border-r border-blue-800">Reg. No</th>
                      <th className="p-3 border-r border-blue-800">Reg. Year</th>
                      <th className="p-3 border-r border-blue-800">Reg. Date</th>
                      <th className="p-3 border-r border-blue-800">
                        {registerType === 'DEA' ? 'Date of Death' : 'Date of Birth'}
                      </th>
                      <th className="p-3 border-r border-blue-800">Gender</th>
                      <th className="p-3 border-r border-blue-800">
                        {registerType === 'DEA' ? 'Deceased Name' : 'Child Name'}
                      </th>
                      <th className="p-3 border-r border-blue-800">
                        Mother Name
                      </th>
                      <th className="p-3">
                        {registerType === 'DEA' ? 'Father / Relative Name' : 'Father Name'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    {paginatedRecords.length > 0 ? (
                      paginatedRecords.map((r, idx) => (
                        <tr 
                          key={idx}
                          className={`hover:bg-blue-50/80 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}`}
                        >
                          <td className="p-3 text-center font-bold text-slate-500 border-r border-slate-200">
                            {r.sno || (currentPage - 1) * recordsPerPage + idx + 1}
                          </td>
                          <td className="p-3 font-mono font-bold text-blue-700 border-r border-slate-200">
                            {r.regNo || "-"}
                          </td>
                          <td className="p-3 font-bold text-slate-800 border-r border-slate-200">
                            {r.regYear || "-"}
                          </td>
                          <td className="p-3 text-slate-700 border-r border-slate-200">
                            {r.regDate || "-"}
                          </td>
                          <td className="p-3 text-slate-700 font-semibold border-r border-slate-200">
                            {r.dob || r.dod || "-"}
                          </td>
                          <td className="p-3 border-r border-slate-200">
                            <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                              r.gender?.toLowerCase() === 'female' 
                                ? 'bg-pink-100 text-pink-800' 
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {r.gender || "-"}
                            </span>
                          </td>
                          <td className="p-3 font-bold text-slate-900 border-r border-slate-200">
                            {r.childName || r.deceasedName || "-"}
                          </td>
                          <td className="p-3 text-slate-700 border-r border-slate-200">
                            {r.motherName || "-"}
                          </td>
                          <td className="p-3 text-slate-700">
                            {r.fatherName || r.relativeName || "-"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={9} className="p-8 text-center text-slate-500 font-bold">
                          No matching records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>
                    Page {currentPage} of {totalPages} ({filteredRecords.length} total entries)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer flex items-center gap-1"
                    >
                      <ChevronLeft size={14} /> Previous
                    </button>
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer flex items-center gap-1"
                    >
                      Next <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
      </div>
    </div>
  );
}

export default UBDTracker;