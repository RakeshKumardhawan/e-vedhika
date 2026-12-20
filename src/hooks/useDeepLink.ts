import { useEffect, useRef } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

export interface ParsedUrlTabData {
  mainTab: string;
  workspaceTool: string | null;
  adminSubTab: string;
  gosSubTab: "Application" | "GO";
  suggestionsSubTab: "problems" | "suggestions";
}

export function parseTabFromUrl(params: URLSearchParams, pathname: string): ParsedUrlTabData {
  let rawParam = params.get("tab") || "";
  let subParam = params.get("sub") || params.get("subtab") || params.get("tool") || "";

  // If query param 'tab' is missing, check pathname (e.g. /workspace/multiday)
  if (!rawParam) {
    const cleanPath = decodeURIComponent(pathname || "").replace(/^\/+|\/+$/g, "");
    if (cleanPath) {
      rawParam = cleanPath;
    }
  }

  let mainTab = rawParam;
  let subToolFromUrl = subParam;

  if (rawParam.includes("/")) {
    const parts = rawParam.split("/");
    mainTab = parts[0];
    if (parts[1]) {
      subToolFromUrl = parts[1];
    }
  }

  if (mainTab === "reports") mainTab = "my_activity";
  if (mainTab === "problems") mainTab = "ubd_tracker";
  if (mainTab === "directlinks") mainTab = "ubd_tracker";

  const normMain = (mainTab || "").toLowerCase().replace(/[-_ ]/g, "");
  if (
    normMain === "evedhika" ||
    normMain === "evdka" ||
    normMain === "adminpanel" ||
    normMain === "sysadmin" ||
    normMain === "admin"
  ) {
    mainTab = "admin";
  } else if (normMain === "farmerregistry" || normMain === "farmer_registry" || normMain === "farmer-registry") {
    mainTab = "farmer_registry";
  } else if (normMain === "excelprint" || normMain === "excel_print") {
    mainTab = "excel_print";
  } else if (normMain === "pdfcompress" || normMain === "pdf_compress") {
    mainTab = "pdf_compress";
  } else if (normMain === "gpdpsetup" || normMain === "gpdp_setup") {
    mainTab = "gpdp_setup";
  } else if (normMain === "ubdtracker" || normMain === "ubd_tracker" || normMain === "ubd") {
    mainTab = "ubd_tracker";
  } else if (normMain === "softwarehub" || normMain === "software_hub" || normMain === "software") {
    mainTab = "software_hub";
  } else if (normMain === "usefullinks" || normMain === "useful_links") {
    mainTab = "useful_links";
  } else if (normMain === "onlineportal" || normMain === "online_portal" || normMain === "online-portal" || normMain === "online_portal_at_our_line") {
    mainTab = "online_portal";
  } else if (normMain === "feedback") {
    mainTab = "feedback";
  } else if (normMain === "suggestions") {
    mainTab = "suggestions";
  }

  let workspaceTool: string | null = null;
  if (mainTab === "workspace") {
    if (subToolFromUrl) {
      const norm = subToolFromUrl.toLowerCase().replace(/[-_ ]/g, "");
      if (norm === "dsr" || norm === "dsranalyzer") workspaceTool = "dsr";
      else if (
        norm === "multiday" ||
        norm === "multidayattendance" ||
        norm === "multipleattendance" ||
        norm === "multipleattandance" ||
        norm === "attendance"
      )
        workspaceTool = "multiday";
      else if (norm === "training" || norm === "digitaltraining") workspaceTool = "training";
      else if (norm === "pract" || norm === "knowledgehub" || norm === "practguide") workspaceTool = "pract";
      else if (norm === "monthlyactivity" || norm === "monthlyactivitydata" || norm === "mas" || norm === "mandalmonthlyactivity" || norm === "districtmonthlyactivity") workspaceTool = "MAS";
      else if (
        norm === "excelmerge" ||
        norm === "excelmerger" ||
        norm === "excelfilemerger" ||
        norm === "excel"
      )
        workspaceTool = "excel-merge";
      else if (norm === "gpdpplanning" || norm === "gpdp") workspaceTool = "gpdp-planning";
      else if (norm === "unsupportedexcel" || norm === "unsupportedexcelviewer" || norm === "htmlxls") workspaceTool = "unsupported-excel";
      else if (norm === "dcbreports" || norm === "dcb" || norm === "dcbanalyzer") workspaceTool = "dcb-reports";
      else if (norm === "excelstudio" || norm === "excelfilemanager" || norm === "excelcompare") workspaceTool = "excel-studio";
      else if (norm === "epanchayattutorials" || norm === "epanchayat" || norm === "citizenservices") workspaceTool = "epanchayat-tutorials";
      else if (norm === "gallery" || norm === "mediacenter") workspaceTool = "gallery";
      else workspaceTool = subToolFromUrl === "monthly-activity" ? "MAS" : subToolFromUrl;
    } else {
      workspaceTool = null;
    }
  }

  let adminSubTab = "dash";
  if (mainTab === "admin") {
    if (subToolFromUrl) {
      const normSub = subToolFromUrl.toLowerCase();
      if (normSub === "online_portal" || normSub === "online-portal" || normSub === "onlineportal") {
        adminSubTab = "admin_online_portal";
      } else {
        adminSubTab = normSub;
      }
    }
  }

  let gosSubTab: "Application" | "GO" = "Application";
  if (mainTab === "gos_formats") {
    if (subToolFromUrl) {
      const norm = subToolFromUrl.toLowerCase();
      if (norm === "go" || norm === "gos") gosSubTab = "GO";
      else if (norm.includes("app") || norm.includes("format")) gosSubTab = "Application";
    }
  }

  let suggestionsSubTab: "problems" | "suggestions" = "problems";
  if (mainTab === "suggestions") {
    if (subToolFromUrl) {
      const norm = subToolFromUrl.toLowerCase();
      if (norm === "problems" || norm === "problem" || norm === "issue") suggestionsSubTab = "problems";
      else if (norm === "suggestions" || norm === "suggestion" || norm === "feedback")
        suggestionsSubTab = "suggestions";
    }
  }

  if (mainTab === "priority_services") {
    if (subToolFromUrl === "emergency") mainTab = "emergency";
    else if (subToolFromUrl === "my_activity") mainTab = "my_activity";
    else mainTab = "emergency";
  }

  return {
    mainTab: mainTab || "home",
    workspaceTool,
    adminSubTab,
    gosSubTab,
    suggestionsSubTab,
  };
}

interface UseDeepLinkOptions {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  workspaceActiveTool: string | null;
  setWorkspaceActiveTool: (tool: string | null) => void;
  gosActiveSubTab: "Application" | "GO";
  setGosActiveSubTab: (sub: "Application" | "GO") => void;
  suggestionsActiveSubTab: "problems" | "suggestions";
  setSuggestionsActiveSubTab: (sub: "problems" | "suggestions") => void;
  activeAdminSubTab: string;
  setActiveAdminSubTab: (sub: string) => void;
}

export function useDeepLink({
  currentTab,
  setCurrentTab,
  workspaceActiveTool,
  setWorkspaceActiveTool,
  gosActiveSubTab,
  setGosActiveSubTab,
  suggestionsActiveSubTab,
  setSuggestionsActiveSubTab,
  activeAdminSubTab,
  setActiveAdminSubTab,
}: UseDeepLinkOptions) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isInternalUrlUpdateRef = useRef(false);

  // 1. Sync React State from incoming URL changes (direct navigation, browser back/forward)
  useEffect(() => {
    if (isInternalUrlUpdateRef.current) {
      isInternalUrlUpdateRef.current = false;
      return;
    }

    const path = location.pathname.toLowerCase();
    if (path.startsWith("/download/")) {
      if (currentTab !== "download_page") {
        setCurrentTab("download_page");
      }
      return;
    }

    const isFarmerRegistry =
      path.endsWith("/farmer_registry") || path.endsWith("/farmer-registry");

    if (isFarmerRegistry) {
      if (currentTab !== "farmer_registry") {
        setCurrentTab("farmer_registry");
      }
      return;
    }

    const parsed = parseTabFromUrl(searchParams, location.pathname);

    if (parsed.mainTab && parsed.mainTab !== currentTab) {
      setCurrentTab(parsed.mainTab);
    }

    if (parsed.mainTab === "workspace") {
      if (parsed.workspaceTool && parsed.workspaceTool !== workspaceActiveTool) {
        setWorkspaceActiveTool(parsed.workspaceTool);
      }
    }

    if (parsed.mainTab === "admin") {
      if (parsed.adminSubTab && parsed.adminSubTab !== activeAdminSubTab) {
        setActiveAdminSubTab(parsed.adminSubTab);
      }
    }

    if (parsed.mainTab === "gos_formats") {
      if (parsed.gosSubTab && parsed.gosSubTab !== gosActiveSubTab) {
        setGosActiveSubTab(parsed.gosSubTab);
      }
    }

    if (parsed.mainTab === "suggestions") {
      if (parsed.suggestionsSubTab && parsed.suggestionsSubTab !== suggestionsActiveSubTab) {
        setSuggestionsActiveSubTab(parsed.suggestionsSubTab);
      }
    }
  }, [searchParams, location.pathname]);

  // 2. Sync URL path (e.g. /workspace/multiday) from state for Public users cleanly without ?tab=
  useEffect(() => {
    const path = location.pathname.toLowerCase();
    if (path.startsWith("/download/")) return;

    const isFarmerRegistry =
      path.endsWith("/farmer_registry") || path.endsWith("/farmer-registry");
    if (isFarmerRegistry) return;

    let targetPath = "/" + currentTab;
    const isPostDetailPath = location.pathname.startsWith("/home/post/") || location.pathname.startsWith("/post/");

    if (isPostDetailPath) {
      // If we are on a post detail path, don't force a redirect to the main tab path
      // but still clear any legacy ?tab= query if it exists
      targetPath = location.pathname;
    } else if (currentTab === "home") {
      targetPath = "/";
    } else if (currentTab === "admin") {
      targetPath = activeAdminSubTab && activeAdminSubTab !== "dash" ? `/admin/${activeAdminSubTab}` : "/admin";
    } else if (currentTab === "workspace" && workspaceActiveTool) {
      targetPath = `/workspace/${workspaceActiveTool}`;
    } else if (currentTab === "gos_formats" && gosActiveSubTab) {
      targetPath = `/gos_formats/${gosActiveSubTab}`;
    } else if (currentTab === "suggestions" && suggestionsActiveSubTab) {
      targetPath = `/suggestions/${suggestionsActiveSubTab}`;
    } else if (currentTab === "emergency") {
      targetPath = "/priority_services/emergency";
    } else if (currentTab === "my_activity") {
      targetPath = "/priority_services/my_activity";
    }

    const currentCleanPath = location.pathname === "/" ? "/" : location.pathname.replace(/\/+$/, "");
    const targetCleanPath = targetPath === "/" ? "/" : targetPath.replace(/\/+$/, "");
    const hasTabQuery = searchParams.has("tab");

    if (currentCleanPath !== targetCleanPath || hasTabQuery) {
      isInternalUrlUpdateRef.current = true;
      // Navigate to clean path while preserving active search params (e.g. postId) without ?tab= query param
      const newParams = new URLSearchParams(searchParams);
      newParams.delete("tab");
      const searchStr = newParams.toString();
      const finalUrl = targetPath + (searchStr ? `?${searchStr}` : "");
      navigate(finalUrl, { replace: true });
    }
  }, [
    currentTab,
    activeAdminSubTab,
    workspaceActiveTool,
    gosActiveSubTab,
    suggestionsActiveSubTab,
    location.pathname,
    searchParams,
    navigate,
  ]);

  // 3. Dynamic Per-Route SEO & Public vs. Private Robots Meta Synchronization
  useEffect(() => {
    if (typeof document === "undefined") return;
    const rawPath = (location.pathname || "/").replace(/\/+$/, "") || "/";
    const lowerPath = rawPath.toLowerCase();

    // Do not overwrite post-specific SEO when viewing an individual post
    if (lowerPath.startsWith("/home/post/") || lowerPath.startsWith("/post/")) {
      return;
    }

    const privateRoutes = [
      "/admin",
      "/evdka",
      "/my_activity",
      "/priority_services/my_activity",
      "/chat",
      "/logs",
      "/union",
      "/workspace/ticket-tracker",
      "/workspace/messages",
      "/vault",
    ];
    const isPrivate =
      privateRoutes.some((p) => lowerPath === p || lowerPath.startsWith(`${p}/`)) ||
      ["admin", "editor", "my_activity", "logs", "chat", "union"].includes(currentTab) ||
      workspaceActiveTool === "ticket-tracker";

    // Update <meta name="robots">
    let robotsEl = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!robotsEl) {
      robotsEl = document.createElement("meta");
      robotsEl.setAttribute("name", "robots");
      document.head.appendChild(robotsEl);
    }
    robotsEl.setAttribute(
      "content",
      isPrivate
        ? "noindex, nofollow"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
    );

    const staticSeoMap: Record<string, { title: string; desc: string }> = {
      "/": {
        title: "E-Vedhika – Digital Support Hub | e-Panchayat & UBD Portal",
        desc: "E-Vedhika - Comprehensive digital platform for Panchayat Secretaries, e-Panchayat Computer Operators, and citizens. DSR Analyzer, Multi-Day Attendance, UBD/DSC Guides, GOs & Formats.",
      },
      "/about": {
        title: "About E-Vedhika Portal | E-Vedhika",
        desc: "Mission, online automation tools, and independent technical support overview for E-Vedhika.",
      },
      "/contact": {
        title: "Contact Us & Technical Helpdesk | E-Vedhika",
        desc: "Official support contact (support@e-vedhika.in), contact form, Telegram updates, and WhatsApp helpdesk details.",
      },
      "/privacy": {
        title: "Privacy Policy | E-Vedhika",
        desc: "E-Vedhika user data privacy standards, client-side spreadsheet processing, and Google AdSense cookie policy.",
      },
      "/terms": {
        title: "Terms & Conditions | E-Vedhika",
        desc: "Terms and conditions governing use of the E-Vedhika portal and online utilities.",
      },
      "/disclaimer": {
        title: "Non-Governmental Disclaimer | E-Vedhika",
        desc: "Independent technical platform notice and official government portal verification disclaimer.",
      },
      "/cookie-policy": {
        title: "Cookie Policy | E-Vedhika",
        desc: "Cookie usage information for E-Vedhika including Firebase Authentication and Google AdSense.",
      },
      "/editorial-policy": {
        title: "Editorial & Verification Policy | E-Vedhika",
        desc: "E-Vedhika content quality standards, source attribution, and human editorial review guidelines.",
      },
      "/sitemap": {
        title: "Complete Sitemap Directory | E-Vedhika",
        desc: "Full directory of public pages, workspace utilities, UBD setup guides, and policy links on E-Vedhika.",
      },
      "/ubd-settings-dsk-issues": {
        title: "UBD Settings, DSC, ProxKey, HYP2003 & Edge IE Mode 11-Point Guides | E-Vedhika",
        desc: "11-point troubleshooting guide for Telangana & AP UBD Birth/Death portal, Digital Signature (DSC), ProxKey, HYP2003 tokens, and Edge IE Mode configuration.",
      },
      "/workspace": {
        title: "Mana Panchayath Digital Workspace | E-Vedhika",
        desc: "DSR Analyzer, Multi-Day Attendance, MAS Matrix, Excel Merger, GPDP Planning, and PR Act Knowledge Hub for Grama Panchayat staff.",
      },
      "/workspace/dsr": {
        title: "Daily DSR & Attendance Analyzer | E-Vedhika",
        desc: "Analyze daily e-Panchayat DSR and attendance spreadsheets in seconds and export Mandal and GP summary reports.",
      },
      "/workspace/multiday": {
        title: "Multi-Day Attendance Consolidator | E-Vedhika",
        desc: "Consolidate multi-day attendance Excel exports by Grama Panchayat to calculate monthly attendance percentages.",
      },
      "/workspace/training": {
        title: "Digital Training & 11-Point Practical Tutorials | E-Vedhika",
        desc: "Practical step-by-step tutorials covering UBD Portal, DSC tokens (ProxKey, HYP2003), Edge IE Mode, Windows security, and GPDP planning.",
      },
      "/workspace/pract": {
        title: "Knowledge Hub - Telangana Panchayat Raj Act 2018 Guide | E-Vedhika",
        desc: "Comprehensive reference guide covering Telangana Panchayat Raj Act 2018 sections, Gram Sabha rules, and Panchayat Secretary duties.",
      },
      "/workspace/monthly-activity": {
        title: "Monthly Activity Report (MAS GP Matrix Formatter) | E-Vedhika",
        desc: "Automatically format and audit monthly e-Panchayat MAS reports across Mandal and District levels.",
      },
      "/workspace/mas": {
        title: "Monthly Activity Report (MAS GP Matrix Formatter) | E-Vedhika",
        desc: "Automatically format and audit monthly e-Panchayat MAS reports across Mandal and District levels.",
      },
      "/workspace/excel-merge": {
        title: "Multi-File Excel Merger Tool | E-Vedhika",
        desc: "Combine multiple Grama Panchayat Excel spreadsheets into a single consolidated master workbook in one click.",
      },
      "/workspace/gpdp-planning": {
        title: "GPDP Budget & Development Plan Calculator | E-Vedhika",
        desc: "15th Finance Commission Tied (60%) / Untied (40%) budget allocation calculator and Gram Panchayat Development Plan tool.",
      },
      "/workspace/unsupported-excel": {
        title: "Unsupported HTML .xls Excel Viewer & Converter | E-Vedhika",
        desc: "Open HTML-encoded .xls government portal downloads directly in the browser and convert cleanly to .xlsx or .csv.",
      },
      "/workspace/dcb-reports": {
        title: "Panchayat House Tax DCB Report Analyzer | E-Vedhika",
        desc: "Analyze Grama Panchayat and Mandal-level House Tax Demand, Collection, and Balance (DCB) spreadsheets.",
      },
      "/workspace/excel-studio": {
        title: "28-in-1 Advanced Excel Studio & File Manager | E-Vedhika",
        desc: "Compare two Excel workbooks, merge sheets, unpivot, transpose, deduplicate rows, and generate formulas in one place.",
      },
      "/workspace/epanchayat-tutorials": {
        title: "e-Panchayat 12 Citizen Services Tutorial Center | E-Vedhika",
        desc: "Step-by-step operator guides for Layout, Building Permission, Tax Assessment, Mutation, Trade License, and Birth/Death services.",
      },
      "/workspace/gallery": {
        title: "Training & Media Gallery | E-Vedhika",
        desc: "Photo highlights and practical video walkthroughs from Panchayat Operator training sessions.",
      },
      "/gos_formats": {
        title: "Government Orders (GOs) & Official Office Formats | E-Vedhika",
        desc: "Telangana & AP Panchayat Raj Government Orders (GOs) and ready-to-use office proformas in PDF and Excel formats.",
      },
      "/software_hub": {
        title: "Software Hub - DSC, ProxKey, HYP2003 & Java 32-Bit Drivers | E-Vedhika",
        desc: "Official DSC token drivers, Java 8 32-bit installers, and DSK Signer utilities for UBD and e-Panchayat workstations.",
      },
      "/ubd_tracker": {
        title: "UBD Live Tracker & Office Code Directory | E-Vedhika",
        desc: "Track Grama Panchayat Birth & Death registration progress and look up UBD RLB office codes.",
      },
      "/farmer_registry": {
        title: "Farmer Registry Land Verification Tool | E-Vedhika",
        desc: "Reconcile Bucket ID and Pattadar Passbook spreadsheets automatically for Farmer Registry enrollment.",
      },
      "/excel_print": {
        title: "Excel to A4 Smart Print Formatter | E-Vedhika",
        desc: "Fit wide Excel sheets onto crisp single-page A4 print layouts with automatic office headers and PDF export.",
      },
      "/pdf_compress": {
        title: "Online PDF Compressor & Studio (Client-Side) | E-Vedhika",
        desc: "Reduce PDF file size under 200 KB without losing readability inside your browser for portal uploads.",
      },
      "/online_portal": {
        title: "Online Portal Suite | E-Vedhika",
        desc: "Role-based Online Governance Portal with Automated Report Mixing & Live Portal Links.",
      },
    };

    const matchedSeo = staticSeoMap[lowerPath] || staticSeoMap["/"];
    document.title = matchedSeo.title;

    const setMetaContent = (selector: string, attrName: string, attrVal: string, content: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    setMetaContent('meta[name="description"]', "name", "description", matchedSeo.desc);
    setMetaContent('meta[property="og:title"]', "property", "og:title", matchedSeo.title);
    setMetaContent('meta[property="og:description"]', "property", "og:description", matchedSeo.desc);

    const canonicalHref = `https://www.e-vedhika.in${rawPath === "/" ? "/" : rawPath}`;
    setMetaContent('meta[property="og:url"]', "property", "og:url", canonicalHref);

    let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute("href", canonicalHref);
  }, [location.pathname, currentTab, workspaceActiveTool]);

  // Helper function to build a deep link URL string for public tools
  const getDeepLink = (mainTab: string, subTool?: string) => {
    const baseUrl = window.location.origin;
    if (mainTab === "admin") {
      return subTool && subTool !== "dash" ? `${baseUrl}/admin/${subTool}` : `${baseUrl}/admin`;
    }
    if (mainTab === "home") {
      return `${baseUrl}/`;
    }
    if (subTool) {
      return `${baseUrl}/${mainTab}/${subTool}`;
    }
    return `${baseUrl}/${mainTab}`;
  };

  return {
    getDeepLink,
    searchParams,
    setSearchParams,
  };
}
