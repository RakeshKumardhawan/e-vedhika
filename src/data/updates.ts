export interface UpdateEntry {
  id: string;
  version: string;
  time: number;
  date: string;
  badge: string;
  title: string;
  description: string;
  color?: string;
  isHot?: boolean;
}

export const SYSTEM_UPDATES: UpdateEntry[] = [
  {
    id: "sys_v120_security_online_portal",
    version: "V1.2.0",
    time: Date.parse("2026-12-12T13:15:00+05:30"),
    date: "12 Dec 2026",
    badge: "LATEST",
    title: "Online Portal Admin Studio, Security Hardening & Live Status Relay 🚀",
    description: "Full security & anti-spam protection, live Telegram sync, built-in Admin Studio inside /online_portal (Custom Modules, Links & Test Passwords management), and live government portal status relay released for www.e-vedhika.in.",
    color: "bg-emerald-700",
    isHot: true
  },
  {
    id: "sys_v110_support_ubd",
    version: "V1.1.0",
    time: 1796666400000,
    date: "07 Dec 2026",
    badge: "UPDATE",
    title: "Support Chat Live Alerts, UBD Live Sync & Software Hub Updates 🚀",
    description: "Real-time Admin bell notifications, alert sounds, header unread badges & Telegram alerts for Support Chat, UBD live server sync, and Software Hub search improvements released.",
    color: "bg-indigo-700",
    isHot: true
  },
  {
    id: "sys_v108_guardian",
    version: "V1.0.8",
    time: 1794398400000,
    date: "11 Nov 2026",
    badge: "GUARDIAN",
    title: "UBD Tool v1.0.8 (Guardian Build) Released 🛡️",
    description: "Released v1.0.8 with a 17-step real-time audit matrix and system tray guardian monitoring PC health 24/7 with automatic issue repair.",
    color: "bg-indigo-700",
  },
  {
    id: "sys_v169",
    version: "V1.6.9",
    time: 1780681124000,
    date: "25 Oct 2026",
    badge: "UPDATE",
    title: "White Screen & Performance Fix 🚀",
    description: "Resolved intermittent blank white screen on initial portal load with graceful fallback resilience, faster startup, and improved stability.",
    color: "bg-blue-600",
  },
  {
    id: "sys_v168",
    version: "V1.6.8",
    time: Date.now(),
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    badge: "UPDATE",
    title: "MAS Report Parser Improvements 🚀",
    description: "Refined District-level MAS report parser for smoother processing of e-Panchayat exports and streamlined report columns.",
    color: "bg-sky-600",
  },
  {
    id: "sys_v167",
    version: "V1.6.7",
    time: Date.now(),
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    badge: "MAJOR",
    title: "MAS Report Processing Enhancements 🚀",
    description: "Improved parser detection for 'Entered' and '%' formats across District MAS sheets exported from the e-Panchayat portal.",
    color: "bg-emerald-600",
  },
  {
    id: "sys_v166",
    version: "V1.6.6",
    time: Date.now(),
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    badge: "UPDATE",
    title: "District MAS Report Update 🚀",
    description: "Added Mandal-wise Rank, Grade, and instant WhatsApp Share formatting to the District MAS Report analyzer.",
    color: "bg-orange-500",
  },
  {
    id: "sys_v165",
    version: "V1.6.5",
    time: Date.now(),
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    badge: "NEW",
    title: "Direct Downloads & Permanent File Storage 🚀",
    description: "Implemented persistent Cloudflare R2 file handling across deployments and added Direct Download links inside posts.",
    color: "bg-fuchsia-500",
  },
  {
    id: "sys_v164",
    version: "V1.6.4",
    time: Date.now(),
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    badge: "UPDATE",
    title: "Traffic Analytics & Attachment Badges 🚀",
    description: "Added platform referral analytics (WhatsApp, Facebook, etc.) with Admin Panel visualizations plus custom attachment badge categories.",
    color: "bg-blue-500",
  },
  {
    id: "sys_v163",
    version: "V1.6.3",
    time: 1780594724000,
    date: "04 Jun 2026",
    badge: "UPDATE",
    title: "Knowledge Hub & Advanced Comment System 🚀",
    description: "Upgraded PR Act Hub to Knowledge Hub and added comment likes plus confirmation-protected admin moderation controls.",
    color: "bg-rose-500",
  },
  {
    id: "sys_v162",
    version: "V1.6.2",
    time: 1779537600000,
    date: "23 May 2026",
    badge: "MAJOR",
    title: "Farmer Registry Live Progress Bar 🚀",
    description: "Added animated real-time progress bar and mobile-friendly action bar layout to the Farmer Registry verification tool.",
    color: "bg-emerald-500",
  },
  {
    id: "sys_v160",
    version: "V1.6.0",
    time: 1779451200000,
    date: "22 May 2026",
    badge: "MAJOR",
    title: "Multi-File GP Verification Pipeline",
    description: "Launched automated batch GP file uploads with back-to-back queue processing and live record verification.",
    color: "bg-indigo-600",
  },
  {
    id: "sys_v158",
    version: "V1.5.8",
    time: 1779278400000,
    date: "20 May 2026",
    badge: "UPDATE",
    title: "PR Act 2018 Pocket Guide",
    description: "Searchable Telangana Panchayat Raj Act 2018 reference sections and schedules now available directly in the portal.",
  },
  {
    id: "sys_v148",
    version: "V1.4.8",
    time: 1778846400000,
    date: "15 May 2026",
    badge: "NEW",
    title: "Refreshed User Interface",
    description: "Redesigned the web portal for faster navigation, cleaner dashboards, and dedicated mobile responsiveness.",
  },
];
