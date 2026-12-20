import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Building,
  ClipboardList,
  Clock,
  FileSpreadsheet,
  FileText,
  Flame,
  Lock,
  Sparkles,
  Trash2,
  TrendingUp,
  Wrench,
} from "lucide-react";
import {
  clearUsage,
  getUsageSummary,
  MANA_PANCHAYATH_QUICK_TOOLS,
  QuickToolMeta,
  USAGE_UPDATED_EVENT,
  UsageEntry,
} from "../utils/userUsageTracker";
import { useSiteLang } from "../utils/i18n";

interface UserQuickToolsHubProps {
  userId?: string | null;
  isSignedIn: boolean;
  onOpenWorkspace: (toolId?: string | null, isFree?: boolean) => void;
  onOpenTab: (tabId: string) => void;
}

const COLOR_STYLES: Record<
  QuickToolMeta["color"],
  { card: string; iconWrap: string; badge: string }
> = {
  emerald: {
    card: "hover:border-emerald-300 hover:bg-emerald-50/40",
    iconWrap: "bg-emerald-100 text-emerald-700",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  blue: {
    card: "hover:border-blue-300 hover:bg-blue-50/40",
    iconWrap: "bg-blue-100 text-blue-700",
    badge: "bg-blue-100 text-blue-800 border-blue-200",
  },
  indigo: {
    card: "hover:border-indigo-300 hover:bg-indigo-50/40",
    iconWrap: "bg-indigo-100 text-indigo-700",
    badge: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
  teal: {
    card: "hover:border-teal-300 hover:bg-teal-50/40",
    iconWrap: "bg-teal-100 text-teal-700",
    badge: "bg-teal-100 text-teal-800 border-teal-200",
  },
  amber: {
    card: "hover:border-amber-300 hover:bg-amber-50/40",
    iconWrap: "bg-amber-100 text-amber-700",
    badge: "bg-amber-100 text-amber-800 border-amber-200",
  },
  purple: {
    card: "hover:border-purple-300 hover:bg-purple-50/40",
    iconWrap: "bg-purple-100 text-purple-700",
    badge: "bg-purple-100 text-purple-800 border-purple-200",
  },
};

function getToolIcon(id: string) {
  switch (id) {
    case "dsr":
    case "dcb-reports":
      return BarChart3;
    case "gp-letters":
      return Building;
    case "pdf-studio":
      return FileText;
    case "excel-studio":
      return FileSpreadsheet;
    case "gpdp-planning":
      return ClipboardList;
    default:
      return Wrench;
  }
}

export const UserQuickToolsHub: React.FC<UserQuickToolsHubProps> = ({
  userId,
  isSignedIn,
  onOpenWorkspace,
  onOpenTab,
}) => {
  const { isEn } = useSiteLang();
  const [usageMode, setUsageMode] = useState<"smart" | "recent">("smart");
  const [summary, setSummary] = useState(() => getUsageSummary(userId, 6));

  useEffect(() => {
    setSummary(getUsageSummary(userId, 6));
    const onUpdate = () => setSummary(getUsageSummary(userId, 6));
    window.addEventListener(USAGE_UPDATED_EVENT, onUpdate);
    window.addEventListener("storage", onUpdate);
    return () => {
      window.removeEventListener(USAGE_UPDATED_EVENT, onUpdate);
      window.removeEventListener("storage", onUpdate);
    };
  }, [userId]);

  const activeList: UsageEntry[] =
    usageMode === "smart" ? summary.smartRecent : summary.recentlyUsed;

  const handleEntryClick = (entry: UsageEntry) => {
    if (entry.kind === "tool" && entry.toolId) {
      onOpenWorkspace(entry.toolId, entry.isFree);
    } else if (entry.tabId === "workspace") {
      onOpenWorkspace(null, true);
    } else {
      onOpenTab(entry.tabId);
    }
  };

  return (
    <section
      aria-label={isEn ? "Quick Tools and Most Used" : "త్వరిత టూల్స్ & ఎక్కువ వాడినవి"}
      className="bg-white rounded-2xl border border-slate-200/90 shadow-md p-4 sm:p-5 space-y-4"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0d3b66] to-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Wrench size={18} />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight flex items-center gap-2 flex-wrap">
              <span>{isEn ? "Tools" : "టూల్స్"}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {isEn ? "Mana Panchayath" : "మన పంచాయతీ"}
              </span>
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 font-medium">
              {isEn
                ? "Quick access linked directly to Mana Panchayath tools & your most-used shortcuts."
                : "మన పంచాయతీ టూల్స్ మరియు మీరు ఎక్కువగా వాడే షార్ట్‌కట్స్ అన్నీ ఒకే చోట."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenWorkspace(null, true)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0d3b66] hover:bg-[#144c80] text-white text-xs font-bold transition-all active:scale-95 shrink-0 cursor-pointer shadow-sm"
        >
          <span>{isEn ? "All Mana Panchayath Tools" : "అన్ని మన పంచాయతీ టూల్స్"}</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {/* Personalized Most Used / Recently Used Bar */}
      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
            {usageMode === "smart" ? (
              <TrendingUp size={13} className="text-blue-600" />
            ) : (
              <Clock size={13} className="text-indigo-600" />
            )}
            <span>
              {usageMode === "smart"
                ? isEn
                  ? "Most Used for You"
                  : "మీరు ఎక్కువగా వాడినవి"
                : isEn
                  ? "Recently Used"
                  : "ఇటీవల వాడినవి"}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setUsageMode("smart")}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                  usageMode === "smart"
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {isEn ? "Most Used" : "ఎక్కువ వాడినవి"}
              </button>
              <button
                type="button"
                onClick={() => setUsageMode("recent")}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                  usageMode === "recent"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {isEn ? "Recent" : "రీసెంట్"}
              </button>
            </div>
            {activeList.length > 0 && (
              <button
                type="button"
                onClick={() => clearUsage(userId)}
                title={isEn ? "Clear usage history" : "హిస్టరీ తొలగించండి"}
                className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        </div>

        {activeList.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {activeList.map((entry, idx) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => handleEntryClick(entry)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-xs font-bold text-slate-700 hover:text-blue-700 transition-all cursor-pointer shadow-2xs"
              >
                {idx === 0 && usageMode === "smart" && entry.count > 1 ? (
                  <Flame size={12} className="text-amber-500 shrink-0" />
                ) : entry.kind === "tool" ? (
                  <Wrench size={12} className="text-blue-600 shrink-0" />
                ) : (
                  <Clock size={12} className="text-slate-400 shrink-0" />
                )}
                <span className="truncate max-w-[190px]">
                  {isEn ? entry.label : entry.labelTe || entry.label}
                </span>
                {entry.count > 1 && (
                  <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                    ×{entry.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Sparkles size={13} className="text-amber-500 shrink-0" />
            <span>
              {isEn
                ? "Pick any tool below — your most used & recent shortcuts will appear here automatically."
                : "కింది టూల్స్‌లో ఏదైనా వాడండి — మీరు ఎక్కువగా వాడేవి ఆటోమేటిక్‌గా ఇక్కడ కనిపిస్తాయి."}
            </span>
          </p>
        )}
      </div>

      {/* Featured Mana Panchayath Tools Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {MANA_PANCHAYATH_QUICK_TOOLS.map((tool) => {
          const Icon = getToolIcon(tool.id);
          const style = COLOR_STYLES[tool.color];
          const needsLogin = !tool.isFree && !isSignedIn;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => onOpenWorkspace(tool.id, !!tool.isFree)}
              className={`group text-left p-3 rounded-xl bg-white border border-slate-200/90 transition-all cursor-pointer flex flex-col justify-between gap-2 shadow-2xs hover:shadow-sm ${style.card}`}
            >
              <div className="flex items-start justify-between gap-1">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${style.iconWrap}`}>
                  <Icon size={16} />
                </div>
                {tool.isFree ? (
                  <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full border ${style.badge}`}>
                    {isEn ? "FREE" : "ఉచితం"}
                  </span>
                ) : needsLogin ? (
                  <Lock size={12} className="text-slate-400 shrink-0 mt-1" />
                ) : null}
              </div>

              <div className="space-y-0.5">
                <div className="text-xs font-extrabold text-slate-800 group-hover:text-blue-700 leading-snug line-clamp-2">
                  {isEn ? tool.titleEn : tool.titleTe}
                </div>
                <div className="text-[10px] text-slate-500 leading-tight line-clamp-2">
                  {isEn ? tool.descEn : tool.descTe}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
