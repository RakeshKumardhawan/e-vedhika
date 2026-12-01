import React, { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, ShieldCheck, CheckCircle2 } from "lucide-react";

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
  const [expandedId, setExpandedId] = useState<string>(EDITORIAL_GUIDES[0].id);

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
