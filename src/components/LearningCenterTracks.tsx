import React, { useState, useEffect, useMemo } from "react";
import {
  BookOpen,
  FileSpreadsheet,
  Code2,
  Database,
  BarChart3,
  Wrench,
  CheckCircle2,
  Copy,
  Download,
  Search,
  Sparkles,
  Award,
  Scale,
  AlertTriangle,
  MessageSquare,
} from "lucide-react";
import XLSX from "xlsx-js-style";
import { useSiteLang, tx } from "../utils/i18n";

export interface LearningTopic {
  id: string;
  track:
    | "excel"
    | "gsheets"
    | "python"
    | "numpy"
    | "pandas"
    | "powerbi"
    | "practical";
  level: "Beginner" | "Intermediate" | "Advanced";
  titleTe: string;
  titleEn: string;
  summaryTe: string;
  summaryEn: string;
  stepsTe: string[];
  stepsEn: string[];
  codeOrFormula: string;
  practicalExampleTe: string;
  practicalExampleEn: string;
}

export const COMPLETE_LEARNING_TOPICS: LearningTopic[] = [
  // A. EXCEL TUTORIALS
  {
    id: "xl_basics_formulas",
    track: "excel",
    level: "Beginner",
    titleTe: "1. Excel Basics, SUM, AVERAGE, COUNT, COUNTA & IF / IFS",
    titleEn: "1. Excel Basics, SUM, AVERAGE, COUNT, COUNTA & IF / IFS",
    summaryTe:
      "గ్రామ పంచాయతీ రోజువారీ రిపోర్టులలో కూడికలు, సగటు, హాజరు లెక్కింపు మరియు షరతుల ఆధారంగా గ్రేడింగ్ ఇచ్చే ప్రాథమిక ఫార్ములాలు.",
    summaryEn:
      "Core Excel formulas for totals, averages, attendance counting, and conditional grading in daily Gram Panchayat reports.",
    stepsTe: [
      "సెల్‌లో ప్రతి ఫార్ములా తప్పనిసరిగా '=' గుర్తుతో ప్రారంభం కావాలి.",
      "కేవలం సంఖ్యలు ఉన్న సెల్స్ లెక్కించడానికి =COUNT(B2:B100), అక్షరాలు/పేర్లు ఉన్న సెల్స్ లెక్కించడానికి =COUNTA(A2:A100) వాడాలి.",
      "బహుళ షరతులు ఉన్నప్పుడు నెస్టెడ్ IF బదులుగా =IFS() ఉపయోగించండి.",
    ],
    stepsEn: [
      "Every formula in a cell must begin with the '=' sign.",
      "Use =COUNT(B2:B100) to count numeric cells and =COUNTA(A2:A100) to count non-empty text/name cells.",
      "Use =IFS() instead of nested IF statements when evaluating multiple conditions.",
    ],
    codeOrFormula:
      '=IFS(F2>=90, "A+ Grade", F2>=75, "A Grade", F2>=50, "B Grade", TRUE, "Pending")',
    practicalExampleTe:
      "మండలంలోని 25 గ్రామ పంచాయతీల DSR సమర్పణ శాతం ఆధారంగా ఆటోమేటిక్‌గా గ్రేడ్ కేటాయించడం.",
    practicalExampleEn:
      "Automatically assign grades to 25 Gram Panchayats in a Mandal based on their DSR submission percentage.",
  },
  {
    id: "xl_countif_sumif",
    track: "excel",
    level: "Beginner",
    titleTe: "2. COUNTIF, COUNTIFS, SUMIF & SUMIFS (మండల స్థాయి సమ్మరీ)",
    titleEn: "2. COUNTIF, COUNTIFS, SUMIF & SUMIFS (Mandal Summary)",
    summaryTe:
      "వందల గ్రామ పంచాయతీల రోస్ ఉన్న షీట్ నుండి మండల వారీగా Present/Leave సంఖ్యను మరియు పన్ను వసూళ్ల మొత్తాన్ని క్షణాల్లో రాబట్టడం.",
    summaryEn:
      "Extract Mandal-wise Present/Leave counts and tax collection totals in seconds from sheets containing hundreds of Gram Panchayat rows.",
    stepsTe: [
      "ఒకే షరతు ఉంటే COUNTIF(Range, Criteria) లేదా SUMIF(Range, Criteria, Sum_Range) వాడాలి.",
      "రెండు లేదా అంతకంటే ఎక్కువ షరతులు (ఉదా: మండలం = 'Gajwel' మరియు Status = 'Present') ఉంటే COUNTIFS వాడాలి.",
    ],
    stepsEn: [
      "Use COUNTIF(Range, Criteria) or SUMIF(Range, Criteria, Sum_Range) for a single condition.",
      "Use COUNTIFS when matching two or more conditions (e.g., Mandal = 'Gajwel' and Status = 'Present').",
    ],
    codeOrFormula:
      '=COUNTIFS(B:B, "Ibrahimpatnam", E:E, "Present")\n=SUMIF(B2:B500, "Ibrahimpatnam", G2:G500)',
    practicalExampleTe:
      "మన పంచాయతీ హాజరు షీట్ నుండి ప్రతి మండలంలో ఉదయం 9 గంటల లోపు ఎంతమంది కార్యదర్శులు హాజరయ్యారో లెక్కించడం.",
    practicalExampleEn:
      "Count how many Panchayat Secretaries reported present before 9:00 AM per Mandal from the attendance sheet.",
  },
  {
    id: "xl_vlookup_xlookup_index_match",
    track: "excel",
    level: "Intermediate",
    titleTe: "3. VLOOKUP, XLOOKUP, INDEX & MATCH (రెండు షీట్ల డేటా అనుసంధానం)",
    titleEn: "3. VLOOKUP, XLOOKUP, INDEX & MATCH (Sheet Lookup)",
    summaryTe:
      "రైతు రిజిస్ట్రీ, హౌస్ టాక్స్ లేదా హాజరు షీట్లలో ఒక షీట్‌లోని GP Code / PPBNO ఆధారంగా మరొక షీట్ నుండి వివరాలను తీసుకురావడం.",
    summaryEn:
      "Pull matching records across sheets using GP Code or PPBNO in Farmer Registry, House Tax, or Attendance sheets.",
    stepsTe: [
      "VLOOKUP ఎప్పుడూ ఎడమవైపు మొదటి కాలమ్‌లో వెతికి కుడివైపు కాలమ్ విలువను ఇస్తుంది (చివరన 0 లేదా FALSE తప్పనిసరి).",
      "XLOOKUP లేదా INDEX+MATCH ద్వారా ఎడమవైపు ఉన్న కాలమ్ విలువను కూడా సులభంగా తీసుకురావచ్చు.",
    ],
    stepsEn: [
      "VLOOKUP always searches the leftmost column and returns a column to its right (always include 0 or FALSE for exact match).",
      "Use XLOOKUP or INDEX+MATCH to look up values cleanly in any column direction.",
    ],
    codeOrFormula:
      '=VLOOKUP(A2, MasterSheet!$A$2:$F$1000, 4, FALSE)\n=XLOOKUP(A2, Master!A:A, Master!D:D, "Not Found")\n=INDEX(Master!$D$2:$D$1000, MATCH(A2, Master!$A$2:$A$1000, 0))',
    practicalExampleTe:
      "RLB ఆఫీస్ కోడ్ ఆధారంగా గ్రామ పంచాయతీ పేరు మరియు కార్యదర్శి మొబైల్ నంబర్‌ను మాస్టర్ షీట్ నుండి ఆటోమేటిక్‌గా నింపడం.",
    practicalExampleEn:
      "Auto-fill Gram Panchayat Name and Secretary Mobile Number from a Master Sheet using the RLB Office Code.",
  },
  {
    id: "xl_text_date_cleaning",
    track: "excel",
    level: "Intermediate",
    titleTe: "4. TEXT, DATE Functions, Duplicate Detection, Data Validation & Pivot Tables",
    titleEn: "4. TEXT, DATE Functions, Duplicate Removal, Validation & Pivot Tables",
    summaryTe:
      "తేదీల ఫార్మాటింగ్, ఆధార్/మొబైల్ నంబర్ వాలిడేషన్, డూప్లికేట్ రికార్డుల హైలైటింగ్ మరియు పివట్ టేబుల్ రిపోర్టింగ్.",
    summaryEn:
      "Format dates, validate Aadhaar/mobile inputs, highlight duplicate records, and summarize datasets with Pivot Tables.",
    stepsTe: [
      "=TRIM(CLEAN(A2)) ద్వారా పోర్టల్ నుండి కాపీ చేసిన పేర్లలోని అదనపు ఖాళీలను తొలగించండి.",
      "=TEXT(Today(), \"dd-mm-yyyy\") ద్వారా డైనమిక్ తేదీ హెడర్లను తయారు చేయండి.",
      "Insert -> PivotTable ద్వారా ఒక్క ఫార్ములా లేకుండా మండల & జిల్లా సమ్మరీ తయారు చేయవచ్చు.",
    ],
    stepsEn: [
      "Clean extra spaces and non-printable characters from portal exports using =TRIM(CLEAN(A2)).",
      "Create dynamic date headers with =TEXT(TODAY(), \"dd-mm-yyyy\").",
      "Use Insert -> PivotTable to build Mandal and District summaries without writing formulas.",
    ],
    codeOrFormula:
      '=TEXT(A2, "dd-mm-yyyy")\n=IF(COUNTIF($A$2:$A$500, A2)>1, "Duplicate", "Unique")',
    practicalExampleTe:
      "అసెస్‌మెంట్ రిజిస్టర్‌లో ఒకే ఇంటి నంబర్ రెండుసార్లు నమోదైతే Conditional Formatting ద్వారా ఎరుపు రంగులో హైలైట్ చేయడం.",
    practicalExampleEn:
      "Highlight duplicate house assessment numbers in red automatically using Conditional Formatting.",
  },
  {
    id: "xl_powerquery_unpivot_merge",
    track: "excel",
    level: "Advanced",
    titleTe: "5. Power Query: Merge Files, Append Sheets, Unpivot & Transpose",
    titleEn: "5. Power Query: Merge Files, Append Sheets, Unpivot & Transpose",
    summaryTe:
      "ప్రతిరోజూ చేసే ఎక్సెల్ కన్సాలిడేషన్ పనులను Power Query లేదా ఈ-వేదిక Excel Studio ద్వారా ఆటోమేట్ చేయడం.",
    summaryEn:
      "Automate daily Excel consolidation tasks using Power Query or E-Vedhika Excel Studio.",
    stepsTe: [
      "Data -> Get Data -> From Folder ద్వారా ఒక ఫోల్డర్‌లోని 30 రోజుల DSR ఫైళ్లను ఒకేసారి కలపవచ్చు.",
      "Power Query Editor లో ID కాలమ్ సెలెక్ట్ చేసి Right Click -> 'Unpivot Other Columns' కొడితే తేదీల కాలమ్స్ అన్నీ రోస్‌గా మారుతాయి.",
    ],
    stepsEn: [
      "Use Data -> Get Data -> From Folder to combine 30 days of DSR files from a folder in one step.",
      "In Power Query Editor, select key ID columns and choose 'Unpivot Other Columns' to convert date columns into rows.",
    ],
    codeOrFormula:
      "// Power Query M Formula:\nTable.UnpivotOtherColumns(Source, {\"Mandal\", \"GP_Name\"}, \"Date\", \"Attendance_Status\")",
    practicalExampleTe:
      "30 తేదీలు 30 కాలమ్స్‌గా ఉన్న నెలవారీ హాజరు షీట్‌ను డేటాబేస్ అనాలసిస్ కోసం 3 కాలమ్స్ (GP, Date, Status) గా మార్చడం.",
    practicalExampleEn:
      "Transform a wide 30-day attendance matrix into 3 normalized columns (GP, Date, Status) for reporting.",
  },

  // B. GOOGLE SHEETS TUTORIALS
  {
    id: "gs_query_filter_unique",
    track: "gsheets",
    level: "Intermediate",
    titleTe: "1. Google Sheets: QUERY, FILTER, UNIQUE, SORT & COUNTUNIQUEIFS",
    titleEn: "1. Google Sheets: QUERY, FILTER, UNIQUE, SORT & COUNTUNIQUEIFS",
    summaryTe:
      "మండల ఆపరేటర్లు Google Sheets లో లైవ్ డేటా సేకరించేటప్పుడు ఆటోమేటిక్‌గా పెండింగ్ GPల జాబితాను వేరు చేసే ఫార్ములాలు.",
    summaryEn:
      "Dynamic formulas to extract pending Gram Panchayats automatically while collecting live data in Google Sheets.",
    stepsTe: [
      "=FILTER() ద్వారా ఒక షీట్‌లో 'Pending' అని ఉన్న గ్రామ పంచాయతీలను మాత్రమే రెండవ షీట్‌లోకి లైవ్‌లో తీసుకురావచ్చు.",
      "=QUERY() ద్వారా SQL తరహాలో గ్రూపింగ్ మరియు సార్టింగ్ ఒకే ఫార్ములాలో చేయవచ్చు.",
    ],
    stepsEn: [
      "Use =FILTER() to sync only 'Not Reported' Gram Panchayats live into a follow-up sheet.",
      "Use =QUERY() for SQL-style grouping, counts, sums, and sorting inside a single formula.",
    ],
    codeOrFormula:
      '=FILTER(A2:F200, E2:E200="Not Reported")\n=QUERY(A1:G500, "SELECT B, COUNT(C), SUM(F) WHERE B IS NOT NULL GROUP BY B", 1)\n=COUNTUNIQUEIFS(C2:C500, B2:B500, "Gajwel")',
    practicalExampleTe:
      "గూగుల్ షీట్‌లో కార్యదర్శులు ఎంట్రీ చేయగానే, ఇంకా ఎంట్రీ చేయని GPల పేర్లు ఆటోమేటిక్‌గా MPDO డ్యాష్‌బోర్డ్ షీట్‌లో కనిపించడం.",
    practicalExampleEn:
      "As Secretaries enter updates in a shared sheet, remaining pending GPs appear automatically on the MPDO dashboard tab.",
  },
  {
    id: "gs_textjoin_array_protection",
    track: "gsheets",
    level: "Advanced",
    titleTe: "2. TEXTJOIN, SPLIT, SUBSTITUTE, ARRAYFORMULA, IMPORTRANGE & Sheet Protection",
    titleEn: "2. TEXTJOIN, ARRAYFORMULA, IMPORTRANGE & Sheet Protection",
    summaryTe:
      "ఒక గూగుల్ షీట్ నుండి మరొక షీట్‌కు డేటా లింక్ చేయడం మరియు ఇతరులు ఫార్ములాలు డిలీట్ చేయకుండా లాక్ చేయడం.",
    summaryEn:
      "Link live data between Google Sheets and lock formula columns so collaborators cannot overwrite them.",
    stepsTe: [
      "Data -> Protect sheets and ranges ద్వారా మీ మండలం కాలమ్స్ లేదా ఫార్ములా సెల్స్‌ను మాత్రమే లాక్ చేయండి.",
      "ARRAYFORMULA వాడితే ప్రతి రోకు ఫార్ములా డ్రాగ్ చేయాల్సిన అవసరం ఉండదు.",
    ],
    stepsEn: [
      "Use Data -> Protect sheets and ranges to lock formula cells or Mandal summary columns.",
      "Wrap calculations in ARRAYFORMULA so new rows compute automatically without dragging formulas down.",
    ],
    codeOrFormula:
      '=ARRAYFORMULA(IF(A2:A="", "", C2:C + D2:D))\n=TEXTJOIN(", ", TRUE, FILTER(B2:B100, E2:E100="Pending"))\n=IMPORTRANGE("https://docs.google.com/spreadsheets/d/...", "Sheet1!A1:G100")',
    practicalExampleTe:
      "పెండింగ్ ఉన్న అన్ని గ్రామ పంచాయతీల పేర్లను కామాతో కలిపి ఒక్క క్లిక్‌తో వాట్సాప్ గ్రూప్‌లో పోస్ట్ చేయడానికి సిద్ధం చేయడం.",
    practicalExampleEn:
      "Join all pending GP names into one comma-separated summary string ready for WhatsApp reminders.",
  },

  // C. PYTHON TUTORIALS
  {
    id: "py_basics_colab",
    track: "python",
    level: "Beginner",
    titleTe: "1. Python Installation, Google Colab, Variables, Data Types & Strings",
    titleEn: "1. Python Setup, Google Colab, Variables, Data Types & Strings",
    summaryTe:
      "కంప్యూటర్‌లో ఏ సాఫ్ట్‌వేర్ ఇన్‌స్టాల్ చేయకుండానే Google Colab లో Python ద్వారా పంచాయతీ డేటాను ప్రాసెస్ చేయడం.",
    summaryEn:
      "Process Panchayat reports with Python directly in Google Colab without installing any local software.",
    stepsTe: [
      "బ్రౌజర్‌లో colab.research.google.com ఓపెన్ చేసి 'New Notebook' క్లిక్ చేయండి.",
      "Python లో Variables, Strings, Integers, Floats మరియు Lists ఉపయోగించి GP డేటాను నిల్వ చేయవచ్చు.",
    ],
    stepsEn: [
      "Open colab.research.google.com in your browser and click 'New Notebook'.",
      "Use Python variables, strings, numbers, and lists to store and compute GP metrics cleanly.",
    ],
    codeOrFormula:
      'gp_name = "Dandumailaram"\nhouse_tax_demand = 1485000\ncollected = 1392000\npct = round((collected / house_tax_demand) * 100, 2)\nprint(f"{gp_name} GP Tax Collection: {pct}%")',
    practicalExampleTe:
      "పైథాన్ f-strings తో గ్రామ పంచాయతీ వసూళ్ల శాతాన్ని లెక్కించి ఆటోమేటిక్ టెక్స్ట్ సమ్మరీ ప్రింట్ చేయడం.",
    practicalExampleEn:
      "Calculate Panchayat collection percentage with Python f-strings and print formatted review summaries.",
  },
  {
    id: "py_lists_dicts_loops_functions",
    track: "python",
    level: "Intermediate",
    titleTe: "2. Python Lists, Dictionaries, If/Else, Loops & Functions",
    titleEn: "2. Python Lists, Dictionaries, If/Else, Loops & Functions",
    summaryTe:
      "వందల గ్రామ పంచాయతీల రికార్డులను Loops మరియు Functions తో ఆటోమేటిక్‌గా ఫిల్టర్ చేయడం.",
    summaryEn:
      "Filter hundreds of Gram Panchayat records automatically using Python dictionaries, loops, and functions.",
    stepsTe: [
      "Dictionary ({key: value}) ద్వారా ప్రతి GP పేరు మరియు దాని హాజరు స్థితిని జతగా నిల్వ చేయవచ్చు.",
      "for loop మరియు if-else ద్వారా పెండింగ్ ఉన్న GPలను తక్షణమే వేరు చేయవచ్చు.",
    ],
    stepsEn: [
      "Store key-value pairs (GP Name -> Attendance Status) inside Python dictionaries.",
      "Filter pending GPs cleanly using for loops, conditionals, or list comprehensions.",
    ],
    codeOrFormula:
      'gp_status = {"Dandumailaram": "Present", "Yeliminedu": "Leave", "Tukkuguda": "Not Reported"}\npending_gps = [gp for gp, status in gp_status.items() if status == "Not Reported"]\nprint("Pending GPs:", pending_gps)',
    practicalExampleTe:
      "List Comprehension ఉపయోగించి ఒక్క లైన్ కోడ్‌తో పెండింగ్ GPల జాబితా తయారు చేయడం.",
    practicalExampleEn:
      "Generate a list of all pending GPs in a single readable line using list comprehension.",
  },

  // D. NUMPY TUTORIALS
  {
    id: "np_arrays_stats_where",
    track: "numpy",
    level: "Intermediate",
    titleTe: "1. NumPy Arrays, Indexing, Slicing, Statistics, Where & Select",
    titleEn: "1. NumPy Arrays, Indexing, Slicing, Statistics & Where",
    summaryTe:
      "పెద్ద సంఖ్యలో ఉన్న ఆర్థిక గణాంకాలు (15th FC / House Tax DCB) మరియు శాతాలను NumPy తో వేగంగా లెక్కించడం.",
    summaryEn:
      "Compute financial statistics (15th FC / House Tax DCB) and vectorized percentages at high speed with NumPy.",
    stepsTe: [
      "import numpy as np ద్వారా NumPy లైబ్రరీని లోడ్ చేయాలి.",
      "np.where() అనేది ఎక్సెల్‌లోని IF() ఫార్ములా లాగా వేల సంఖ్యలపై ఒకేసారి పనిచేస్తుంది.",
    ],
    stepsEn: [
      "Import the library using import numpy as np.",
      "np.where() works like Excel IF() across thousands of numeric values simultaneously.",
    ],
    codeOrFormula:
      'import numpy as np\ndemand = np.array([1200000, 850000, 940000, 1500000])\ncollection = np.array([1150000, 600000, 940000, 1410000])\npct = np.round((collection / demand) * 100, 2)\nstatus = np.where(pct >= 90, "Excellent", "Follow-up Needed")\nprint("Percentages:", pct)\nprint("Mean Collection:", np.mean(collection))',
    practicalExampleTe:
      "జిల్లాలోని అన్ని మండలాల సగటు పన్ను వసూలు (Mean), గరిష్ట (Max), కనిష్ట (Min) విలువలను లెక్కించడం.",
    practicalExampleEn:
      "Calculate district mean, max, and min tax collections across all Mandals instantly.",
  },

  // E. PANDAS TUTORIALS
  {
    id: "pd_dataframe_groupby_merge",
    track: "pandas",
    level: "Advanced",
    titleTe: "1. Pandas DataFrames: Read Excel, Clean, GroupBy, Merge & Export",
    titleEn: "1. Pandas DataFrames: Read Excel, Clean, GroupBy, Merge & Export",
    summaryTe:
      "ఎక్సెల్‌లో క్రాష్ అయ్యే లక్షల రోస్ ఉన్న ఫైళ్లను (ఉదా: Farmer Registry / Multi-Month DSR) Pandas తో 2 సెకన్లలో విశ్లేషించడం.",
    summaryEn:
      "Analyze massive Excel exports (Farmer Registry / Multi-Month DSR) that freeze spreadsheets in 2 seconds using Pandas.",
    stepsTe: [
      "pd.read_excel('dsr.xlsx') ద్వారా ఎక్సెల్ ఫైల్‌ను DataFrame గా చదవవచ్చు.",
      "df.drop_duplicates(), df.fillna(0) తో డేటాను క్లీన్ చేయవచ్చు.",
      "df.groupby('Mandal') ద్వారా మండల వారీ సమ్మరీ టేబుల్ తయారు చేసి కొత్త ఎక్సెల్‌గా సేవ్ చేయవచ్చు.",
    ],
    stepsEn: [
      "Load spreadsheets into a DataFrame using pd.read_excel('dsr.xlsx').",
      "Clean missing values and duplicates with df.drop_duplicates() and df.fillna(0).",
      "Aggregate Mandal summaries with df.groupby('Mandal') and export straight to Excel.",
    ],
    codeOrFormula:
      'import pandas as pd\ndf = pd.read_excel("Mandal_DSR.xlsx")\ndf["Collection"] = df["Collection"].fillna(0)\nsummary = df.groupby("Mandal").agg(\n    Total_GPs=("GP_Name", "count"),\n    Total_Demand=("Demand", "sum"),\n    Total_Collection=("Collection", "sum")\n).reset_index()\nsummary["Coll_Pct"] = round((summary["Total_Collection"] / summary["Total_Demand"]) * 100, 2)\nsummary.to_excel("Mandal_Consolidated_Report.xlsx", index=False)',
    practicalExampleTe:
      "మండలాల వారీగా మొత్తం GPల సంఖ్య, మొత్తం డిమాండ్ మరియు వసూలు శాతాన్ని 10 లైన్ల Pandas స్క్రిప్ట్‌తో ఆటోమేట్ చేయడం.",
    practicalExampleEn:
      "Automate Mandal-wise GP counts, total demand, and collection % in a 10-line Pandas script.",
  },

  // F. POWER BI TUTORIALS
  {
    id: "pbi_dashboard_dax",
    track: "powerbi",
    level: "Advanced",
    titleTe: "1. Power BI Desktop: Data Import, DAX Measures, Matrix Visuals & Slicers",
    titleEn: "1. Power BI Desktop: Data Import, DAX Measures, Matrix & Slicers",
    summaryTe:
      "జిల్లా మరియు మండల అధికారుల సమీక్షా సమావేశాల కోసం ఆకర్షణీయమైన ఇంటరాక్టివ్ Power BI డ్యాష్‌బోర్డుల తయారీ.",
    summaryEn:
      "Build interactive Power BI dashboards with DAX KPIs for District and Mandal review meetings.",
    stepsTe: [
      "Get Data -> Excel Workbook ద్వారా DSR లేదా DCB మాస్టర్ షీట్‌ను Power BI లోకి లోడ్ చేయండి.",
      "DAX ఫార్ములాతో Dynamic Collection % మరియు Attendance % Measures సృష్టించండి.",
      "Mandal మరియు Date కోసం Slicers పెట్టి, Matrix Visual లో Conditional Data Bars ఆన్ చేయండి.",
    ],
    stepsEn: [
      "Load your DSR or DCB master Excel workbook via Get Data -> Excel Workbook.",
      "Create dynamic DAX measures for Collection % and Attendance %.",
      "Add Mandal and Date slicers and enable Conditional Data Bars inside Matrix visuals.",
    ],
    codeOrFormula:
      '// Power BI DAX Measures:\nTotal Demand = SUM(DCB_Data[Total_Demand])\nTotal Collection = SUM(DCB_Data[Total_Collection])\nCollection % = DIVIDE([Total Collection], [Total Demand], 0) * 100\nAttended GPs = CALCULATE(COUNTROWS(DSR_Data), DSR_Data[Status] = "Present")',
    practicalExampleTe:
      "మండలం పేరుపై క్లిక్ చేయగానే ఆ మండలంలోని అన్ని గ్రామ పంచాయతీల హాజరు, MAS మరియు DCB గ్రాఫ్‌లు మారే లైవ్ డ్యాష్‌బోర్డ్.",
    practicalExampleEn:
      "Interactive review board where selecting any Mandal updates GP attendance, MAS, and DCB visuals immediately.",
  },

  // G. PRACTICAL OPERATOR GUIDES
  {
    id: "prac_polling_consolidation",
    track: "practical",
    level: "Intermediate",
    titleTe: "1. ప్రాక్టికల్ ఆపరేటర్ గైడ్స్: ఎన్నికల పోలింగ్ సిబ్బంది లెక్కింపు & GP డేటా కన్సాలిడేషన్",
    titleEn: "1. Practical Operator Guides: Election Polling Staff & GP Consolidation",
    summaryTe:
      "ఎన్నికల సమయంలో పోలింగ్ స్టేషన్ల వారీగా PO, APO, OP లెక్కింపు (20% రిజర్వ్‌తో) మరియు రోజువారీ ఆఫీస్ ఆటోమేషన్ చిట్కాలు.",
    summaryEn:
      "Calculate PO, APO, and OP staffing with 20% reserves during elections and automate daily office Excel tasks.",
    stepsTe: [
      "ఓటర్ల సంఖ్య ఆధారంగా పోలింగ్ సిబ్బంది కేటాయింపుకు CEILING మరియు IF ఫార్ములాలు ఉపయోగించండి.",
      "ఈ-వేదికలోని Unsupported Excel Viewer తో HTML .xls ఫైళ్లను .xlsx గా మార్చి, Excel Studio లో Compare చేయండి.",
    ],
    stepsEn: [
      "Use CEILING and IF formulas to allocate polling personnel accurately per booth.",
      "Convert portal HTML .xls exports to clean .xlsx using Unsupported Excel Viewer, then compare sheets in Excel Studio.",
    ],
    codeOrFormula:
      '=CEILING(Total_Polling_Stations * 1.20, 1) // 20% Reserve Staff Calculation',
    practicalExampleTe:
      "మండలంలోని 85 పోలింగ్ కేంద్రాలకు 20% రిజర్వ్‌తో కలిపి అవసరమైన ప్రిసైడింగ్ ఆఫీసర్ల సంఖ్యను ఖచ్చితంగా లెక్కించడం.",
    practicalExampleEn:
      "Calculate exact Presiding Officer headcount including 20% reserve across 85 polling booths in a Mandal.",
  },
];

export interface PrActQuestionItem {
  id: string;
  topic: string;
  topicEn: string;
  questionTe: string;
  questionEn: string;
  sectionRef: string;
  officialRuleSummaryTe: string;
  officialRuleSummaryEn: string;
  practicalExplanationTe: string;
  practicalExplanationEn: string;
}

export const PR_ACT_INTERACTIVE_QA: PrActQuestionItem[] = [
  {
    id: "qa_sarpanch",
    topic: "Sarpanch Powers (సర్పంచ్ అధికారాలు)",
    topicEn: "Sarpanch Powers",
    questionTe: "సర్పంచ్ అధికారాలు, విధులు మరియు సస్పెన్షన్ నిబంధనలు ఏమిటి?",
    questionEn: "What are the powers, duties, and suspension rules of a Sarpanch?",
    sectionRef: "Section 32 to 37 – Telangana Panchayat Raj Act, 2018",
    officialRuleSummaryTe:
      "సెక్షన్ 32 ప్రకారం సర్పంచ్ గ్రామ పంచాయతీ సమావేశాలకు అధ్యక్షత వహిస్తారు మరియు పాలనాపరమైన పర్యవేక్షణ చేస్తారు. సెక్షన్ 37 ప్రకారం విధి నిర్వహణలో నిర్లక్ష్యం లేదా నిధుల దుర్వినియోగం జరిగితే జిల్లా కలెక్టర్ విచారణ జరిపి సస్పెండ్/తొలగించవచ్చు.",
    officialRuleSummaryEn:
      "Under Section 32, the Sarpanch presides over Gram Panchayat meetings and oversees administration. Under Section 37, the District Collector may inquire into neglect of duty or misuse of funds and issue suspension/removal orders.",
    practicalExplanationTe:
      "ఆచరణాత్మక ఉదాహరణ: గ్రామంలో 100% పారిశుద్ధ్యం, హరితహారం మొక్కల రక్షణ (85% సర్వైవల్) మరియు ప్రతి నెలా GP సమావేశం నిర్వహించడం సర్పంచ్ తప్పనిసరి బాధ్యత.",
    practicalExplanationEn:
      "Practical Example: Ensuring 100% sanitation, Haritha Haram plant survival (85%+), and convening monthly GP meetings are core statutory duties.",
  },
  {
    id: "qa_secretary",
    topic: "Secretary Responsibilities (కార్యదర్శి బాధ్యతలు)",
    topicEn: "Secretary Responsibilities",
    questionTe: "పంచాయతీ కార్యదర్శి యొక్క చట్టబద్ధమైన విధులు మరియు ఆర్థిక బాధ్యతలు ఏమిటి?",
    questionEn: "What are the statutory duties and financial responsibilities of a Panchayat Secretary?",
    sectionRef: "Section 42 & 43 – Telangana Panchayat Raj Act, 2018",
    officialRuleSummaryTe:
      "సెక్షన్ 42 ప్రకారం గ్రామ పంచాయతీ రికార్డుల భద్రత, తీర్మానాల అమలు, 100% పన్ను వసూలు, జనన మరణ నమోదు మరియు అక్రమ నిర్మాణాల నియంత్రణ కార్యదర్శి చట్టబద్ధమైన విధి.",
    officialRuleSummaryEn:
      "Under Section 42, the Panchayat Secretary is responsible for safeguarding GP records, executing resolutions, achieving 100% tax collection, birth/death registration, and preventing unauthorized constructions.",
    practicalExplanationTe:
      "ఆచరణాత్మక ఉదాహరణ: రోజువారీ DSR నమోదు, UBD సర్టిఫికెట్ల DSC సంతకం, క్యాష్ బుక్ నిర్వహణ మరియు అనుమతి లేని లేఅవుట్లకు నోటీసులు ఇవ్వడం కార్యదర్శి ప్రత్యక్ష బాధ్యత.",
    practicalExplanationEn:
      "Practical Example: Daily DSR reporting, DSC signing of UBD certificates, cash book maintenance, and issuing notices against illegal layouts.",
  },
  {
    id: "qa_gram_sabha",
    topic: "Gram Sabha (గ్రామ సభ నిబంధనలు)",
    topicEn: "Gram Sabha Rules",
    questionTe: "గ్రామ సభ ఎప్పుడెప్పుడు నిర్వహించాలి మరియు కోరం నిబంధన ఏమిటి?",
    questionEn: "How often must a Gram Sabha be convened and what is the quorum requirement?",
    sectionRef: "Section 6 – Telangana Panchayat Raj Act, 2018",
    officialRuleSummaryTe:
      "సెక్షన్ 6 ప్రకారం ప్రతి 2 నెలలకు ఒకసారి కనీసం ఒక గ్రామ సభ నిర్వహించాలి. గ్రామ ఓటర్ల జాబితా ఆధారంగా నిర్దేశిత కోరం హాజరు తప్పనిసరి.",
    officialRuleSummaryEn:
      "Under Section 6, at least one Gram Sabha must be conducted once every two months with the prescribed voter quorum in attendance.",
    practicalExplanationTe:
      "ఆచరణాత్మక ఉదాహరణ: GPDP వార్షిక బడ్జెట్ ఆమోదం, లబ్ధిదారుల ఎంపిక మరియు ఆడిట్ నివేదికలను గ్రామ సభ ముందు ఉంచి మినిట్స్ పుస్తకంలో నమోదు చేయాలి.",
    practicalExplanationEn:
      "Practical Example: Present the annual GPDP budget, beneficiary lists, and audit reports before the Gram Sabha and record minutes officially.",
  },
  {
    id: "qa_standing_committees",
    topic: "Standing Committees (స్థాయి సంఘాలు)",
    topicEn: "Standing Committees",
    questionTe: "గ్రామ పంచాయతీలో ఎన్ని స్థాయి సంఘాలు (Standing Committees) ఉండాలి?",
    questionEn: "How many Standing Committees must be formed in a Gram Panchayat?",
    sectionRef: "Section 41 – Telangana Panchayat Raj Act, 2018",
    officialRuleSummaryTe:
      "సెక్షన్ 41 ప్రకారం ప్రతి గ్రామ పంచాయతీలో పారిశుద్ధ్యం, వీధి దీపాలు, మొక్కల పెంపకం మరియు అభివృద్ధి పనుల పర్యవేక్షణ కోసం 4 స్థాయి సంఘాలను ఏర్పాటు చేయాలి.",
    officialRuleSummaryEn:
      "Under Section 41, every Gram Panchayat must constitute 4 Standing Committees covering sanitation, street lighting, plantation, and development works.",
    practicalExplanationTe:
      "ఆచరణాత్మక ఉదాహరణ: వార్డు సభ్యులు మరియు మహిళా సంఘాల ప్రతినిధులతో కూడిన ఈ కమిటీలు గ్రామ స్థాయి పనుల నాణ్యతను పర్యవేక్షిస్తాయి.",
    practicalExplanationEn:
      "Practical Example: Comprising Ward Members and SHG representatives, these committees inspect work quality at the village level.",
  },
  {
    id: "qa_meetings",
    topic: "Panchayat Meetings (పంచాయతీ సమావేశాలు)",
    topicEn: "Panchayat Meetings",
    questionTe: "గ్రామ పంచాయతీ పాలకవర్గ సమావేశాల నిబంధనలు ఏమిటి?",
    questionEn: "What are the rules governing regular Gram Panchayat board meetings?",
    sectionRef: "Section 39 & 40 – Telangana Panchayat Raj Act, 2018",
    officialRuleSummaryTe:
      "ప్రతి నెలా కనీసం ఒకసారి గ్రామ పంచాయతీ సమావేశం జరగాలి. వరుసగా 3 సమావేశాలకు అనుమతి లేకుండా గైర్హాజరయ్యే సభ్యులు అనర్హతకు గురవుతారు.",
    officialRuleSummaryEn:
      "A Gram Panchayat board meeting must be held at least once every month. Members absent without permission for 3 consecutive meetings face disqualification.",
    practicalExplanationTe:
      "ఆచరణాత్మక ఉదాహరణ: సమావేశ అజెండా నోటీసును సభ్యులకు ముందుగానే అందజేసి, సమావేశ తీర్మానాలను Panchayat Nirnay పోర్టల్‌లో అప్‌లోడ్ చేయాలి.",
    practicalExplanationEn:
      "Practical Example: Serve agenda notices in advance and upload meeting resolutions promptly to the Panchayat Nirnay portal.",
  },
  {
    id: "qa_taxes_finance",
    topic: "Taxes & Financial Responsibilities (పన్నులు & ఆర్థికం)",
    topicEn: "Taxes & Financial Rules",
    questionTe: "గ్రామ పంచాయతీ పన్నులు, నిధులు మరియు ఆడిట్ నిబంధనలు ఏమిటి?",
    questionEn: "What are the rules for Gram Panchayat taxes, funds, and annual audits?",
    sectionRef: "Section 61 to 75 – Telangana Panchayat Raj Act, 2018",
    officialRuleSummaryTe:
      "సెక్షన్ 61–70 ప్రకారం ఇంటి పన్ను, కుళాయి ఫీజు, ట్రేడ్ లైసెన్స్ మరియు వేలం పాటల ద్వారా ఆదాయం సమకూర్చుకోవాలి. ప్రతి పైసా eGramSwaraj / PFMS ద్వారానే ఖర్చు చేయాలి.",
    officialRuleSummaryEn:
      "Under Sections 61–70, GPs collect House Tax, Water Charges, Trade Licenses, and auction revenues. All expenditure must be routed through eGramSwaraj / PFMS.",
    practicalExplanationTe:
      "ఆచరణాత్మక ఉదాహరణ: వసూలైన పన్నులను వెంటనే GP ఖాతాలో జమ చేయాలి మరియు ప్రతి ఆర్థిక సంవత్సరం AuditOnline లో వార్షిక ఆడిట్ పూర్తి చేయాలి.",
    practicalExplanationEn:
      "Practical Example: Deposit collected taxes immediately into the GP bank account and complete annual audits in AuditOnline.",
  },
];

export function LearningCenterTracks({
  addToast,
}: {
  addToast?: (msg: string) => void;
}) {
  const { isEn } = useSiteLang();
  const [selectedTrack, setSelectedTrack] = useState<string>("excel");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("e_vedhika_learning_completed");
      if (saved) setCompletedIds(JSON.parse(saved));
    } catch {}
  }, []);

  const toggleCompleted = (id: string) => {
    const next = completedIds.includes(id)
      ? completedIds.filter((x) => x !== id)
      : [...completedIds, id];
    setCompletedIds(next);
    try {
      localStorage.setItem("e_vedhika_learning_completed", JSON.stringify(next));
    } catch {}
    if (addToast) {
      addToast(
        next.includes(id)
          ? (isEn ? "✅ Module marked as completed!" : "✅ మాడ్యూల్ పూర్తయినట్లు మార్క్ చేయబడింది!")
          : (isEn ? "Module unmarked." : "మాడ్యూల్ అన్‌మార్క్ చేయబడింది.")
      );
    }
  };

  const tracks = [
    { id: "excel", label: "A. Excel Tutorials", icon: FileSpreadsheet },
    { id: "gsheets", label: "B. Google Sheets", icon: FileSpreadsheet },
    { id: "python", label: "C. Python Coding", icon: Code2 },
    { id: "numpy", label: "D. NumPy Analytics", icon: Database },
    { id: "pandas", label: "E. Pandas DataFrames", icon: Database },
    { id: "powerbi", label: "F. Power BI Dashboards", icon: BarChart3 },
    { id: "practical", label: "G. Practical Operator Guides", icon: Wrench },
  ];

  const filteredTopics = useMemo(() => {
    return COMPLETE_LEARNING_TOPICS.filter((t) => {
      if (selectedTrack !== "ALL" && t.track !== selectedTrack) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          t.titleTe.toLowerCase().includes(q) ||
          t.titleEn.toLowerCase().includes(q) ||
          t.summaryTe.toLowerCase().includes(q) ||
          t.summaryEn.toLowerCase().includes(q) ||
          t.codeOrFormula.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedTrack, searchQuery]);

  const progressPct = Math.round(
    (completedIds.length / COMPLETE_LEARNING_TOPICS.length) * 100
  );

  const handleDownloadPracticeWorkbook = () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet([
      {
        RLB_Code: "360101",
        Mandal: "Ibrahimpatnam",
        GP_Name: "Dandumailaram",
        Secretary_Attendance: "Present",
        Submission_Time: "08:35 AM",
        House_Tax_Demand: 1485000,
        House_Tax_Collection: 1392000,
      },
      {
        RLB_Code: "360102",
        Mandal: "Ibrahimpatnam",
        GP_Name: "Yeliminedu",
        Secretary_Attendance: "Present",
        Submission_Time: "08:50 AM",
        House_Tax_Demand: 1120000,
        House_Tax_Collection: 1064000,
      },
      {
        RLB_Code: "360201",
        Mandal: "Gajwel",
        GP_Name: "Ahmadipur",
        Secretary_Attendance: "Meeting",
        Submission_Time: "09:15 AM",
        House_Tax_Demand: 910000,
        House_Tax_Collection: 910000,
      },
    ]);
    XLSX.utils.book_append_sheet(wb, ws, "Practice_Data");
    XLSX.writeFile(wb, "E_Vedhika_Training_Practice_Dataset.xlsx");
    if (addToast) addToast(isEn ? "Practice Excel file downloaded!" : "ప్రాక్టీస్ ఎక్సెల్ ఫైల్ డౌన్‌లోడ్ చేయబడింది!");
  };

  return (
    <div className="space-y-6">
      {/* Progress Banner */}
      <div className="bg-gradient-to-r from-[#0d3b66] via-indigo-900 to-slate-900 rounded-3xl p-6 text-white shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-emerald-300 text-xs font-black">
            <Award size={14} /> DIGITAL TRAINING &amp; CODING LEARNING CENTER
          </div>
          <h3 className="text-xl sm:text-2xl font-black">
            {tx(isEn, "Excel, Google Sheets, Python, NumPy, Pandas & Power BI Learning Hub", "Excel, Google Sheets, Python, NumPy, Pandas & Power BI లెర్నింగ్ హబ్")}
          </h3>
          <p className="text-xs text-slate-200">
            {tx(
              isEn,
              "Formulas, code snippets, practice Excel datasets, and training progress tracker for Panchayat Computer Operators & Secretaries.",
              "పంచాయతీ కంప్యూటర్ ఆపరేటర్లు మరియు కార్యదర్శుల కోసం ఫార్ములాలు, కోడ్ ఉదాహరణలు, ప్రాక్టీస్ ఎక్సెల్ ఫైల్స్ మరియు ట్రైనింగ్ ప్రోగ్రెస్ ట్రాకర్."
            )}
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2">
          <div className="bg-white/10 border border-white/20 rounded-2xl px-4 py-2.5 text-xs font-bold">
            {tx(isEn, "Training Progress:", "శిక్షణ పురోగతి (Training Progress):")}{" "}
            <strong className="text-amber-300">{progressPct}%</strong> (
            {completedIds.length}/{COMPLETE_LEARNING_TOPICS.length} Completed)
          </div>
          <button
            type="button"
            onClick={handleDownloadPracticeWorkbook}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer"
          >
            <Download size={14} /> Download Sample Practice Excel (.xlsx)
          </button>
        </div>
      </div>

      {/* Track Selector & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedTrack("ALL")}
            className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer ${
              selectedTrack === "ALL"
                ? "bg-[#0d3b66] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {tx(isEn, "All 7 Tracks", "అన్ని ట్రాక్స్ (All 7 Tracks)")}
          </button>
          {tracks.map((tr) => {
            const Icon = tr.icon;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => setSelectedTrack(tr.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                  selectedTrack === tr.id
                    ? "bg-[#0d3b66] text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Icon size={14} /> {tr.label}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEn ? "Search formulas or tutorials (e.g., VLOOKUP, XLOOKUP, QUERY, Pandas, GroupBy, DAX)..." : "ఫార్ములా లేదా ట్యుటోరియల్ వెతకండి (ఉదా: VLOOKUP, XLOOKUP, QUERY, Pandas, GroupBy, DAX)..."}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:bg-white focus:border-blue-500"
          />
        </div>
      </div>

      {/* Tutorials Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredTopics.map((topic) => {
          const isDone = completedIds.includes(topic.id);
          return (
            <div
              key={topic.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[10px] font-black uppercase">
                      {topic.track.toUpperCase()}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-black">
                      {topic.level}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCompleted(topic.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-black flex items-center gap-1 cursor-pointer transition-all ${
                      isDone
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <CheckCircle2 size={13} />
                    {isDone ? "Completed" : "Mark Complete"}
                  </button>
                </div>

                <div>
                  <h4 className="text-base font-black text-slate-900">
                    {isEn ? topic.titleEn : topic.titleTe}
                  </h4>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-medium bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  {isEn ? topic.summaryEn : topic.summaryTe}
                </p>

                <ul className="space-y-1.5 text-xs text-slate-700">
                  {(isEn ? topic.stepsEn : topic.stepsTe).map((st, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-[#0d3b66] text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 pt-2">
                <div className="bg-slate-900 text-emerald-300 p-3.5 rounded-2xl font-mono text-xs relative">
                  <pre className="whitespace-pre-wrap break-all pr-16">
                    {topic.codeOrFormula}
                  </pre>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(topic.codeOrFormula);
                      if (addToast) addToast(isEn ? "Code / formula copied!" : "కోడ్ / ఫార్ములా కాపీ చేయబడింది!");
                    }}
                    className="absolute top-2.5 right-2.5 px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-[10px] font-sans font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Copy size={11} /> Copy
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 font-medium">
                  <strong>{tx(isEn, "💡 Practical Panchayat Example:", "💡 పంచాయతీ ఆచరణాత్మక ఉదాహరణ:")}</strong>{" "}
                  {isEn ? topic.practicalExampleEn : topic.practicalExampleTe}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PrActInteractiveAssistant() {
  const { isEn } = useSiteLang();
  const [queryText, setQueryText] = useState<string>("");
  const [selectedQa, setSelectedQa] = useState<PrActQuestionItem>(
    PR_ACT_INTERACTIVE_QA[0]
  );

  const matchedQaList = useMemo(() => {
    if (!queryText.trim()) return PR_ACT_INTERACTIVE_QA;
    const q = queryText.toLowerCase();
    return PR_ACT_INTERACTIVE_QA.filter(
      (item) =>
        item.topic.toLowerCase().includes(q) ||
        item.topicEn.toLowerCase().includes(q) ||
        item.questionTe.toLowerCase().includes(q) ||
        item.questionEn.toLowerCase().includes(q) ||
        item.sectionRef.toLowerCase().includes(q) ||
        item.officialRuleSummaryTe.toLowerCase().includes(q) ||
        item.officialRuleSummaryEn.toLowerCase().includes(q) ||
        item.practicalExplanationTe.toLowerCase().includes(q) ||
        item.practicalExplanationEn.toLowerCase().includes(q)
    );
  }, [queryText]);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
      {/* Legal Disclaimer Banner */}
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex items-start gap-3">
        <AlertTriangle size={20} className="text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-950 space-y-1">
          <p className="font-black uppercase tracking-wide text-amber-900">
            {tx(isEn, "Mandatory Legal Disclaimer", "చట్టపరమైన గమనిక (Mandatory Legal Disclaimer)")}
          </p>
          <p className="font-bold">
            &quot;This tool is for educational and informational purposes only. It is not a substitute for official legal advice.&quot;
          </p>
          <p className="font-medium text-amber-900">
            {tx(
              isEn,
              "The E-Vedhika PR Act 2018 Assistant is for educational reference only. Always consult the official Gazette (Act No. 5 of 2018) for statutory decisions.",
              "ఈ-వేదిక PR Act 2018 అసిస్టెంట్ కేవలం విద్యాపరమైన అవగాహన కోసం మాత్రమే. అధికారిక నిర్ణయాల కోసం ప్రభుత్వ గెజిట్ (Act No. 5 of 2018) ను సంప్రదించండి."
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <MessageSquare size={18} className="text-blue-600" />
            {tx(isEn, "PR Act 2018 Interactive Q&A Assistant (Section-Grounded)", "PR Act 2018 ఇంటరాక్టివ్ ప్రశ్న-సమాధాన సహాయకుడు (Section-Grounded Q&A Assistant)")}
          </h3>
          <p className="text-xs text-slate-500">
            {tx(
              isEn,
              "Select or search topics on Sarpanch powers, Secretary duties, Gram Sabha, Standing Committees, Taxes, or Meetings.",
              "సర్పంచ్ అధికారాలు, కార్యదర్శి విధులు, గ్రామ సభ, స్థాయి సంఘాలు, పన్నులు లేదా సమావేశాలపై ప్రశ్నను ఎంచుకోండి లేదా వెతకండి."
            )}
          </p>
        </div>
      </div>

      {/* Topic Search & Quick Buttons */}
      <div className="relative max-w-md">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder={isEn ? "Search section or topic (e.g., Sarpanch, Gram Sabha)..." : "సెక్షన్ లేదా అంశం వెతకండి (ఉదా: Sarpanch, Gram Sabha)..."}
          className="w-full mb-0 pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {matchedQaList.length === 0 ? (
          <p className="text-xs text-slate-500 font-medium">{tx(isEn, "No matching topics found.", "సంబంధిత అంశం కనుగొనబడలేదు.")}</p>
        ) : (
          matchedQaList.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedQa(item)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer transition-all ${
                selectedQa.id === item.id
                  ? "bg-[#0d3b66] text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {isEn ? item.topicEn : item.topic}
            </button>
          ))
        )}
      </div>

      {/* Clear Distinction: Official Section Reference vs Practical Explanation */}
      {selectedQa && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2">
            <span className="px-2.5 py-1 rounded-md bg-indigo-700 text-white text-[11px] font-black uppercase">
              {isEn ? `📜 Official Statutory Provision (${selectedQa.sectionRef})` : `📜 చట్టంలోని అసలు సెక్షన్ నిబంధన (${selectedQa.sectionRef})`}
            </span>
            <h4 className="text-sm font-black text-slate-900 pt-1">
              {isEn ? selectedQa.questionEn : selectedQa.questionTe}
            </h4>
            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
              {isEn ? selectedQa.officialRuleSummaryEn : selectedQa.officialRuleSummaryTe}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
            <span className="px-2.5 py-1 rounded-md bg-emerald-700 text-white text-[11px] font-black uppercase">
              {tx(isEn, "💡 Simple Practical Panchayat Explanation", "💡 సులభమైన వివరణ & ఆచరణాత్మక పంచాయతీ ఉదాహరణ (Practical Explanation)")}
            </span>
            <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed font-medium pt-2">
              {isEn ? selectedQa.practicalExplanationEn : selectedQa.practicalExplanationTe}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
