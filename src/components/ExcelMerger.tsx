import React, { useState } from "react";
import { FileSpreadsheet, FileUp, Download, Loader2, AlertTriangle, CheckCircle } from "lucide-react";
import XLSX from "xlsx-js-style";
import { useSiteLang, tx } from "../utils/i18n";

export function ExcelMerger({ user, addToast }: { user: any; addToast: (s: string) => void }) {
  const { isEn } = useSiteLang();
  const [files, setFiles] = useState<File[]>([]);
  const [isMerging, setIsMerging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [mergedDataSummary, setMergedDataSummary] = useState<{ totalRows: number, totalCols: number } | null>(null);

  const defaultDate = new Date().toLocaleDateString('en-IN').replace(/\//g, "-");
  const [stage, setStage] = useState("BASEMENT LEVEL");
  const [district, setDistrict] = useState("Mancherial");
  const [mandal, setMandal] = useState("Bheemini");
  const [reportDate, setReportDate] = useState(defaultDate);

  const reportTitle = `${stage.toUpperCase()} COLLECTOR APPROVED APPLICANTS LIST as on ${reportDate}`;
  const reportSubtitle = `District: ${district} Mandal: ${mandal}`;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setFiles(newFiles);
      setError(null);
      setSuccess(null);
      setMergedDataSummary(null);

      try {
        const file = newFiles[0];
        const dataBuffer = await file.arrayBuffer();
        const workbook = XLSX.read(dataBuffer, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        
        // Reading as string array to find the first data row reliably or parse keys
        const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: "" });
        
        if (rows.length > 0) {
          const firstRow = rows[0];
          // Try to find the keys dynamically
          const keys = Object.keys(firstRow);
          const distKey = keys.find(k => k.toLowerCase().includes("district"));
          const mandalKey = keys.find(k => k.toLowerCase().includes("mandal"));
          
          if (distKey && firstRow[distKey]) setDistrict(firstRow[distKey]);
          if (mandalKey && firstRow[mandalKey]) setMandal(firstRow[mandalKey]);

          // Extract Date from headers, values, or filename
          let foundDate = null;
          const dateRegex = /\b(\d{1,2}[-./]\d{1,2}[-./]\d{4})\b/;
          
          const keysString = keys.join(" ");
          let match = keysString.match(dateRegex);
          if (match) foundDate = match[1];

          if (!foundDate) {
            const valuesString = Object.values(firstRow).join(" ");
            match = valuesString.match(dateRegex);
            if (match) foundDate = match[1];
          }

          if (!foundDate) {
            match = file.name.match(dateRegex);
            if (match) foundDate = match[1];
          }

          if (foundDate) {
            setReportDate(foundDate.replace(/\//g, "-").replace(/\./g, "-"));
          }
        }
      } catch (err) {
        console.error("Error parsing file for district/mandal/date", err);
      }
    }
  };

  const handleMergeAndDownload = async () => {
    if (files.length < 2) {
      setError(tx(isEn, "Please select at least 2 files.", "కనీసం 2 ఫైల్స్ ని ఎంచుకోండి. (Please select at least 2 files)"));
      return;
    }

    setIsMerging(true);
    setError(null);
    setSuccess(null);

    try {
      let allRows: any[] = [];
      let allKeys = new Set<string>();

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const dataBuffer = await file.arrayBuffer();
        const workbook = XLSX.read(dataBuffer, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        
        const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: "" }); // defval ensures missing cells are empty strings
        rows.forEach(row => {
          Object.keys(row).forEach(key => allKeys.add(key));
          allRows.push(row);
        });
      }

      if (allRows.length === 0) {
        throw new Error(tx(isEn, "No data found in the selected files.", "ఎంచుకున్న ఫైల్స్ లో ఎలాంటి డేటా లేదు. (No data found in selected files)"));
      }

      // Ensure all columns are captured by providing the explicit header array
      const header = Array.from(allKeys);
      
      // Export as a new Excel file with headers
      const ws = XLSX.utils.aoa_to_sheet([
        [reportTitle],
        [reportSubtitle],
        header
      ]);

      XLSX.utils.sheet_add_json(ws, allRows, { origin: "A4", skipHeader: true });

      // Merge cells for A1 and A2 to cover the total number of columns
      if (!ws["!merges"]) ws["!merges"] = [];
      const colCount = Math.max(0, header.length - 1);
      ws["!merges"].push({ s: { r: 0, c: 0 }, e: { r: 0, c: colCount } });
      ws["!merges"].push({ s: { r: 1, c: 0 }, e: { r: 1, c: colCount } });

      // Apply Excel formatting and styles
      const range = XLSX.utils.decode_range(ws["!ref"] || "A1");
      for (let R = range.s.r; R <= range.e.r; ++R) {
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
          if (!ws[cellAddress]) {
            ws[cellAddress] = { t: "s", v: "" };
          }

          let style: any = {
            alignment: { vertical: "center", wrapText: true }
          };

          if (R === 0 || R === 1) {
            style.border = {
              top: { style: "thin", color: { auto: 1 } },
              bottom: { style: "thin", color: { auto: 1 } },
              left: { style: "thin", color: { auto: 1 } },
              right: { style: "thin", color: { auto: 1 } }
            };
            if (C === 0) {
              style.font = { bold: true, sz: R === 0 ? 14 : 12, name: "Calibri" };
              style.alignment = { horizontal: "center", vertical: "center", wrapText: true };
            }
          } else if (R === 2) {
            style.font = { bold: true, sz: 12, name: "Calibri" };
            style.alignment = { horizontal: "center", vertical: "center", wrapText: true };
            style.border = {
              top: { style: "thin", color: { auto: 1 } },
              bottom: { style: "thin", color: { auto: 1 } },
              left: { style: "thin", color: { auto: 1 } },
              right: { style: "thin", color: { auto: 1 } }
            };
          } else {
            style.font = { sz: 11, name: "Calibri" };
            style.border = {
              top: { style: "thin", color: { auto: 1 } },
              bottom: { style: "thin", color: { auto: 1 } },
              left: { style: "thin", color: { auto: 1 } },
              right: { style: "thin", color: { auto: 1 } }
            };
          }

          ws[cellAddress].s = style;
        }
      }

      // Add dynamic column widths
      const colWidths = header.map(h => {
        let maxLen = h.toString().length;
        allRows.forEach(row => {
          if (row[h] && row[h].toString().length > maxLen) {
            maxLen = row[h].toString().length;
          }
        });
        return { wch: Math.min(Math.max(maxLen + 2, 10), 50) };
      });
      ws["!cols"] = colWidths;

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Merged Data");
      
      const fileName = `Merged_Excel_${new Date().toLocaleDateString().replace(/\//g, "-")}.xlsx`;
      XLSX.writeFile(wb, fileName);

      setMergedDataSummary({ totalRows: allRows.length, totalCols: allKeys.size });
      setSuccess(tx(isEn, `Successfully merged ${files.length} files.`, `విజయవంతంగా ${files.length} ఫైల్స్ ని మెర్జ్ చేయబడ్డాయి. (Successfully merged ${files.length} files)`));
    } catch (e: any) {
      console.error("Excel Merge Error:", e);
      setError(tx(isEn, "Merge error occurred: ", "మెర్జ్ చేయడంలో లోపం తలెత్తింది: ") + (e.message || "Unknown error"));
    } finally {
      setIsMerging(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-3 bg-green-100 text-green-700 rounded-xl">
          <FileSpreadsheet size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-800">Bulk Excel Merger</h3>
          <p className="text-sm text-slate-500">{tx(isEn, "Merge multiple Excel files seamlessly", "ఎక్సెల్ ఫైల్స్ ను బల్క గా మెర్జ్ చేయండి (Merge multiple Excel files seamlessly)")}</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 hover:bg-slate-50 transition-colors relative cursor-pointer group">
          <input
            type="file"
            multiple
            accept=".xlsx, .xls, .csv"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="flex flex-col items-center justify-center text-center opacity-80 group-hover:opacity-100">
            <FileUp size={48} className="text-slate-400 mb-4 group-hover:text-blue-500 transition-colors" />
            <h4 className="text-base font-bold text-slate-700 mb-1">Click to Browse Data Files</h4>
            <p className="text-sm text-slate-500">Only .xlsx or .xls files. Choose multiple files.</p>
          </div>
        </div>

        {files.length > 0 && (
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <p className="text-sm font-bold text-slate-700 mb-2">
              {tx(isEn, `Selected Files (${files.length}):`, `ఎంచుకున్న ఫైల్స్ (${files.length}):`)}
            </p>
            <ul className="text-xs text-slate-600 space-y-1 max-h-32 overflow-y-auto pl-4 list-disc">
              {files.map((f, i) => (
                <li key={i} className="truncate">{f.name} ({(f.size / 1024).toFixed(1)} KB)</li>
              ))}
            </ul>
          </div>
        )}

        {files.length > 0 && (
          <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{tx(isEn, "Stage", "స్టేజ్ (Stage)")}</label>
                <select 
                  value={stage} 
                  onChange={e => setStage(e.target.value)} 
                  className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-blue-500"
                >
                  <option value="BASEMENT LEVEL">Basement Level</option>
                  <option value="WALLING">Walling</option>
                  <option value="SLAB LAID">Slab Laid</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{tx(isEn, "District", "జిల్లా (District)")}</label>
                <input 
                  type="text" 
                  value={district} 
                  placeholder={tx(isEn, "e.g., Mancherial", "ఉదా: Mancherial")}
                  onChange={e => setDistrict(e.target.value)} 
                  className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{tx(isEn, "Mandal", "మండలం (Mandal)")}</label>
                <input 
                  type="text" 
                  value={mandal} 
                  placeholder={tx(isEn, "e.g., Bheemini", "ఉదా: Bheemini")}
                  onChange={e => setMandal(e.target.value)} 
                  className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{tx(isEn, "Date", "తేదీ (Date)")}</label>
                <input 
                  type="text" 
                  value={reportDate} 
                  placeholder={tx(isEn, "e.g., 26-05-2026", "ఉదా: 26-05-2026")}
                  onChange={e => setReportDate(e.target.value)} 
                  className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            
            <div className="pt-2 border-t border-slate-200">
              <p className="text-xs font-bold text-slate-700 mb-1">{tx(isEn, "Preview:", "ప్రివ్యూ (Preview):")}</p>
              <div className="bg-white p-3 rounded border border-slate-200 text-center">
                <p className="font-bold text-sm text-slate-800">{reportTitle}</p>
                <p className="font-semibold text-sm text-slate-600">{reportSubtitle}</p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 bg-red-50 text-red-700 p-3 rounded-lg text-sm border border-red-100">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2 bg-green-50 text-green-700 p-3 rounded-lg text-sm border border-green-100">
            <CheckCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">{success}</p>
              {mergedDataSummary && (
                <p className="text-xs mt-1 opacity-80">
                  Total Rows: {mergedDataSummary.totalRows} | Total Columns Maintained: {mergedDataSummary.totalCols}
                </p>
              )}
            </div>
          </div>
        )}

        <button
          onClick={handleMergeAndDownload}
          disabled={isMerging || files.length < 2}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-3.5 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg active:scale-95"
        >
          {isMerging ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              {tx(isEn, "Merging...", "మెర్జింగ్ జరుగుతోంది... (Merging...)")}
            </>
          ) : (
            <>
              <Download size={20} />
              {tx(isEn, "Merge & Download Files", "ఫైల్స్ మెర్జ్ చేసి డౌన్‌లోడ్ చేయండి")}
            </>
          )}
        </button>

        {/* Detailed User Guide & Technical Documentation for AdSense & Field Staff */}
        <div className="mt-8 border-t border-slate-100 pt-6 space-y-4 text-left">
          <div className="flex items-center gap-2 text-slate-800 font-black text-sm">
            <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs">📖</span>
            <h3>{tx(isEn, "Excel File Merger Guide & Workflow", "ఎక్సెల్ ఫైల్ మెర్జర్ టూల్ గైడ్ (Excel File Merger Guide & Workflow)")}</h3>
          </div>
          
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            {tx(
              isEn,
              "The E-Vedhika Excel File Merger is built for Panchayat Secretaries, Mandal Operators, and Division Officials to seamlessly consolidate multiple Grama Panchayat or Mandal Excel spreadsheets into a single structured workbook without formatting issues.",
              "ఈ-వేదిక ఎక్సెల్ ఫైల్ మెర్జర్ అనేది పంచాయతీ కార్యదర్శులు, మండల కంప్యూటర్ ఆపరేటర్లు మరియు డివిజన్ అధికారుల కోసం రూపొందించబడిన ప్రత్యేక సాధనం. వివిధ గ్రామాలు లేదా మండలాల నుండి వచ్చే బహుళ ఎక్సెల్ స్ప్రెడ్‌షీట్లను (Excel Spreadsheets) ఎటువంటి ఫార్మాటింగ్ లోపాలు లేకుండా ఒకే సమగ్ర నివేదికగా ఏకీకృతం చేయడానికి ఇది ఉపయోగపడుతుంది."
            )}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <span className="text-[11px] font-bold text-emerald-700 block">{tx(isEn, "1. Select Multiple Files", "1. బహుళ ఫైళ్ల ఎంపిక")}</span>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {tx(isEn, "Drag and drop or select 2 or more .xlsx / .xls files from your computer at once.", "మీ కంప్యూటర్‌లో ఉన్న 2 లేదా అంతకంటే ఎక్కువ .xlsx / .xls ఫైళ్లను ఒకేసారి డ్రాగ్ అండ్ డ్రాప్ చేయండి.")}
              </p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <span className="text-[11px] font-bold text-emerald-700 block">{tx(isEn, "2. Auto-Header Alignment", "2. ఆటో-హెడర్ సమలేఖనం")}</span>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {tx(isEn, "Column headers are automatically aligned across files so every field lines up cleanly.", "కాలమ్ శీర్షికలు సరిపోలేలా సిస్టమ్ స్వయంచాలకంగా కాలమ్‌లను సమలేఖనం చేసి డేటాను క్రమబద్ధీకరిస్తుంది.")}
              </p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <span className="text-[11px] font-bold text-emerald-700 block">{tx(isEn, "3. Instant Download", "3. తక్షణ డౌన్‌లోడ్")}</span>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {tx(isEn, "Download the unified consolidated Excel workbook in one click with zero data loss.", "కలపబడిన ఏకీకృత ఎక్సెల్ ఫైల్‌ను సింగిల్ క్లిక్‌తో ఎలాంటి డేటా కోల్పోకుండా వేగంగా డౌన్‌లోడ్ చేసుకోండి.")}
              </p>
            </div>
          </div>

          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 space-y-1">
            <strong>{tx(isEn, "🔒 Data Privacy & Client-Side Security:", "🔒 డేటా గోప్యత & క్లయింట్-సైడ్ భద్రత:")}</strong>
            <p className="text-[11px] text-blue-800 leading-relaxed">
              {tx(isEn, "Your Excel spreadsheets are processed directly inside your browser without uploading data to external servers.", "మీ ఎక్సెల్ ఫైల్స్ లోని సమాచారం బాహ్య సర్వర్‌లకు ఎక్కడా అప్‌లోడ్ కాకుండా మీ బ్రౌజర్‌లోనే సురక్షితంగా విశ్లేషించబడుతుంది.")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
