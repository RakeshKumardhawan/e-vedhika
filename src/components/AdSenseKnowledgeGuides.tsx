import React, { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, ChevronDown, ChevronUp, ShieldCheck, CheckCircle2, ArrowRight, FileText, HardDrive, Scale } from "lucide-react";

interface GuideArticle {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  sections: { heading: string; body: string }[];
}

const EDITORIAL_GUIDES: GuideArticle[] = [
  {
    id: "ubd-dsk-guide",
    title: "Complete Guide: Fixing UBD Portal Digital Signature (DSC / DSK) & Java Issues on Windows 10 & 11",
    category: "Technical Guide",
    readTime: "6 min read",
    summary:
      "Step-by-step instructions to resolve Digital Signature Key (DSK) detection errors, Java 32-bit security prompts, and Edge IE Mode configuration on the Telangana & AP Unified Birth & Death (UBD) MIS portal.",
    sections: [
      {
        heading: "1. Why UBD Portal Fails to Detect USB Digital Signature Tokens",
        body: "Most Panchayat Secretaries and computer operators face 'Signer Not Found' or 'Applet Blocked by Java Security' errors when signing birth and death certificates on the UBD portal. This happens because legacy NIC signing applets require a 32-bit Java Runtime Environment (JRE 8), proper Root CA certificates, and Microsoft Edge Internet Explorer (IE) compatibility mode.",
      },
      {
        heading: "2. Recommended Browser & Java Configuration",
        body: "First, uninstall conflicting 64-bit Java versions if you only use e-Governance signing portals, and install Java 8 Update 191 or latest 32-bit JRE. Next, open the Java Control Panel from Windows Control Panel, navigate to the Security tab, and add https://ubd.telangana.gov.in and https://ubdmis.telangana.gov.in to the Exception Site List. Enable TLS 1.2 under Advanced settings.",
      },
      {
        heading: "3. Enabling Microsoft Edge IE Mode for Government Portals",
        body: "Open Microsoft Edge Settings -> Default Browser -> Allow sites to be reloaded in Internet Explorer mode (Allow). Add the UBD portal URL to the IE Mode pages list. Once reloaded with the IE badge, the ActiveX and Java signing bridge initializes cleanly and detects ePass2003, Watchdata ProxKey, or mToken CryptoID USB dongles.",
      },
    ],
  },
  {
    id: "dsr-attendance-guide",
    title: "How to Audit Gram Panchayat Daily Status Report (DSR) & Multi-Day Staff Attendance",
    category: "Governance Workflow",
    readTime: "5 min read",
    summary:
      "Learn how Mandal Panchayat Officers (MPOs) and Panchayat Secretaries verify daily sanitation, drinking water, street light, and GP staff attendance metrics accurately without manual spreadsheet errors.",
    sections: [
      {
        heading: "1. Understanding GM-R 1.2.7 Daily Status Reports",
        body: "The Daily Status Report (DSR) tracks key rural governance indicators across every Gram Panchayat in a Mandal, including morning sanitation attendance, drinking water supply status, street light uptime, and pending household grievances. Timely verification before 11:00 AM ensures accurate district-level compliance.",
      },
      {
        heading: "2. Identifying Missing GPs & Consecutive Absentees",
        body: "When reviewing Mandal-wide Excel exports, manually scanning hundreds of rows often leads to overlooked GPs. Using a structured DSR analyzer groups records by GP code, highlights zero-attendance entries, and flags staff members absent for three or more consecutive working days so corrective memos can be issued promptly.",
      },
      {
        heading: "3. Best Practices for Monthly Attendance Consolidation",
        body: "Always retain daily exported sheets with consistent date headers. Cross-check biometric punch logs against field duty rosters before finalizing monthly honorarium bills, and archive signed PDF abstracts for Mandal Praja Parishad review meetings.",
      },
    ],
  },
  {
    id: "gpdp-egramswaraj-guide",
    title: "GPDP Planning & eGramSwaraj Payment Voucher Best Practices for Gram Panchayats",
    category: "Financial Compliance",
    readTime: "5 min read",
    summary:
      "Essential checklist for preparing Gram Panchayat Development Plans (GPDP), mapping 15th Finance Commission tied/untied funds, and avoiding DSC maker-checker rejections on eGramSwaraj.",
    sections: [
      {
        heading: "1. Balancing Tied and Untied Grants Under 15th Finance Commission",
        body: "Every Gram Panchayat must allocate 60% of its 15th Finance Commission grant to Tied components (sanitation, ODF sustainability, drinking water, and rainwater harvesting) and 40% to Untied components (local felt needs excluding salaries). Preparing the Annual Action Plan in alignment with Gram Sabha resolutions prevents audit objections.",
      },
      {
        heading: "2. Avoiding DSC Maker & Checker Signing Failures",
        body: "On eGramSwaraj and PFMS, payment files often fail during DSC signing when NICDSign or DSC Signer service is stopped in the background. Ensure the latest NICDSign service is running as Administrator on port 8080/8443, and verify that both Sarpanch/Special Officer and Panchayat Secretary DSC certificates are validly mapped before freezing vouchers.",
      },
    ],
  },
  {
    id: "house-tax-dcb-guide",
    title: "House Tax Demand Collection Balance (DCB) & Thursday Bank Balance (GM-R 14.1) Guide",
    category: "Revenue & Accounts",
    readTime: "4 min read",
    summary:
      "How Gram Panchayats maintain 100% tax collection transparency, reconcile Arrear vs Current Demand, and submit accurate Thursday 6-account cash/bank balances.",
    sections: [
      {
        heading: "1. Reconciling Arrear Demand and Current Demand",
        body: "Accurate House Tax DCB reporting begins with verifying the opening Arrear Demand from the previous financial year alongside newly assessed properties for the Current Demand. Every receipt issued through the e-Panchayat portal or authorized digital POS must be tallied weekly against the GP General Fund bank passbook.",
      },
      {
        heading: "2. Thursday Six-Account Bank Balance Compliance",
        body: "Every Thursday, Gram Panchayats report closing balances across six statutory accounts: General Fund, 15th Finance Commission, State Finance Commission (SFC), NREGS/MGNREGS, Special Grants, and Escrow/Other accounts. Maintaining updated passbook entries prevents discrepancies during Mandal and District reviews.",
      },
    ],
  },
];

export function AdSenseKnowledgeGuides() {
  const [expandedId, setExpandedId] = useState<string>("");

  return (
    <section
      aria-label="Governance Knowledge Base & Technical Guides"
      className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 space-y-5 text-left"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-[11px] font-black uppercase tracking-wider">
            <BookOpen size={12} />
            <span>Panchayat Knowledge Base &amp; Guides</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900">
            e-Governance Technical Tutorials, Guides &amp; Best Practices
          </h2>
          <p className="text-xs text-slate-500">
            Original step-by-step documentation for Panchayat Secretaries, Computer Operators, and Citizens across Telangana &amp; Andhra Pradesh.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl shrink-0">
          <ShieldCheck size={14} />
          <span>Verified Editorial Guides</span>
        </div>
      </div>

      <div className="space-y-3">
        {EDITORIAL_GUIDES.map((guide) => {
          const isOpen = expandedId === guide.id;
          return (
            <article
              key={guide.id}
              className={`rounded-2xl border transition-all ${
                isOpen ? "border-indigo-300 bg-indigo-50/20" : "border-slate-200 bg-slate-50/40 hover:bg-slate-50"
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? "" : guide.id)}
                className="w-full p-4 sm:p-5 flex items-start justify-between gap-3 text-left cursor-pointer"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold">
                      {guide.category}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {guide.readTime}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {guide.summary}
                  </p>
                </div>
                <span className="p-1.5 rounded-xl bg-white border border-slate-200 text-slate-500 shrink-0 mt-1">
                  {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </span>
              </button>

              {isOpen && (
                <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-slate-200/70 space-y-3.5">
                  {guide.sections.map((sec, idx) => (
                    <div key={idx} className="space-y-1">
                      <h4 className="text-xs sm:text-sm font-black text-indigo-950 flex items-center gap-1.5">
                        <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                        <span>{sec.heading}</span>
                      </h4>
                      <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed pl-5">
                        {sec.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Compact visible editorial summary strip displayed at the bottom of Home (/)
 * to provide clear publisher identity, topic authority, and direct navigation
 * to in-depth technical guides & policy pages.
 */
export function HomeEditorialStrip({
  onNavigateTab,
}: {
  onNavigateTab?: (tab: string) => void;
}) {
  const featuredGuides = [
    {
      title: "UBD Portal DSC / DSK Setup & Windows 11 Fixes",
      tag: "Step-by-Step Guide",
      summary:
        "Resolve Token Not Detected, TAMPERED, Java 32-bit security blocks, and Edge IE5 Mode for Telangana & AP Birth/Death signing.",
      to: "/ubd-settings-dsk-issues",
      tab: "ubd-settings-dsk-issues",
      icon: ShieldCheck,
      accent: "text-blue-600 bg-blue-50 border-blue-100",
    },
    {
      title: "DSR Attendance & Mana Panchayati Workflow",
      tag: "Field Operations",
      summary:
        "Learn GM-R 1.2.7 Daily Status Report reconciliation, absentee flagging, and 15th Finance Commission GPDP Tied/Untied rules.",
      to: "/useful_links",
      tab: "useful_links",
      icon: BookOpen,
      accent: "text-emerald-600 bg-emerald-50 border-emerald-100",
    },
    {
      title: "DSC Crypto Token Drivers & Java Utilities",
      tag: "Software Reference",
      summary:
        "Verified setup sequence for WatchData ProxKey, ePass2003, mToken CryptoID, NICDSign Service, and Legacy Windows 7–11.",
      to: "/software_hub",
      tab: "software_hub",
      icon: HardDrive,
      accent: "text-indigo-600 bg-indigo-50 border-indigo-100",
    },
    {
      title: "Panchayat Raj GOs, Forms & Legal Formats",
      tag: "Templates & Circulars",
      summary:
        "Reference archive for Form-1/2 Birth & Death templates, House Tax DCB registers, continuation GOs, and citizen applications.",
      to: "/gos_formats",
      tab: "gos_formats",
      icon: FileText,
      accent: "text-amber-700 bg-amber-50 border-amber-100",
    },
  ];

  return (
    <section
      aria-label="E-Vedhika e-Governance Resource Center"
      className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-7 space-y-5 text-left"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-black uppercase tracking-wider">
            <Scale size={12} className="text-indigo-600" />
            <span>Independent e-Governance Knowledge Hub</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
            About E-Vedhika — Digital Guidance for Gram Panchayats &amp; Citizens
          </h2>
          <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
            <strong>E-Vedhika (e-vedhika.in)</strong> is an independent educational and technical assistance portal maintained for Panchayat Secretaries, Computer Operators, and Citizens in Telangana &amp; Andhra Pradesh. We publish verified bilingual tutorials on Birth &amp; Death (UBD) digital signature configuration, Daily Status Report (DSR) analysis, House Tax DCB accounting, GPDP planning, and 100% browser-side PDF/Excel productivity tools—with zero affiliation to any government department.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            to="/about"
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
          >
            About Portal
          </Link>
          <Link
            to="/editorial-policy"
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
          >
            Editorial Standards
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {featuredGuides.map((g) => {
          const IconComp = g.icon;
          return (
            <Link
              key={g.to}
              to={g.to}
              onClick={() => onNavigateTab && onNavigateTab(g.tab)}
              className="group p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-extrabold ${g.accent}`}>
                    <IconComp size={11} />
                    {g.tag}
                  </span>
                </div>
                <h3 className="text-sm font-black text-slate-900 group-hover:text-indigo-700 leading-snug">
                  {g.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {g.summary}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                Read full guide <ArrowRight size={12} />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>
          <strong>Chief Editor &amp; Maintainer:</strong> Rakesh Kumar Dhawan •{" "}
          <Link to="/contact" className="text-indigo-600 hover:underline font-semibold">
            support@e-vedhika.in
          </Link>
        </span>
        <div className="flex flex-wrap items-center gap-3 font-semibold">
          <Link to="/privacy" className="hover:text-slate-900 hover:underline">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-slate-900 hover:underline">Terms</Link>
          <Link to="/disclaimer" className="hover:text-slate-900 hover:underline">Disclaimer</Link>
          <Link to="/cookie-policy" className="hover:text-slate-900 hover:underline">Cookie Policy</Link>
        </div>
      </div>
    </section>
  );
}
