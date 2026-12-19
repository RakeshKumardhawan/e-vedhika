import { PDFDocument, degrees } from "pdf-lib";
import { encryptPDF, AlreadyEncryptedError } from "@pdfsmaller/pdf-encrypt-lite";
import * as pdfjsLib from "pdfjs-dist";
import { jsPDF } from "jspdf";
import XLSX from "xlsx-js-style";
import { getSiteLang } from "./i18n";

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

/** Merge multiple PDF files without rasterizing selectable text. */
export async function mergePdfFilesLossless(
  files: File[],
  onProgress?: (msg: string) => void
): Promise<Blob> {
  const merged = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    onProgress?.(getSiteLang() === "te" ? `ఫైల్ ${i + 1}/${files.length} కలుపుతున్నాము: ${files[i].name}...` : `Merging file ${i + 1}/${files.length}: ${files[i].name}...`);
    const bytes = new Uint8Array(await files[i].arrayBuffer());
    const src = await PDFDocument.load(bytes);
    const copied = await merged.copyPages(src, src.getPageIndices());
    copied.forEach((p) => merged.addPage(p));
  }
  const out = await merged.save();
  return new Blob([out], { type: "application/pdf" });
}

/** Extract selected 1-based page numbers without rasterizing text. */
export async function splitPdfLossless(
  file: File,
  pages1Based: number[]
): Promise<Blob> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const src = await PDFDocument.load(bytes);
  const outDoc = await PDFDocument.create();
  const indices = pages1Based.map((p) => p - 1).filter((idx) => idx >= 0 && idx < src.getPageCount());
  const copied = await outDoc.copyPages(src, indices);
  copied.forEach((p) => outDoc.addPage(p));
  const out = await outDoc.save();
  return new Blob([out], { type: "application/pdf" });
}

export interface OrganizePageSpec {
  pageNumber: number; // 1-based original page number
  rotationDeg: number; // additive clockwise rotation (0, 90, 180, 270)
}

/** Reorder, rotate, and keep only retained pages losslessly. */
export async function organizePdfLossless(
  file: File,
  keptPages: OrganizePageSpec[]
): Promise<Blob> {
  if (keptPages.length === 0) {
    throw new Error(getSiteLang() === "te" ? "కనీసం ఒక పేజీని అయినా ఉంచాలి." : "Keep at least one page.");
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const src = await PDFDocument.load(bytes);
  const outDoc = await PDFDocument.create();
  const indices = keptPages.map((p) => p.pageNumber - 1);
  const copied = await outDoc.copyPages(src, indices);

  copied.forEach((page, idx) => {
    const delta = keptPages[idx].rotationDeg;
    if (delta !== 0) {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + delta) % 360));
    }
    outDoc.addPage(page);
  });

  const out = await outDoc.save();
  return new Blob([out], { type: "application/pdf" });
}

export interface ProtectPdfOptions {
  userPassword: string;
  ownerPassword?: string;
  allowPrinting?: boolean;
  allowCopying?: boolean;
}

/** Encrypt PDF with RC4 128-bit password protection directly in the browser. */
export async function protectPdfWithPassword(
  file: File,
  options: ProtectPdfOptions
): Promise<Blob> {
  const pwd = options.userPassword;
  if (!pwd) {
    throw new Error(getSiteLang() === "te" ? "దయచేసి పాస్‌వర్డ్ ఎంటర్ చేయండి." : "Please enter a password.");
  }
  const rawBytes = new Uint8Array(await file.arrayBuffer());

  try {
    const encrypted = await encryptPDF(rawBytes, pwd, {
      ownerPassword: options.ownerPassword || pwd,
      allowPrinting: options.allowPrinting ?? true,
      allowCopying: options.allowCopying ?? false,
      allowModifying: false,
      allowExtraction: options.allowCopying ?? false,
      allowHighQualityPrint: options.allowPrinting ?? true,
    });
    return new Blob([encrypted], { type: "application/pdf" });
  } catch (err: any) {
    if (err instanceof AlreadyEncryptedError || err?.code === "ALREADY_ENCRYPTED") {
      throw new Error(getSiteLang() === "te" ? "ఈ PDF పై ఇప్పటికే పాస్‌వర్డ్ లాక్ ఉంది. ముందు Unlock PDF ట్యాబ్ లో ఓపెన్ చేయండి." : "This PDF is already password-protected. Unlock it in the Unlock PDF tab first.");
    }
    throw err;
  }
}

/** Open a password-protected PDF using the supplied password and output an unlocked PDF. */
export async function unlockPdfWithPassword(
  file: File,
  password: string,
  onProgress?: (msg: string) => void
): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  let pdfDoc: any;
  try {
    pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer, password }).promise;
  } catch (err: any) {
    if (err?.name === "PasswordException") {
      throw new Error(getSiteLang() === "te" ? "పాస్‌వర్డ్ తప్పు లేదా అవసరం — దయచేసి సరైన పాస్‌వర్డ్ ఎంటర్ చేయండి." : "Incorrect or missing password — please enter the correct PDF password.");
    }
    throw err;
  }

  let outPdf: jsPDF | null = null;
  for (let p = 1; p <= pdfDoc.numPages; p++) {
    onProgress?.(getSiteLang() === "te" ? `పేజీ ${p}/${pdfDoc.numPages} అన్‌లాక్ అవుతోంది...` : `Unlocking page ${p}/${pdfDoc.numPages}...`);
    const page = await pdfDoc.getPage(p);
    const viewport = page.getViewport({ scale: 1.8 });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;
    }
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    const orientation = viewport.width > viewport.height ? "l" : "p";
    const mmW = (viewport.width * 25.4) / 144;
    const mmH = (viewport.height * 25.4) / 144;
    if (!outPdf) {
      outPdf = new jsPDF({ orientation, unit: "mm", format: [mmW, mmH] });
    } else {
      outPdf.addPage([mmW, mmH], orientation);
    }
    outPdf.addImage(dataUrl, "JPEG", 0, 0, mmW, mmH);
  }

  if (!outPdf) {
    throw new Error(getSiteLang() === "te" ? "PDF లో పేజీలు కనిపించలేదు." : "No pages found in PDF.");
  }
  return outPdf.output("blob");
}

export interface ExtractedPdfPage {
  pageNum: number;
  lines: string[];
  rows: string[][];
}

export interface ExtractedPdfResult {
  pages: ExtractedPdfPage[];
  fullText: string;
}

interface PositionedTextItem {
  str: string;
  x: number;
  y: number;
  endX: number;
}

/** Extract positioned text lines and column rows from every page via pdfjs-dist. */
export async function extractPdfTextAndTables(
  file: File,
  onProgress?: (msg: string) => void
): Promise<ExtractedPdfResult> {
  const buffer = await file.arrayBuffer();
  const pdfDoc = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pages: ExtractedPdfPage[] = [];

  for (let p = 1; p <= pdfDoc.numPages; p++) {
    onProgress?.(getSiteLang() === "te" ? `పేజీ ${p}/${pdfDoc.numPages} టెక్స్ట్ చదువుతున్నాము...` : `Reading text on page ${p}/${pdfDoc.numPages}...`);
    const page = await pdfDoc.getPage(p);
    const content = await page.getTextContent();

    const items: PositionedTextItem[] = [];
    for (const raw of content.items as any[]) {
      const str = String(raw.str || "").trim();
      if (!str) continue;
      const x = Number(raw.transform?.[4] || 0);
      const y = Number(raw.transform?.[5] || 0);
      const w = Number(raw.width || str.length * 4);
      items.push({ str, x, y, endX: x + w });
    }

    // Group text items into horizontal lines (higher Y is higher on page)
    items.sort((a, b) => (Math.abs(b.y - a.y) > 4 ? b.y - a.y : a.x - b.x));

    const lineGroups: PositionedTextItem[][] = [];
    for (const item of items) {
      const lastGroup = lineGroups[lineGroups.length - 1];
      if (lastGroup && Math.abs(lastGroup[0].y - item.y) <= 4.5) {
        lastGroup.push(item);
      } else {
        lineGroups.push([item]);
      }
    }

    const lines: string[] = [];
    const rows: string[][] = [];

    for (const grp of lineGroups) {
      grp.sort((a, b) => a.x - b.x);
      const cols: string[] = [];
      let currentCol = "";
      let prevEndX = grp[0].x;

      for (const item of grp) {
        const gap = item.x - prevEndX;
        if (currentCol && gap > 18) {
          cols.push(currentCol.trim());
          currentCol = item.str;
        } else {
          currentCol = currentCol ? `${currentCol} ${item.str}` : item.str;
        }
        prevEndX = Math.max(prevEndX, item.endX);
      }
      if (currentCol.trim()) cols.push(currentCol.trim());

      const joinedLine = cols.join("  ");
      if (joinedLine.trim()) {
        lines.push(joinedLine);
        rows.push(cols);
      }
    }

    pages.push({ pageNum: p, lines, rows });
  }

  const fullText = pages
    .map((pg) => `--- Page ${pg.pageNum} ---\n${pg.lines.join("\n")}`)
    .join("\n\n");

  return { pages, fullText };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Generate a clean UTF-8 Word (.doc) document preserving page sections and paragraphs. */
export function buildWordDocBlob(result: ExtractedPdfResult, title: string): Blob {
  const sectionsHtml = result.pages
    .map((pg) => {
      const paragraphs = pg.lines
        .map((line) => `<p style="margin:0 0 6pt 0;font-size:11pt;line-height:1.45;">${escapeHtml(line)}</p>`)
        .join("");
      return `<div style="page-break-after:always;"><p style="font-size:9pt;color:#64748b;margin-bottom:6pt;">Page ${pg.pageNum}</p>${paragraphs}</div>`;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${escapeHtml(title)}</title></head>
<body style="font-family:Calibri,Arial,'Noto Sans Telugu',sans-serif;color:#111827;">
${sectionsHtml}
</body></html>`;

  return new Blob(["\ufeff", html], { type: "application/msword" });
}

/** Export extracted table/text rows into a multi-sheet .xlsx workbook. */
export function exportPdfToExcelFile(result: ExtractedPdfResult, baseName: string): void {
  const wb = XLSX.utils.book_new();
  const combinedRows: string[][] = [];

  result.pages.forEach((pg) => {
    const sheetRows = pg.rows.length > 0 ? pg.rows : [["(No selectable text found on this page)"]];
    const ws = XLSX.utils.aoa_to_sheet(sheetRows);
    XLSX.utils.book_append_sheet(wb, ws, `Page_${pg.pageNum}`.slice(0, 31));
    combinedRows.push([`--- Page ${pg.pageNum} ---`], ...sheetRows, []);
  });

  const summaryWs = XLSX.utils.aoa_to_sheet(
    combinedRows.length > 0 ? combinedRows : [["No selectable text extracted"]]
  );
  XLSX.utils.book_append_sheet(wb, summaryWs, "All_Pages");
  XLSX.writeFile(wb, `${baseName}_extracted.xlsx`);
}
