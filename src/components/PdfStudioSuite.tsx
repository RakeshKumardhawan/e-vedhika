import React, { useState, useRef } from "react";
import {
  FileText,
  Layers,
  Scissors,
  Image as ImageIcon,
  FileImage,
  RotateCw,
  UploadCloud,
  Download,
  Trash2,
  Loader2,
  ShieldCheck,
  ArrowUp,
  ArrowDown,
  Minimize2,
} from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import { jsPDF } from "jspdf";
import JSZip from "jszip";
import { PdfCompressTool } from "./PdfCompressTool";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

type StudioTab =
  | "compress"
  | "merge"
  | "split"
  | "img-to-pdf"
  | "pdf-to-img"
  | "stamp";

interface PdfStudioSuiteProps {
  addToast?: (msg: string) => void;
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

const parsePageRange = (rangeText: string, totalPages: number): number[] => {
  const pages = new Set<number>();
  const parts = rangeText
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-").map((s) => s.trim());
      const start = Math.max(1, parseInt(startStr, 10));
      const end = Math.min(totalPages, parseInt(endStr, 10));
      if (!isNaN(start) && !isNaN(end) && start <= end) {
        for (let i = start; i <= end; i++) pages.add(i);
      }
    } else {
      const num = parseInt(part, 10);
      if (!isNaN(num) && num >= 1 && num <= totalPages) {
        pages.add(num);
      }
    }
  }
  return Array.from(pages).sort((a, b) => a - b);
};

async function renderPdfPageToDataUrl(
  pdfDoc: any,
  pageNumber: number,
  scale = 1.6,
  rotationDelta = 0
): Promise<{ dataUrl: string; width: number; height: number }> {
  const page = await pdfDoc.getPage(pageNumber);
  const baseViewport = page.getViewport({
    scale,
    rotation: (page.rotate + rotationDelta) % 360,
  });
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = baseViewport.width;
  canvas.height = baseViewport.height;
  if (ctx) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: baseViewport }).promise;
  }
  return {
    dataUrl: canvas.toDataURL("image/jpeg", 0.9),
    width: baseViewport.width,
    height: baseViewport.height,
  };
}

export const PdfStudioSuite: React.FC<PdfStudioSuiteProps> = ({ addToast }) => {
  const [activeTab, setActiveTab] = useState<StudioTab>("compress");
  const [processing, setProcessing] = useState(false);
  const [progressText, setProgressText] = useState("");

  // Merge PDFs state
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);
  const mergeInputRef = useRef<HTMLInputElement>(null);

  // Split PDF state
  const [splitFile, setSplitFile] = useState<File | null>(null);
  const [splitTotalPages, setSplitTotalPages] = useState<number>(0);
  const [splitRange, setSplitRange] = useState<string>("1-2");
  const splitInputRef = useRef<HTMLInputElement>(null);

  // Images to PDF state
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imgOrientation, setImgOrientation] = useState<"portrait" | "landscape">("portrait");
  const imgInputRef = useRef<HTMLInputElement>(null);

  // PDF to Images state
  const [pdfToImgFile, setPdfToImgFile] = useState<File | null>(null);
  const pdfToImgInputRef = useRef<HTMLInputElement>(null);

  // Rotate / Watermark / Page Numbers state
  const [stampFile, setStampFile] = useState<File | null>(null);
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const [watermarkText, setWatermarkText] = useState<string>("");
  const [addPageNumbers, setAddPageNumbers] = useState<boolean>(true);
  const stampInputRef = useRef<HTMLInputElement>(null);

  const notify = (msg: string) => {
    if (addToast) addToast(msg);
  };

  const tabs: { id: StudioTab; label: string; sub: string; icon: React.ComponentType<any> }[] = [
    { id: "compress", label: "PDF కంప్రెస్", sub: "సైజ్ తగ్గించండి", icon: Minimize2 },
    { id: "merge", label: "PDF మెర్జ్", sub: "ఫైల్స్ కలపండి", icon: Layers },
    { id: "split", label: "PDF స్ప్లిట్", sub: "పేజీలు వేరు చేయండి", icon: Scissors },
    { id: "img-to-pdf", label: "ఇమేజ్ టు PDF", sub: "ఫోటోల నుండి PDF", icon: ImageIcon },
    { id: "pdf-to-img", label: "PDF టు ఇమేజ్", sub: "పేజీలను ఫోటోలుగా", icon: FileImage },
    { id: "stamp", label: "రొటేట్ / వాటర్‌మార్క్", sub: "పేజ్ నంబర్లు & రొటేట్", icon: RotateCw },
  ];

  // 1. Merge PDFs Handler
  const handleMergePdfs = async () => {
    if (mergeFiles.length < 2) {
      notify("కనీసం 2 PDF ఫైళ్లను ఎంచుకోండి.");
      return;
    }
    setProcessing(true);
    setProgressText("PDF ఫైళ్లను విలీనం చేస్తున్నాము...");
    try {
      let outPdf: jsPDF | null = null;
      for (let fIdx = 0; fIdx < mergeFiles.length; fIdx++) {
        const file = mergeFiles[fIdx];
        const buffer = await file.arrayBuffer();
        const pdfDoc = await pdfjsLib.getDocument({ data: buffer }).promise;
        for (let p = 1; p <= pdfDoc.numPages; p++) {
          setProgressText(`ఫైల్ ${fIdx + 1}/${mergeFiles.length} — పేజీ ${p}/${pdfDoc.numPages}...`);
          const { dataUrl, width, height } = await renderPdfPageToDataUrl(pdfDoc, p, 1.5);
          const orientation = width > height ? "l" : "p";
          const mmW = (width * 25.4) / 144;
          const mmH = (height * 25.4) / 144;
          if (!outPdf) {
            outPdf = new jsPDF({ orientation, unit: "mm", format: [mmW, mmH] });
          } else {
            outPdf.addPage([mmW, mmH], orientation);
          }
          outPdf.addImage(dataUrl, "JPEG", 0, 0, mmW, mmH);
        }
      }
      if (outPdf) {
        outPdf.save("E-Vedhika-Merged.pdf");
        notify("PDF ఫైళ్లు విజయవంతంగా మెర్జ్ అయ్యాయి!");
      }
    } catch (err) {
      console.error("Merge PDF error:", err);
      notify("PDF మెర్జ్ చేయడంలో సమస్య ఎదురైంది.");
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  // 2. Split PDF Handler
  const handleSplitFileSelect = async (file: File | null) => {
    setSplitFile(file);
    setSplitTotalPages(0);
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: buffer }).promise;
      setSplitTotalPages(pdfDoc.numPages);
      setSplitRange(pdfDoc.numPages > 1 ? `1-${Math.min(2, pdfDoc.numPages)}` : "1");
    } catch {
      notify("PDF చదవడంలో లోపం జరిగింది.");
    }
  };

  const handleSplitPdf = async () => {
    if (!splitFile) return;
    setProcessing(true);
    setProgressText("ఎంచుకున్న పేజీలను వేరు చేస్తున్నాము...");
    try {
      const buffer = await splitFile.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: buffer }).promise;
      const pages = parsePageRange(splitRange, pdfDoc.numPages);
      if (pages.length === 0) {
        notify("సరైన పేజీ నంబర్లు ఇవ్వండి (ఉదా: 1-3, 5).");
        setProcessing(false);
        return;
      }
      let outPdf: jsPDF | null = null;
      for (let idx = 0; idx < pages.length; idx++) {
        const p = pages[idx];
        setProgressText(`పేజీ ${p} ప్రాసెస్ అవుతోంది (${idx + 1}/${pages.length})...`);
        const { dataUrl, width, height } = await renderPdfPageToDataUrl(pdfDoc, p, 1.6);
        const orientation = width > height ? "l" : "p";
        const mmW = (width * 25.4) / 144;
        const mmH = (height * 25.4) / 144;
        if (!outPdf) {
          outPdf = new jsPDF({ orientation, unit: "mm", format: [mmW, mmH] });
        } else {
          outPdf.addPage([mmW, mmH], orientation);
        }
        outPdf.addImage(dataUrl, "JPEG", 0, 0, mmW, mmH);
      }
      if (outPdf) {
        const baseName = splitFile.name.replace(/\.pdf$/i, "");
        outPdf.save(`${baseName}_pages_${splitRange.replace(/\s+/g, "")}.pdf`);
        notify(`${pages.length} పేజీలతో కొత్త PDF డౌన్‌లోడ్ అయింది!`);
      }
    } catch (err) {
      console.error("Split PDF error:", err);
      notify("PDF స్ప్లిట్ చేయడంలో లోపం జరిగింది.");
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  // 3. Images to PDF Handler
  const handleImagesToPdf = async () => {
    if (imageFiles.length === 0) {
      notify("కనీసం ఒక ఇమేజ్ ఎంచుకోండి.");
      return;
    }
    setProcessing(true);
    setProgressText("ఇమేజ్‌లను PDF గా మారుస్తున్నాము...");
    try {
      const pdf = new jsPDF({
        orientation: imgOrientation === "landscape" ? "l" : "p",
        unit: "mm",
        format: "a4",
      });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 8;

      for (let i = 0; i < imageFiles.length; i++) {
        setProgressText(`ఇమేజ్ ${i + 1}/${imageFiles.length} జతచేస్తున్నాము...`);
        const file = imageFiles[i];
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = reject;
          el.src = dataUrl;
        });

        if (i > 0) pdf.addPage("a4", imgOrientation === "landscape" ? "l" : "p");
        const maxW = pageW - margin * 2;
        const maxH = pageH - margin * 2;
        const ratio = Math.min(maxW / img.width, maxH / img.height);
        const drawW = img.width * ratio;
        const drawH = img.height * ratio;
        const x = (pageW - drawW) / 2;
        const y = (pageH - drawH) / 2;
        const format = file.type.includes("png") ? "PNG" : "JPEG";
        pdf.addImage(dataUrl, format, x, y, drawW, drawH);
      }
      pdf.save("E-Vedhika-Images.pdf");
      notify("ఇమేజ్‌లు PDF గా విజయవంతంగా మారాయి!");
    } catch (err) {
      console.error("Images to PDF error:", err);
      notify("ఇమేజ్ నుండి PDF తయారీలో సమస్య ఎదురైంది.");
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  // 4. PDF to Images ZIP Handler
  const handlePdfToImages = async () => {
    if (!pdfToImgFile) return;
    setProcessing(true);
    setProgressText("PDF పేజీలను ఇమేజ్‌లుగా మారుస్తున్నాము...");
    try {
      const buffer = await pdfToImgFile.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: buffer }).promise;
      const zip = new JSZip();
      const baseName = pdfToImgFile.name.replace(/\.pdf$/i, "");

      for (let p = 1; p <= pdfDoc.numPages; p++) {
        setProgressText(`పేజీ ${p}/${pdfDoc.numPages} ఎక్స్‌పోర్ట్ అవుతోంది...`);
        const { dataUrl } = await renderPdfPageToDataUrl(pdfDoc, p, 1.8);
        const base64 = dataUrl.split(",")[1];
        zip.file(`${baseName}_page_${String(p).padStart(2, "0")}.jpg`, base64, {
          base64: true,
        });
      }

      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${baseName}_images.zip`;
      a.click();
      URL.revokeObjectURL(url);
      notify(`${pdfDoc.numPages} పేజీలు ZIP ఇమేజ్‌లుగా డౌన్‌లోడ్ అయ్యాయి!`);
    } catch (err) {
      console.error("PDF to images error:", err);
      notify("PDF నుండి ఇమేజ్ ఎక్స్‌పోర్ట్ చేయడంలో లోపం జరిగింది.");
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  // 5. Rotate / Watermark / Page Numbers Handler
  const handleStampPdf = async () => {
    if (!stampFile) return;
    setProcessing(true);
    setProgressText("PDF పేజీలను అప్‌డేట్ చేస్తున్నాము...");
    try {
      const buffer = await stampFile.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: buffer }).promise;
      let outPdf: jsPDF | null = null;

      for (let p = 1; p <= pdfDoc.numPages; p++) {
        setProgressText(`పేజీ ${p}/${pdfDoc.numPages} ప్రాసెస్ అవుతోంది...`);
        const { dataUrl, width, height } = await renderPdfPageToDataUrl(
          pdfDoc,
          p,
          1.6,
          rotationAngle
        );
        const orientation = width > height ? "l" : "p";
        const mmW = (width * 25.4) / 144;
        const mmH = (height * 25.4) / 144;

        if (!outPdf) {
          outPdf = new jsPDF({ orientation, unit: "mm", format: [mmW, mmH] });
        } else {
          outPdf.addPage([mmW, mmH], orientation);
        }
        outPdf.addImage(dataUrl, "JPEG", 0, 0, mmW, mmH);

        if (watermarkText.trim()) {
          outPdf.setTextColor(180, 180, 180);
          outPdf.setFontSize(Math.max(18, Math.min(42, mmW / 6)));
          outPdf.text(watermarkText.trim(), mmW / 2, mmH / 2, {
            align: "center",
            angle: 35,
          });
        }

        if (addPageNumbers) {
          outPdf.setTextColor(60, 60, 60);
          outPdf.setFontSize(10);
          outPdf.text(`Page ${p} of ${pdfDoc.numPages}`, mmW / 2, mmH - 6, {
            align: "center",
          });
        }
      }

      if (outPdf) {
        const baseName = stampFile.name.replace(/\.pdf$/i, "");
        outPdf.save(`${baseName}_edited.pdf`);
        notify("PDF విజయవంతంగా అప్‌డేట్ & డౌన్‌లోడ్ అయింది!");
      }
    } catch (err) {
      console.error("Stamp PDF error:", err);
      notify("PDF ఎడిట్ చేయడంలో లోపం జరిగింది.");
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  const moveItem = <T,>(list: T[], index: number, direction: -1 | 1): T[] => {
    const next = [...list];
    const target = index + direction;
    if (target < 0 || target >= next.length) return next;
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 rounded-2xl p-5 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black tracking-tight">
                ఆల్-ఇన్-వన్ PDF స్టూడియో (All-in-One PDF Studio)
              </h3>
              <p className="text-xs sm:text-sm text-blue-100 mt-0.5">
                PDF కంప్రెస్, మెర్జ్, స్ప్లిట్, ఇమేజ్ టు PDF, PDF టు ఇమేజ్, రొటేట్ &amp; పేజ్ నంబర్లు
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-xl text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            100% బ్రౌజర్-సేఫ్ (ఫైల్స్ సర్వర్‌కు వెళ్లవు)
          </div>
        </div>
      </div>

      {/* Tool Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                  : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40"
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? "text-white" : "text-indigo-600"}`} />
              <span className="text-xs sm:text-sm font-extrabold leading-tight">{tab.label}</span>
              <span className={`text-[11px] leading-tight ${active ? "text-indigo-100" : "text-slate-500"}`}>
                {tab.sub}
              </span>
            </button>
          );
        })}
      </div>

      {/* Processing indicator */}
      {processing && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-sm font-bold">
          <Loader2 className="w-5 h-5 animate-spin shrink-0" />
          <span>{progressText || "ప్రాసెస్ అవుతోంది..."}</span>
        </div>
      )}

      {/* Tab Content */}
      {activeTab === "compress" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-2 sm:p-4">
          <PdfCompressTool />
        </div>
      )}

      {activeTab === "merge" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div
            onClick={() => mergeInputRef.current?.click()}
            className="border-2 border-dashed border-indigo-300 rounded-2xl p-8 text-center bg-indigo-50/40 hover:bg-indigo-50 transition cursor-pointer"
          >
            <UploadCloud className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
            <p className="font-extrabold text-slate-800">
              కలపాలనుకుంటున్న PDF ఫైళ్లను ఎంచుకోండి (2 లేదా అంతకంటే ఎక్కువ)
            </p>
            <p className="text-xs text-slate-500 mt-1">క్లిక్ చేసి బహుళ PDF ఫైళ్లను అప్‌లోడ్ చేయండి</p>
            <input
              ref={mergeInputRef}
              type="file"
              accept="application/pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) {
                  setMergeFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
                }
                e.target.value = "";
              }}
            />
          </div>

          {mergeFiles.length > 0 && (
            <div className="space-y-2">
              {mergeFiles.map((file, idx) => (
                <div
                  key={`${file.name}-${idx}`}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">
                      {idx + 1}. {file.name}
                    </p>
                    <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setMergeFiles((prev) => moveItem(prev, idx, -1))}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 disabled:opacity-40 cursor-pointer"
                      title="పైకి జరపండి"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMergeFiles((prev) => moveItem(prev, idx, 1))}
                      disabled={idx === mergeFiles.length - 1}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 disabled:opacity-40 cursor-pointer"
                      title="కిందకు జరపండి"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMergeFiles((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 cursor-pointer"
                      title="తొలగించండి"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                disabled={processing || mergeFiles.length < 2}
                onClick={handleMergePdfs}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {mergeFiles.length} PDF ఫైళ్లను మెర్జ్ చేసి డౌన్‌లోడ్ చేయండి
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === "split" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div
            onClick={() => splitInputRef.current?.click()}
            className="border-2 border-dashed border-indigo-300 rounded-2xl p-8 text-center bg-indigo-50/40 hover:bg-indigo-50 transition cursor-pointer"
          >
            <Scissors className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
            <p className="font-extrabold text-slate-800">
              {splitFile ? splitFile.name : "పేజీలు వేరు చేయాల్సిన PDF ఫైల్ ఎంచుకోండి"}
            </p>
            {splitTotalPages > 0 && (
              <p className="text-xs font-bold text-indigo-700 mt-1">
                మొత్తం పేజీలు: {splitTotalPages}
              </p>
            )}
            <input
              ref={splitInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handleSplitFileSelect(e.target.files?.[0] || null)}
            />
          </div>

          {splitFile && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  కావాల్సిన పేజీ నంబర్లు (ఉదా: 1-3, 5, 8-10)
                </label>
                <input
                  type="text"
                  value={splitRange}
                  onChange={(e) => setSplitRange(e.target.value)}
                  placeholder="1-3, 5"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                type="button"
                disabled={processing}
                onClick={handleSplitPdf}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                ఎంచుకున్న పేజీలను కొత్త PDF గా డౌన్‌లోడ్ చేయండి
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === "img-to-pdf" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div
            onClick={() => imgInputRef.current?.click()}
            className="border-2 border-dashed border-indigo-300 rounded-2xl p-8 text-center bg-indigo-50/40 hover:bg-indigo-50 transition cursor-pointer"
          >
            <ImageIcon className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
            <p className="font-extrabold text-slate-800">
              JPG / PNG ఇమేజ్‌లను ఎంచుకోండి (బహుళ ఫోటోలు)
            </p>
            <p className="text-xs text-slate-500 mt-1">ప్రతి ఇమేజ్ ఒక A4 పేజీగా PDF లోకి చేరుతుంది</p>
            <input
              ref={imgInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) {
                  setImageFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
                }
                e.target.value = "";
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-extrabold text-slate-700">పేజీ ఓరియంటేషన్:</span>
            {(["portrait", "landscape"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setImgOrientation(mode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  imgOrientation === mode
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                {mode === "portrait" ? "Portrait (నిలువు)" : "Landscape (అడ్డం)"}
              </button>
            ))}
          </div>

          {imageFiles.length > 0 && (
            <div className="space-y-2">
              {imageFiles.map((file, idx) => (
                <div
                  key={`${file.name}-${idx}`}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <span className="text-sm font-bold text-slate-800 truncate">
                    {idx + 1}. {file.name} ({formatFileSize(file.size)})
                  </span>
                  <button
                    type="button"
                    onClick={() => setImageFiles((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                disabled={processing}
                onClick={handleImagesToPdf}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {imageFiles.length} ఫోటోలను PDF గా డౌన్‌లోడ్ చేయండి
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === "pdf-to-img" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div
            onClick={() => pdfToImgInputRef.current?.click()}
            className="border-2 border-dashed border-indigo-300 rounded-2xl p-8 text-center bg-indigo-50/40 hover:bg-indigo-50 transition cursor-pointer"
          >
            <FileImage className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
            <p className="font-extrabold text-slate-800">
              {pdfToImgFile ? pdfToImgFile.name : "ఇమేజ్‌లుగా మార్చాల్సిన PDF ఎంచుకోండి"}
            </p>
            <p className="text-xs text-slate-500 mt-1">అన్ని పేజీలు అధిక నాణ్యత JPG ఫోటోలుగా ZIP లో డౌన్‌లోడ్ అవుతాయి</p>
            <input
              ref={pdfToImgInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => setPdfToImgFile(e.target.files?.[0] || null)}
            />
          </div>

          {pdfToImgFile && (
            <button
              type="button"
              disabled={processing}
              onClick={handlePdfToImages}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              అన్ని పేజీలను ZIP ఇమేజ్‌లుగా డౌన్‌లోడ్ చేయండి
            </button>
          )}
        </div>
      )}

      {activeTab === "stamp" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div
            onClick={() => stampInputRef.current?.click()}
            className="border-2 border-dashed border-indigo-300 rounded-2xl p-8 text-center bg-indigo-50/40 hover:bg-indigo-50 transition cursor-pointer"
          >
            <RotateCw className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
            <p className="font-extrabold text-slate-800">
              {stampFile ? stampFile.name : "రొటేట్ / వాటర్‌మార్క్ / పేజ్ నంబర్ల కోసం PDF ఎంచుకోండి"}
            </p>
            <input
              ref={stampInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => setStampFile(e.target.files?.[0] || null)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                పేజీ రొటేషన్ (Rotation)
              </label>
              <div className="flex flex-wrap gap-2">
                {[0, 90, 180, 270].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => setRotationAngle(deg)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      rotationAngle === deg
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                వాటర్‌మార్క్ టెక్స్ట్ (ఐచ్ఛికం - English Text)
              </label>
              <input
                type="text"
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
                placeholder="ఉదా: GRAM PANCHAYAT COPY"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={addPageNumbers}
              onChange={(e) => setAddPageNumbers(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600"
            />
            ప్రతి పేజీ కింద పేజ్ నంబర్ (Page 1 of N) జతచేయండి
          </label>

          {stampFile && (
            <button
              type="button"
              disabled={processing}
              onClick={handleStampPdf}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              మార్పులు చేసి PDF డౌన్‌లోడ్ చేయండి
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default PdfStudioSuite;
