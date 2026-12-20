import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  Globe,
  HardDrive,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { db } from "../../firebase";
import {
  getBrandedDownloadUrl,
  isDirectFileLink,
  matchesSoftwareSlug,
  slugifySoftwareName,
} from "../utils/softwareSlug";
import { useSiteLang } from "../utils/i18n";

interface SoftwareRecord {
  id: string;
  name: string;
  category?: string;
  version?: string;
  fileSize?: string;
  fileFormat?: string;
  description?: string;
  downloadUrl: string;
  itemType?: "file" | "link";
}

const BUILTIN_SOFTWARE_FALLBACKS: SoftwareRecord[] = [
  {
    id: "mantra-mfs100",
    name: "Mantra MFS100 Driver & RD Service",
    category: "Biometrics & DSC",
    version: "Latest",
    fileSize: "Official",
    description: "Official Mantra MFS100 biometric scanner driver and RD service.",
    downloadUrl: "https://download.mantratecapp.com/",
    itemType: "link",
  },
  {
    id: "morpho-rd-service",
    name: "Morpho RD Service",
    category: "Biometrics & DSC",
    version: "Latest",
    fileSize: "Official",
    description: "Official Morpho L0/L1 RD service download portal.",
    downloadUrl: "https://rdserviceonline.com/",
    itemType: "link",
  },
  {
    id: "startek-fm220",
    name: "Startek FM220 Driver",
    category: "Biometrics & DSC",
    version: "Latest",
    fileSize: "Official",
    description: "Official ACPL Startek FM220 biometric driver & RD service.",
    downloadUrl: "https://www.acpl.ind.in/download.html",
    itemType: "link",
  },
  {
    id: "telugu-input-tools",
    name: "Google Input Tools Telugu",
    category: "Telugu Typing & Fonts",
    version: "Offline",
    fileSize: "Installer",
    description: "Offline Telugu typing installer for Windows.",
    downloadUrl: "https://archive.org/details/google-input-tools-telugu-offline-installer",
    itemType: "link",
  },
  {
    id: "telugu-fonts",
    name: "Telugu Fonts Pack",
    category: "Telugu Typing & Fonts",
    version: "Latest",
    fileSize: "Official",
    description: "Unicode Telugu fonts collection from Google Fonts.",
    downloadUrl: "https://fonts.google.com/?subset=telugu",
    itemType: "link",
  },
  {
    id: "signature-demo-lib",
    name: "SignatureDemoLib.dll",
    category: "DSC & PFMS",
    version: "1.0",
    fileSize: "DLL",
    fileFormat: "dll",
    description: "Signature verification library for eGramSwaraj/PFMS.",
    downloadUrl: "/downloads/SignatureDemoLib.dll",
    itemType: "file",
  },
  {
    id: "egramswaraj",
    name: "eGramSwaraj Portal",
    category: "Government Portals",
    version: "Web",
    fileSize: "Portal",
    description: "Official Ministry of Panchayati Raj eGramSwaraj portal.",
    downloadUrl: "https://egramswaraj.gov.in/",
    itemType: "link",
  },
  {
    id: "java-8",
    name: "Java Runtime Environment",
    category: "Utilities",
    version: "Latest",
    fileSize: "Official",
    description: "Official Java installer for DSC tokens and government portals.",
    downloadUrl: "https://www.java.com/en/download/",
    itemType: "link",
  },
  {
    id: "7-zip",
    name: "7-Zip Extractor",
    category: "Utilities",
    version: "Latest",
    fileSize: "Official",
    description: "Free file archiver and ZIP/RAR extractor for Windows.",
    downloadUrl: "https://www.7-zip.org/download.html",
    itemType: "link",
  },
  {
    id: "anydesk",
    name: "AnyDesk Remote Support",
    category: "Utilities",
    version: "Latest",
    fileSize: "Official",
    description: "Official AnyDesk Windows installer for remote technical support.",
    downloadUrl: "https://anydesk.com/en/downloads/windows",
    itemType: "link",
  },
  {
    id: "adobe-reader",
    name: "Adobe Acrobat Reader",
    category: "Utilities",
    version: "Latest",
    fileSize: "Official",
    description: "Official PDF reader and digital signature viewer.",
    downloadUrl: "https://get.adobe.com/reader/enterprise/",
    itemType: "link",
  },
];

interface SoftwareDownloadPageProps {
  slug: string;
  onBackToSoftwareHub: () => void;
  onBackToHome: () => void;
}

export const SoftwareDownloadPage: React.FC<SoftwareDownloadPageProps> = ({
  slug,
  onBackToSoftwareHub,
  onBackToHome,
}) => {
  const { isEn } = useSiteLang();
  const [loading, setLoading] = useState(true);
  const [item, setItem] = useState<SoftwareRecord | null>(null);
  const [copied, setCopied] = useState(false);
  const [autoCountdown, setAutoCountdown] = useState<number | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const resolveSoftware = async () => {
      setLoading(true);
      try {
        const snap = await getDocs(collection(db, "software_repository"));
        if (cancelled) return;

        const records: SoftwareRecord[] = snap.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<SoftwareRecord, "id">),
        }));

        const matched =
          records.find((r) => matchesSoftwareSlug(r, slug)) ||
          BUILTIN_SOFTWARE_FALLBACKS.find((r) => matchesSoftwareSlug(r, slug)) ||
          null;

        setItem(matched);
      } catch {
        if (!cancelled) {
          const fallback =
            BUILTIN_SOFTWARE_FALLBACKS.find((r) => matchesSoftwareSlug(r, slug)) || null;
          setItem(fallback);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    resolveSoftware();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const resolveDownloadFilename = (rec: SoftwareRecord): string => {
    const rawUrl = (rec.downloadUrl || "").split("?")[0];
    const urlPart = rawUrl.split("/").pop() || "";
    const strippedTimestamp = urlPart.replace(/^(?:\d{6,15}[-_])+/g, "");
    let base = strippedTimestamp || (rec.name || "software").trim().replace(/[^a-zA-Z0-9._-]+/g, "_");
    try {
      base = decodeURIComponent(base);
    } catch {}
    if (!/\.[a-z0-9]{2,6}$/i.test(base) && rec.fileFormat) {
      base = `${base}.${rec.fileFormat.replace(/^\./, "").toLowerCase()}`;
    }
    return base || `${slugifySoftwareName(rec.name)}.zip`;
  };

  const resolveActualHref = (rec: SoftwareRecord): string => {
    const raw = (rec.downloadUrl || "").trim();
    if (raw.startsWith("/uploads/")) {
      const cleanName = resolveDownloadFilename(rec);
      return `/api/download?url=${encodeURIComponent(raw)}&name=${encodeURIComponent(cleanName)}`;
    }
    return raw;
  };

  // Force exact filename even for cross-origin R2 URLs via same-origin Blob download
  const triggerNamedDownload = async (rec: SoftwareRecord) => {
    const href = resolveActualHref(rec);
    const filename = resolveDownloadFilename(rec);
    setDownloading(true);
    try {
      const res = await fetch(href, { mode: "cors" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
    } catch {
      const a = document.createElement("a");
      a.href = href;
      a.download = filename;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloading(false);
    }
  };

  // Start gentle 3-second countdown for direct file downloads
  useEffect(() => {
    if (!item || loading) return;
    if (!isDirectFileLink(item)) return;
    setAutoCountdown(3);
    const interval = window.setInterval(() => {
      setAutoCountdown((prev) => {
        if (prev === null || prev <= 1) {
          window.clearInterval(interval);
          if (prev === 1) {
            void triggerNamedDownload(item);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [item, loading]);

  const brandedUrl = getBrandedDownloadUrl(item?.name || slug);

  const handleCopy = () => {
    navigator.clipboard.writeText(brandedUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-10 bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/50">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Top Branded Bar */}
        <div className="bg-gradient-to-r from-[#0d3b66] to-indigo-700 px-6 py-4 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center">
              <HardDrive size={18} />
            </div>
            <div>
              <div className="text-sm font-black tracking-tight">E-Vedhika Software Download</div>
              <div className="text-[11px] text-blue-100 font-medium">
                {isEn ? "Verified Download Gateway" : "ధృవీకరించబడిన డౌన్‌లోడ్ గేట్‌వే"}
              </div>
            </div>
          </div>
          <ShieldCheck size={20} className="text-emerald-300 shrink-0" />
        </div>

        <div className="p-6 space-y-5">
          {loading ? (
            <div className="py-10 flex flex-col items-center justify-center gap-3 text-slate-600">
              <Loader2 size={28} className="animate-spin text-blue-600" />
              <p className="text-sm font-bold">
                {isEn ? "Preparing your download link..." : "డౌన్‌లోడ్ లింక్ సిద్ధమవుతోంది..."}
              </p>
            </div>
          ) : !item ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-100">
                <AlertCircle size={24} />
              </div>
              <div className="space-y-1">
                <h1 className="text-lg font-extrabold text-slate-900">
                  {isEn ? "Software Not Found" : "సాఫ్ట్‌వేర్ కనిపించలేదు"}
                </h1>
                <p className="text-xs text-slate-500">
                  {isEn
                    ? `No download entry matched "/download/${slug}". Please browse all available tools in Software Hub.`
                    : `"/download/${slug}" కు సంబంధించిన సాఫ్ట్‌వేర్ కనిపించలేదు. దయచేసి Software Hub లో చెక్ చేయండి.`}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onBackToSoftwareHub}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  <HardDrive size={14} /> {isEn ? "Open Software Hub" : "Software Hub తెరవండి"}
                </button>
                <button
                  type="button"
                  onClick={onBackToHome}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  <ArrowLeft size={14} /> {isEn ? "Back to Home" : "హోమ్‌కి వెళ్ళండి"}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {item.category && (
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                      {item.category}
                    </span>
                  )}
                  {item.version && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                      v{item.version.replace(/^v/i, "")}
                    </span>
                  )}
                  {item.fileSize && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {item.fileSize}
                    </span>
                  )}
                </div>

                <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                  {item.name}
                </h1>
                {item.description && (
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>

              {/* Clean Branded Link Display */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {isEn ? "Shareable Download Link" : "షేర్ చేయదగిన లింక్"}
                  </div>
                  <div className="text-xs font-mono font-bold text-indigo-700 truncate">
                    {brandedUrl}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700 shrink-0 cursor-pointer"
                >
                  {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                  <span>{copied ? (isEn ? "Copied!" : "కాపీ అయింది") : isEn ? "Copy" : "కాపీ"}</span>
                </button>
              </div>

              {autoCountdown !== null && autoCountdown > 0 && isDirectFileLink(item) && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800 flex items-center gap-2">
                  <FileDown size={15} className="text-emerald-600 shrink-0" />
                  <span>
                    {isEn
                      ? `Starting download automatically in ${autoCountdown}s...`
                      : `${autoCountdown} సెకన్లలో డౌన్‌లోడ్ ఆటోమేటిక్‌గా ప్రారంభమవుతుంది...`}
                  </span>
                </div>
              )}

              {/* Primary CTA */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                {isDirectFileLink(item) ? (
                  <button
                    type="button"
                    disabled={downloading}
                    onClick={() => void triggerNamedDownload(item)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white text-sm font-extrabold shadow-md shadow-indigo-500/20 transition-all active:scale-95 cursor-pointer"
                  >
                    {downloading ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />}
                    <span className="truncate">
                      {downloading
                        ? isEn
                          ? "Downloading file..."
                          : "ఫైల్ డౌన్‌లోడ్ అవుతోంది..."
                        : isEn
                          ? `Download ${resolveDownloadFilename(item)}`
                          : `డౌన్‌లోడ్ (${resolveDownloadFilename(item)})`}
                    </span>
                  </button>
                ) : (
                  <a
                    href={resolveActualHref(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-extrabold shadow-md shadow-purple-500/20 transition-all active:scale-95"
                  >
                    <Globe size={17} />
                    <span>{isEn ? "Open Official Download Portal" : "అధికారిక డౌన్‌లోడ్ పోర్టల్ తెరవండి"}</span>
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>

              {/* Footer Nav */}
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={onBackToSoftwareHub}
                  className="inline-flex items-center gap-1.5 font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  <HardDrive size={13} /> {isEn ? "Browse All Software" : "అన్ని సాఫ్ట్‌వేర్లు చూడండి"}
                </button>
                <button
                  type="button"
                  onClick={onBackToHome}
                  className="inline-flex items-center gap-1.5 font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <ArrowLeft size={13} /> {isEn ? "Back to E-Vedhika Home" : "హోమ్‌కి వెళ్ళండి"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
