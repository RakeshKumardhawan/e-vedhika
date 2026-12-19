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
  ArrowLeft,
  ArrowRight,
  Minimize2,
  Lock,
  Unlock,
  LayoutGrid,
  FileSpreadsheet,
  Copy,
  Eye,
  EyeOff,
  RotateCcw,
} from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import { jsPDF } from "jspdf";
import JSZip from "jszip";
import { PdfCompressTool } from "./PdfCompressTool";
import { useSiteLang, tx } from "../utils/i18n";
import {
  downloadBlob,
  mergePdfFilesLossless,
  splitPdfLossless,
  organizePdfLossless,
  protectPdfWithPassword,
  unlockPdfWithPassword,
  extractPdfTextAndTables,
  buildWordDocBlob,
  exportPdfToExcelFile,
  ExtractedPdfResult,
} from "../utils/pdfStudioHelpers";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

type StudioTab =
  | "compress"
  | "merge"
  | "split"
  | "organize"
  | "img-to-pdf"
  | "pdf-to-img"
  | "pdf-convert"
  | "stamp"
  | "protect"
  | "unlock";

interface OrganizePageCard {
  uid: string;
  pageNumber: number;
  thumbUrl: string;
  rotationDeg: number;
  deleted: boolean;
}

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
  const { isEn } = useSiteLang();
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

  // Organize (Reorder / Delete / Rotate Pages) state
  const [orgFile, setOrgFile] = useState<File | null>(null);
  const [orgPages, setOrgPages] = useState<OrganizePageCard[]>([]);
  const orgInputRef = useRef<HTMLInputElement>(null);

  // PDF -> Word / Excel state
  const [convertFile, setConvertFile] = useState<File | null>(null);
  const [extractedResult, setExtractedResult] = useState<ExtractedPdfResult | null>(null);
  const convertInputRef = useRef<HTMLInputElement>(null);

  // Protect PDF state
  const [protectFile, setProtectFile] = useState<File | null>(null);
  const [protectPassword, setProtectPassword] = useState<string>("");
  const [protectConfirm, setProtectConfirm] = useState<string>("");
  const [showProtectPwd, setShowProtectPwd] = useState<boolean>(false);
  const [allowPrinting, setAllowPrinting] = useState<boolean>(true);
  const [allowCopying, setAllowCopying] = useState<boolean>(false);
  const protectInputRef = useRef<HTMLInputElement>(null);

  // Unlock PDF state
  const [unlockFile, setUnlockFile] = useState<File | null>(null);
  const [unlockPassword, setUnlockPassword] = useState<string>("");
  const [showUnlockPwd, setShowUnlockPwd] = useState<boolean>(false);
  const unlockInputRef = useRef<HTMLInputElement>(null);

  const notify = (msg: string) => {
    if (addToast) addToast(msg);
  };

  const tabs: { id: StudioTab; label: string; sub: string; icon: React.ComponentType<any>; isNew?: boolean }[] = [
    { id: "compress", label: isEn ? "Compress PDF" : "PDF కంప్రెస్", sub: isEn ? "Reduce file size" : "సైజ్ తగ్గించండి", icon: Minimize2 },
    { id: "merge", label: isEn ? "Merge PDF" : "PDF మెర్జ్", sub: isEn ? "Combine PDFs" : "ఫైల్స్ కలపండి", icon: Layers },
    { id: "split", label: isEn ? "Split PDF" : "PDF స్ప్లిట్", sub: isEn ? "Extract pages" : "పేజీలు వేరు చేయండి", icon: Scissors },
    { id: "organize", label: isEn ? "Organize Pages" : "పేజీల ఆర్గనైజ్", sub: isEn ? "Reorder / Delete / Rotate" : "Reorder / Delete / Rotate", icon: LayoutGrid, isNew: true },
    { id: "img-to-pdf", label: isEn ? "Image to PDF" : "ఇమేజ్ టు PDF", sub: isEn ? "Photos to PDF" : "ఫోటోల నుండి PDF", icon: ImageIcon },
    { id: "pdf-to-img", label: isEn ? "PDF to Image" : "PDF టు ఇమేజ్", sub: isEn ? "Pages to JPGs" : "పేజీలను ఫోటోలుగా", icon: FileImage },
    { id: "pdf-convert", label: "PDF → Word / Excel", sub: isEn ? "Extract text & tables" : "టెక్స్ట్ & టేబుల్ ఎక్స్‌ట్రాక్ట్", icon: FileSpreadsheet, isNew: true },
    { id: "stamp", label: isEn ? "Rotate / Watermark" : "రొటేట్ / వాటర్‌మార్క్", sub: isEn ? "Page numbers & rotate" : "పేజ్ నంబర్లు & రొటేట్", icon: RotateCw },
    { id: "protect", label: isEn ? "Protect PDF" : "PDF పాస్‌వర్డ్ లాక్", sub: isEn ? "Add Password Lock" : "Protect PDF", icon: Lock, isNew: true },
    { id: "unlock", label: isEn ? "Unlock PDF" : "PDF లాక్ ఓపెన్", sub: isEn ? "Remove Password" : "Unlock PDF", icon: Unlock, isNew: true },
  ];

  // 1. Merge PDFs Handler (Lossless via pdf-lib)
  const handleMergePdfs = async () => {
    if (mergeFiles.length < 2) {
      notify(isEn ? "Please select at least 2 PDF files." : "కనీసం 2 PDF ఫైళ్లను ఎంచుకోండి.");
      return;
    }
    setProcessing(true);
    setProgressText(isEn ? "Merging PDF files..." : "PDF ఫైళ్లను విలీనం చేస్తున్నాము...");
    try {
      const mergedBlob = await mergePdfFilesLossless(mergeFiles, setProgressText);
      downloadBlob(mergedBlob, "E-Vedhika-Merged.pdf");
      notify(isEn ? "PDF files merged successfully!" : "PDF ఫైళ్లు విజయవంతంగా మెర్జ్ అయ్యాయి!");
    } catch (err) {
      console.error("Merge PDF error:", err);
      notify(isEn ? "Error merging PDFs (unlock password-protected files first)." : "PDF మెర్జ్ చేయడంలో సమస్య ఎదురైంది (పాస్‌వర్డ్ లాక్ ఉన్న ఫైల్ ఉంటే ముందు Unlock చేయండి).");
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  // 2. Split PDF Handler (Lossless via pdf-lib)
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
      notify(isEn ? "Error reading PDF." : "PDF చదవడంలో లోపం జరిగింది.");
    }
  };

  const handleSplitPdf = async () => {
    if (!splitFile) return;
    setProcessing(true);
    setProgressText(isEn ? "Extracting selected pages..." : "ఎంచుకున్న పేజీలను వేరు చేస్తున్నాము...");
    try {
      const buffer = await splitFile.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: buffer }).promise;
      const pages = parsePageRange(splitRange, pdfDoc.numPages);
      if (pages.length === 0) {
        notify(isEn ? "Enter valid page numbers (e.g., 1-3, 5)." : "సరైన పేజీ నంబర్లు ఇవ్వండి (ఉదా: 1-3, 5).");
        return;
      }
      const splitBlob = await splitPdfLossless(splitFile, pages);
      const baseName = splitFile.name.replace(/\.pdf$/i, "");
      downloadBlob(splitBlob, `${baseName}_pages_${splitRange.replace(/\s+/g, "")}.pdf`);
      notify(isEn ? `New PDF with ${pages.length} page(s) downloaded!` : `${pages.length} పేజీలతో కొత్త PDF డౌన్‌లోడ్ అయింది!`);
    } catch (err) {
      console.error("Split PDF error:", err);
      notify(isEn ? "Error splitting PDF." : "PDF స్ప్లిట్ చేయడంలో లోపం జరిగింది.");
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  // 3. Images to PDF Handler
  const handleImagesToPdf = async () => {
    if (imageFiles.length === 0) {
      notify(isEn ? "Please select at least one image." : "కనీసం ఒక ఇమేజ్ ఎంచుకోండి.");
      return;
    }
    setProcessing(true);
    setProgressText(isEn ? "Converting images to PDF..." : "ఇమేజ్‌లను PDF గా మారుస్తున్నాము...");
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
        setProgressText(isEn ? `Adding image ${i + 1}/${imageFiles.length}...` : `ఇమేజ్ ${i + 1}/${imageFiles.length} జతచేస్తున్నాము...`);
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
      notify(isEn ? "Images converted to PDF successfully!" : "ఇమేజ్‌లు PDF గా విజయవంతంగా మారాయి!");
    } catch (err) {
      console.error("Images to PDF error:", err);
      notify(isEn ? "Error converting images to PDF." : "ఇమేజ్ నుండి PDF తయారీలో సమస్య ఎదురైంది.");
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  // 4. PDF to Images ZIP Handler
  const handlePdfToImages = async () => {
    if (!pdfToImgFile) return;
    setProcessing(true);
    setProgressText(isEn ? "Converting PDF pages to images..." : "PDF పేజీలను ఇమేజ్‌లుగా మారుస్తున్నాము...");
    try {
      const buffer = await pdfToImgFile.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: buffer }).promise;
      const zip = new JSZip();
      const baseName = pdfToImgFile.name.replace(/\.pdf$/i, "");

      for (let p = 1; p <= pdfDoc.numPages; p++) {
        setProgressText(isEn ? `Exporting page ${p}/${pdfDoc.numPages}...` : `పేజీ ${p}/${pdfDoc.numPages} ఎక్స్‌పోర్ట్ అవుతోంది...`);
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
      notify(isEn ? `${pdfDoc.numPages} page(s) downloaded as ZIP images!` : `${pdfDoc.numPages} పేజీలు ZIP ఇమేజ్‌లుగా డౌన్‌లోడ్ అయ్యాయి!`);
    } catch (err) {
      console.error("PDF to images error:", err);
      notify(isEn ? "Error exporting PDF pages to images." : "PDF నుండి ఇమేజ్ ఎక్స్‌పోర్ట్ చేయడంలో లోపం జరిగింది.");
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  // 5. Rotate / Watermark / Page Numbers Handler
  const handleStampPdf = async () => {
    if (!stampFile) return;
    setProcessing(true);
    setProgressText(isEn ? "Updating PDF pages..." : "PDF పేజీలను అప్‌డేట్ చేస్తున్నాము...");
    try {
      const buffer = await stampFile.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: buffer }).promise;
      let outPdf: jsPDF | null = null;

      for (let p = 1; p <= pdfDoc.numPages; p++) {
        setProgressText(isEn ? `Processing page ${p}/${pdfDoc.numPages}...` : `పేజీ ${p}/${pdfDoc.numPages} ప్రాసెస్ అవుతోంది...`);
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
        notify(isEn ? "PDF updated & downloaded successfully!" : "PDF విజయవంతంగా అప్‌డేట్ & డౌన్‌లోడ్ అయింది!");
      }
    } catch (err) {
      console.error("Stamp PDF error:", err);
      notify(isEn ? "Error editing PDF." : "PDF ఎడిట్ చేయడంలో లోపం జరిగింది.");
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  // 6. Organize (Reorder / Delete / Rotate Pages) Handlers
  const handleOrganizeFileSelect = async (file: File | null) => {
    setOrgFile(file);
    setOrgPages([]);
    if (!file) return;
    setProcessing(true);
    setProgressText(isEn ? "Loading page previews..." : "పేజీ ప్రివ్యూలు లోడ్ అవుతున్నాయి...");
    try {
      const buffer = await file.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: buffer }).promise;
      const cards: OrganizePageCard[] = [];
      for (let p = 1; p <= pdfDoc.numPages; p++) {
        setProgressText(isEn ? `Page preview ${p}/${pdfDoc.numPages}...` : `పేజీ ప్రివ్యూ ${p}/${pdfDoc.numPages}...`);
        const { dataUrl } = await renderPdfPageToDataUrl(pdfDoc, p, 0.35);
        cards.push({
          uid: `pg_${p}_${Date.now()}`,
          pageNumber: p,
          thumbUrl: dataUrl,
          rotationDeg: 0,
          deleted: false,
        });
      }
      setOrgPages(cards);
    } catch (err) {
      console.error("Organize load error:", err);
      notify(isEn ? "Error loading PDF pages." : "PDF పేజీలను లోడ్ చేయడంలో లోపం జరిగింది.");
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  const handleExportOrganizedPdf = async () => {
    if (!orgFile) return;
    const kept = orgPages
      .filter((p) => !p.deleted)
      .map((p) => ({ pageNumber: p.pageNumber, rotationDeg: p.rotationDeg }));
    if (kept.length === 0) {
      notify(isEn ? "Keep at least one page." : "కనీసం ఒక పేజీని అయినా ఉంచండి.");
      return;
    }
    setProcessing(true);
    setProgressText(isEn ? "Preparing new PDF..." : "కొత్త PDF సిద్ధం చేస్తున్నాము...");
    try {
      const blob = await organizePdfLossless(orgFile, kept);
      const baseName = orgFile.name.replace(/\.pdf$/i, "");
      downloadBlob(blob, `${baseName}_organized.pdf`);
      notify(isEn ? `New PDF with ${kept.length} page(s) downloaded!` : `${kept.length} పేజీలతో కొత్త PDF డౌన్‌లోడ్ అయింది!`);
    } catch (err: any) {
      console.error("Organize export error:", err);
      notify(err?.message || (isEn ? "Error saving PDF." : "PDF సేవ్ చేయడంలో లోపం జరిగింది."));
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  // 7. PDF -> Word / Excel Handlers
  const handleConvertFileSelect = async (file: File | null) => {
    setConvertFile(file);
    setExtractedResult(null);
    if (!file) return;
    setProcessing(true);
    setProgressText(isEn ? "Extracting text & tables from PDF..." : "PDF నుండి టెక్స్ట్ మరియు టేబుల్స్ వెలికితీస్తున్నాము...");
    try {
      const res = await extractPdfTextAndTables(file, setProgressText);
      setExtractedResult(res);
      if (!res.fullText.trim()) {
        notify(isEn ? "This PDF appears to be a scanned image (no selectable text). Use 'PDF to Image'." : "ఈ PDF స్కాన్ చేసిన ఇమేజ్ లా ఉంది (Selectable Text లేదు). 'PDF టు ఇమేజ్' ఉపయోగించండి.");
      } else {
        notify(isEn ? `Data extracted from ${res.pages.length} page(s)!` : `${res.pages.length} పేజీల నుండి డేటా విజయవంతంగా చదవబడింది!`);
      }
    } catch (err: any) {
      console.error("PDF extract error:", err);
      notify(isEn ? "Error extracting text from PDF." : "PDF నుండి టెక్స్ట్ చదవడంలో లోపం జరిగింది.");
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  // 8. Protect PDF Handler
  const handleProtectPdf = async () => {
    if (!protectFile) return;
    if (!protectPassword) {
      notify(isEn ? "Please enter a password." : "దయచేసి పాస్‌వర్డ్ ఎంటర్ చేయండి.");
      return;
    }
    if (protectConfirm && protectPassword !== protectConfirm) {
      notify(isEn ? "Passwords do not match." : "రెండు పాస్‌వర్డ్‌లు ఒకేలా ఉండాలి.");
      return;
    }
    setProcessing(true);
    setProgressText(isEn ? "Adding password encryption to PDF..." : "PDF పై పాస్‌వర్డ్ ఎన్క్రిప్షన్ జతచేస్తున్నాము...");
    try {
      const blob = await protectPdfWithPassword(protectFile, {
        userPassword: protectPassword,
        allowPrinting,
        allowCopying,
      });
      const baseName = protectFile.name.replace(/\.pdf$/i, "");
      downloadBlob(blob, `${baseName}_protected.pdf`);
      notify(isEn ? "Password-protected PDF downloaded!" : "పాస్‌వర్డ్ రక్షణతో PDF డౌన్‌లోడ్ అయింది!");
    } catch (err: any) {
      console.error("Protect PDF error:", err);
      notify(err?.message || (isEn ? "Error locking PDF." : "PDF లాక్ చేయడంలో లోపం జరిగింది."));
    } finally {
      setProcessing(false);
      setProgressText("");
    }
  };

  // 9. Unlock PDF Handler
  const handleUnlockPdf = async () => {
    if (!unlockFile) return;
    if (!unlockPassword) {
      notify(isEn ? "Enter the current PDF password." : "ప్రస్తుత PDF పాస్‌వర్డ్ ఎంటర్ చేయండి.");
      return;
    }
    setProcessing(true);
    setProgressText(isEn ? "Removing password and creating unlocked PDF..." : "పాస్‌వర్డ్ తొలగించి కొత్త PDF తయారు చేస్తున్నాము...");
    try {
      const blob = await unlockPdfWithPassword(unlockFile, unlockPassword, setProgressText);
      const baseName = unlockFile.name.replace(/\.pdf$/i, "");
      downloadBlob(blob, `${baseName}_unlocked.pdf`);
      notify(isEn ? "Unlocked PDF downloaded successfully!" : "పాస్‌వర్డ్ లేని PDF విజయవంతంగా డౌన్‌లోడ్ అయింది!");
    } catch (err: any) {
      console.error("Unlock PDF error:", err);
      notify(err?.message || (isEn ? "Incorrect password or error unlocking file." : "పాస్‌వర్డ్ తప్పు లేదా ఫైల్ అన్‌లాక్ చేయడంలో లోపం."));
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
                {tx(isEn, "10-in-1 All-in-One PDF Studio", "10-in-1 ఆల్-ఇన్-వన్ PDF స్టూడియో (All-in-One PDF Studio)")}
              </h3>
              <p className="text-xs sm:text-sm text-blue-100 mt-0.5">
                {tx(isEn, "Compress, Merge, Split, Organize Pages, PDF → Word / Excel, Password Lock & Unlock", "కంప్రెస్, మెర్జ్, స్ప్లిట్, పేజీల ఆర్గనైజ్, PDF → Word / Excel, పాస్‌వర్డ్ లాక్ & అన్‌లాక్")}
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-xl text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            {tx(isEn, "100% Browser-Safe (Files stay on your device)", "100% బ్రౌజర్-సేఫ్ (ఫైల్స్ సర్వర్‌కు వెళ్లవు)")}
          </div>
        </div>
      </div>

      {/* Tool Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                  : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40"
              }`}
            >
              {tab.isNew && (
                <span
                  className={`absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                    active ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  NEW
                </span>
              )}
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
          <span>{progressText || (isEn ? "Processing..." : "ప్రాసెస్ అవుతోంది...")}</span>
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
              {tx(isEn, "Select PDF files to merge (2 or more)", "కలపాలనుకుంటున్న PDF ఫైళ్లను ఎంచుకోండి (2 లేదా అంతకంటే ఎక్కువ)")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {tx(isEn, "Click to upload multiple PDF files", "క్లిక్ చేసి బహుళ PDF ఫైళ్లను అప్‌లోడ్ చేయండి")}
            </p>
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
                      title={isEn ? "Move up" : "పైకి జరపండి"}
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMergeFiles((prev) => moveItem(prev, idx, 1))}
                      disabled={idx === mergeFiles.length - 1}
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 disabled:opacity-40 cursor-pointer"
                      title={isEn ? "Move down" : "కిందకు జరపండి"}
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMergeFiles((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 cursor-pointer"
                      title={isEn ? "Remove" : "తొలగించండి"}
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
                {isEn ? `Merge & Download ${mergeFiles.length} PDF Files` : `${mergeFiles.length} PDF ఫైళ్లను మెర్జ్ చేసి డౌన్‌లోడ్ చేయండి`}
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
              {splitFile ? splitFile.name : (isEn ? "Select PDF file to split pages" : "పేజీలు వేరు చేయాల్సిన PDF ఫైల్ ఎంచుకోండి")}
            </p>
            {splitTotalPages > 0 && (
              <p className="text-xs font-bold text-indigo-700 mt-1">
                {tx(isEn, "Total pages:", "మొత్తం పేజీలు:")} {splitTotalPages}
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
                  {tx(isEn, "Desired Page Numbers (e.g., 1-3, 5, 8-10)", "కావాల్సిన పేజీ నంబర్లు (ఉదా: 1-3, 5, 8-10)")}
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
                {tx(isEn, "Download Selected Pages as New PDF", "ఎంచుకున్న పేజీలను కొత్త PDF గా డౌన్‌లోడ్ చేయండి")}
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
              {tx(isEn, "Select JPG / PNG Images (Multiple Photos)", "JPG / PNG ఇమేజ్‌లను ఎంచుకోండి (బహుళ ఫోటోలు)")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {tx(isEn, "Each image is placed as an A4 page inside the PDF", "ప్రతి ఇమేజ్ ఒక A4 పేజీగా PDF లోకి చేరుతుంది")}
            </p>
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
            <span className="text-xs font-extrabold text-slate-700">
              {tx(isEn, "Page Orientation:", "పేజీ ఓరియంటేషన్:")}
            </span>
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
                {mode === "portrait" ? tx(isEn, "Portrait", "Portrait (నిలువు)") : tx(isEn, "Landscape", "Landscape (అడ్డం)")}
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
                {isEn ? `Download ${imageFiles.length} Image(s) as PDF` : `${imageFiles.length} ఫోటోలను PDF గా డౌన్‌లోడ్ చేయండి`}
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
              {pdfToImgFile ? pdfToImgFile.name : (isEn ? "Select PDF to convert to images" : "ఇమేజ్‌లుగా మార్చాల్సిన PDF ఎంచుకోండి")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {tx(isEn, "All pages will be exported as high-quality JPG photos in a ZIP file", "అన్ని పేజీలు అధిక నాణ్యత JPG ఫోటోలుగా ZIP లో డౌన్‌లోడ్ అవుతాయి")}
            </p>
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
              {tx(isEn, "Download All Pages as ZIP Images", "అన్ని పేజీలను ZIP ఇమేజ్‌లుగా డౌన్‌లోడ్ చేయండి")}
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
              {stampFile ? stampFile.name : (isEn ? "Select PDF to Rotate / Watermark / Number Pages" : "రొటేట్ / వాటర్‌మార్క్ / పేజ్ నంబర్ల కోసం PDF ఎంచుకోండి")}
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
                {tx(isEn, "Page Rotation", "పేజీ రొటేషన్ (Rotation)")}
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
                {tx(isEn, "Watermark Text (Optional - English Text)", "వాటర్‌మార్క్ టెక్స్ట్ (ఐచ్ఛికం - English Text)")}
              </label>
              <input
                type="text"
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
                placeholder={isEn ? "e.g., GRAM PANCHAYAT COPY" : "ఉదా: GRAM PANCHAYAT COPY"}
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
            {tx(isEn, "Add page numbers at the bottom of each page (Page 1 of N)", "ప్రతి పేజీ కింద పేజ్ నంబర్ (Page 1 of N) జతచేయండి")}
          </label>

          {stampFile && (
            <button
              type="button"
              disabled={processing}
              onClick={handleStampPdf}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {tx(isEn, "Apply Changes & Download PDF", "మార్పులు చేసి PDF డౌన్‌లోడ్ చేయండి")}
            </button>
          )}
        </div>
      )}

      {/* TAB: ORGANIZE (REORDER / DELETE / ROTATE PAGES) */}
      {activeTab === "organize" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div
            onClick={() => orgInputRef.current?.click()}
            className="border-2 border-dashed border-indigo-300 rounded-2xl p-8 text-center bg-indigo-50/40 hover:bg-indigo-50 transition cursor-pointer"
          >
            <LayoutGrid className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
            <p className="font-extrabold text-slate-800">
              {orgFile ? orgFile.name : (isEn ? "Select PDF to Reorder / Delete / Rotate Pages" : "పేజీలు మార్చడం / తొలగించడం / రొటేట్ కోసం PDF ఎంచుకోండి")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {tx(isEn, "Reorder pages or remove unwanted pages (Lossless Quality)", "పేజీ క్రమాన్ని మార్చండి, అనవసరమైన పేజీలను తీసివేయండి (Lossless Quality)")}
            </p>
            <input
              ref={orgInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                handleOrganizeFileSelect(e.target.files?.[0] || null);
                e.target.value = "";
              }}
            />
          </div>

          {orgPages.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600">
                <span>
                  {tx(isEn, "Remaining pages:", "మిగిలిన పేజీలు:")} <strong className="text-indigo-700">{orgPages.filter((p) => !p.deleted).length}</strong> / {orgPages.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setOrgPages((prev) =>
                      [...prev]
                        .sort((a, b) => a.pageNumber - b.pageNumber)
                        .map((p) => ({ ...p, rotationDeg: 0, deleted: false }))
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Order
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {orgPages.map((pg, idx) => (
                  <div
                    key={pg.uid}
                    className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 transition-all ${
                      pg.deleted
                        ? "bg-rose-50/70 border-rose-200 opacity-60"
                        : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-black text-slate-700">
                      <span>#{idx + 1} (Pg {pg.pageNumber})</span>
                      {pg.rotationDeg !== 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[9px]">
                          {pg.rotationDeg}°
                        </span>
                      )}
                    </div>
                    <div className="bg-white rounded-lg border border-slate-200 h-36 flex items-center justify-center overflow-hidden p-1">
                      <img
                        src={pg.thumbUrl}
                        alt={`Page ${pg.pageNumber}`}
                        style={{ transform: `rotate(${pg.rotationDeg}deg)` }}
                        className="max-h-full max-w-full object-contain transition-transform"
                      />
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => setOrgPages((prev) => moveItem(prev, idx, -1))}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 disabled:opacity-40 flex justify-center cursor-pointer"
                        title={isEn ? "Move left" : "ఎడమకు"}
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orgPages.length - 1}
                        onClick={() => setOrgPages((prev) => moveItem(prev, idx, 1))}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 disabled:opacity-40 flex justify-center cursor-pointer"
                        title={isEn ? "Move right" : "కుడికి"}
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setOrgPages((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, rotationDeg: (item.rotationDeg + 90) % 360 } : item
                            )
                          )
                        }
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-indigo-700 flex justify-center cursor-pointer"
                        title={isEn ? "Rotate 90°" : "90° రొటేట్"}
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setOrgPages((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, deleted: !item.deleted } : item))
                          )
                        }
                        className={`p-1.5 rounded-lg border flex justify-center cursor-pointer ${
                          pg.deleted
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : "bg-rose-50 border-rose-200 text-rose-600"
                        }`}
                        title={pg.deleted ? (isEn ? "Restore" : "తిరిగి ఉంచండి") : (isEn ? "Delete" : "తొలగించండి")}
                      >
                        {pg.deleted ? <RotateCcw className="w-3.5 h-3.5" /> : <Trash2 className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={processing || orgPages.every((p) => p.deleted)}
                onClick={handleExportOrganizedPdf}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {isEn ? `Download Updated PDF (${orgPages.filter((p) => !p.deleted).length} pages)` : `మార్పులతో కొత్త PDF డౌన్‌లోడ్ చేయండి (${orgPages.filter((p) => !p.deleted).length} పేజీలు)`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB: PDF -> WORD / EXCEL / TEXT */}
      {activeTab === "pdf-convert" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div
            onClick={() => convertInputRef.current?.click()}
            className="border-2 border-dashed border-indigo-300 rounded-2xl p-8 text-center bg-indigo-50/40 hover:bg-indigo-50 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
            <p className="font-extrabold text-slate-800">
              {convertFile ? convertFile.name : (isEn ? "Select PDF to Convert to Word (.doc) / Excel (.xlsx)" : "Word (.doc) / Excel (.xlsx) గా మార్చాల్సిన PDF ఎంచుకోండి")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {tx(isEn, "Instantly exports text and table data from PDF to Word and Excel", "PDF లోని టెక్స్ట్ & టేబుల్ డేటాను వెంటనే Word మరియు Excel లోకి ఎక్స్‌పోర్ట్ చేస్తుంది")}
            </p>
            <input
              ref={convertInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                handleConvertFileSelect(e.target.files?.[0] || null);
                e.target.value = "";
              }}
            />
          </div>

          {extractedResult && convertFile && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const base = convertFile.name.replace(/\.pdf$/i, "");
                    const wordBlob = buildWordDocBlob(extractedResult, base);
                    downloadBlob(wordBlob, `${base}.doc`);
                    notify(isEn ? "Word document (.doc) downloaded!" : "Word డాక్యుమెంట్ (.doc) డౌన్‌లోడ్ అయింది!");
                  }}
                  className="py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <FileText className="w-4 h-4" />
                  {tx(isEn, "Download as Word (.doc)", "Word గా డౌన్‌లోడ్ (.doc)")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const base = convertFile.name.replace(/\.pdf$/i, "");
                    exportPdfToExcelFile(extractedResult, base);
                    notify(isEn ? "Excel file (.xlsx) downloaded!" : "Excel ఫైల్ (.xlsx) డౌన్‌లోడ్ అయింది!");
                  }}
                  className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  {tx(isEn, "Download as Excel (.xlsx)", "Excel గా డౌన్‌లోడ్ (.xlsx)")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(extractedResult.fullText);
                    notify(isEn ? "PDF text copied!" : "PDF టెక్స్ట్ కాపీ చేయబడింది!");
                  }}
                  className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <Copy className="w-4 h-4" />
                  {tx(isEn, "Copy All Text", "మొత్తం టెక్స్ట్ కాపీ చేయండి")}
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
                  <span>{isEn ? `Extracted Preview (${extractedResult.pages.length} pages)` : `Extracted Preview (${extractedResult.pages.length} పేజీలు)`}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const base = convertFile.name.replace(/\.pdf$/i, "");
                      downloadBlob(new Blob([extractedResult.fullText], { type: "text/plain;charset=utf-8" }), `${base}.txt`);
                    }}
                    className="text-indigo-600 hover:underline cursor-pointer"
                  >
                    Save .txt
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={8}
                  value={
                    extractedResult.fullText.trim()
                      ? extractedResult.fullText
                      : (isEn ? "No selectable text found in this PDF (it may be a scanned image PDF)." : "ఈ PDF లో selectable text కనిపించలేదు (ఇది స్కాన్ చేసిన ఇమేజ్ PDF కావచ్చు).")
                  }
                  className="w-full mb-0 p-3 rounded-lg border border-slate-200 bg-white text-xs font-mono text-slate-800 leading-relaxed"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: PROTECT PDF (PASSWORD LOCK) */}
      {activeTab === "protect" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div
            onClick={() => protectInputRef.current?.click()}
            className="border-2 border-dashed border-indigo-300 rounded-2xl p-8 text-center bg-indigo-50/40 hover:bg-indigo-50 transition cursor-pointer"
          >
            <Lock className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
            <p className="font-extrabold text-slate-800">
              {protectFile ? protectFile.name : (isEn ? "Select PDF to Add Password Lock" : "పాస్‌వర్డ్ లాక్ వేయాల్సిన PDF ఎంచుకోండి")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {tx(isEn, "Secures your file with 128-bit encryption (100% browser-side)", "128-bit ఎన్క్రిప్షన్ ద్వారా మీ ఫైల్‌కు సురక్షిత పాస్‌వర్డ్ సెట్ చేస్తుంది (100% బ్రౌజర్-సైడ్)")}
            </p>
            <input
              ref={protectInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                setProtectFile(e.target.files?.[0] || null);
                e.target.value = "";
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                {tx(isEn, "New Password (Open Password)", "కొత్త పాస్‌వర్డ్ (Open Password)")}
              </label>
              <div className="relative">
                <input
                  type={showProtectPwd ? "text" : "password"}
                  value={protectPassword}
                  onChange={(e) => setProtectPassword(e.target.value)}
                  placeholder={isEn ? "Enter password" : "పాస్‌వర్డ్ ఎంటర్ చేయండి"}
                  className="w-full mb-0 px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowProtectPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showProtectPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                {tx(isEn, "Confirm Password", "పాస్‌వర్డ్ నిర్ధారించండి (Confirm Password)")}
              </label>
              <input
                type={showProtectPwd ? "text" : "password"}
                value={protectConfirm}
                onChange={(e) => setProtectConfirm(e.target.value)}
                placeholder={isEn ? "Re-enter password" : "మళ్ళీ పాస్‌వర్డ్ ఎంటర్ చేయండి"}
                className="w-full mb-0 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-1">
            <label className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={allowPrinting}
                onChange={(e) => setAllowPrinting(e.target.checked)}
                className="w-4 h-4 mb-0 rounded text-indigo-600"
              />
              {tx(isEn, "Allow Printing", "ప్రింటింగ్ అనుమతించండి (Allow Printing)")}
            </label>
            <label className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={allowCopying}
                onChange={(e) => setAllowCopying(e.target.checked)}
                className="w-4 h-4 mb-0 rounded text-indigo-600"
              />
              {tx(isEn, "Allow Copying Text", "టెక్స్ట్ కాపీ అనుమతించండి (Allow Copying)")}
            </label>
          </div>

          {protectFile && (
            <button
              type="button"
              disabled={processing || !protectPassword}
              onClick={handleProtectPdf}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {tx(isEn, "Protect & Download PDF", "పాస్‌వర్డ్ లాక్ వేసి PDF డౌన్‌లోడ్ చేయండి")}
            </button>
          )}
        </div>
      )}

      {/* TAB: UNLOCK PDF */}
      {activeTab === "unlock" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div
            onClick={() => unlockInputRef.current?.click()}
            className="border-2 border-dashed border-indigo-300 rounded-2xl p-8 text-center bg-indigo-50/40 hover:bg-indigo-50 transition cursor-pointer"
          >
            <Unlock className="w-10 h-10 text-indigo-600 mx-auto mb-2" />
            <p className="font-extrabold text-slate-800">
              {unlockFile ? unlockFile.name : (isEn ? "Select Password-Protected PDF to Unlock" : "పాస్‌వర్డ్ తొలగించాల్సిన PDF ఎంచుకోండి")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {tx(isEn, "Enter your current password to permanently save an unlocked PDF", "మీ దగ్గర ఉన్న సరైన పాస్‌వర్డ్ ఇచ్చి శాశ్వతంగా పాస్‌వర్డ్ లేని PDF గా మార్చుకోండి")}
            </p>
            <input
              ref={unlockInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                setUnlockFile(e.target.files?.[0] || null);
                e.target.value = "";
              }}
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
              {tx(isEn, "Current PDF Password", "ప్రస్తుత PDF పాస్‌వర్డ్ (Current PDF Password)")}
            </label>
            <div className="relative">
              <input
                type={showUnlockPwd ? "text" : "password"}
                value={unlockPassword}
                onChange={(e) => setUnlockPassword(e.target.value)}
                placeholder={isEn ? "Enter password to open PDF" : "PDF ఓపెన్ చేయడానికి పాస్‌వర్డ్ ఇవ్వండి"}
                className="w-full mb-0 px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowUnlockPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showUnlockPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {unlockFile && (
            <button
              type="button"
              disabled={processing || !unlockPassword}
              onClick={handleUnlockPdf}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              {tx(isEn, "Remove Lock & Download PDF", "లాక్ తొలగించి PDF డౌన్‌లోడ్ చేయండి")}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default PdfStudioSuite;
