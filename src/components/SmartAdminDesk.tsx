import React, { useState, useEffect } from "react";
import {
  FileText,
  Globe,
  FileCheck,
  FileBadge,
  Share2,
  Building,
  Landmark,
  Check,
  Copy,
  Printer,
  ArrowLeft,
  ExternalLink,
  ShieldAlert,
  Search,
  Book,
  Scale
} from "lucide-react";

function getTodayDDMMYYYY() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

// 1. SMART LETTERS TOOL (స్మార్ట్ అధికారిక లేఖల జనరేటర్)
export function SmartLettersTool({ addToast, defaultOfficeLevel }: { addToast?: (msg: string) => void; defaultOfficeLevel?: "gp" | "mpdo" | "mpo" }) {
  const [officeLevel, setOfficeLevel] = useState<"gp" | "mpdo" | "mpo">(defaultOfficeLevel || "gp");
  const [mpoTarget, setMpoTarget] = useState<"dpo" | "dlpo" | "ps" | "sarpanch">("dpo");
  const [letterNo, setLetterNo] = useState(defaultOfficeLevel === 'mpdo' ? "నెం: MPDO/ADM/2026" : defaultOfficeLevel === 'mpo' ? "మెమో నెం: MPO/CHV/2026" : "లేఖ నెం: 142/GP/2026");
  const [letterDate, setLetterDate] = useState(() => getTodayDDMMYYYY());
  const [officeName, setOfficeName] = useState(defaultOfficeLevel === 'mpdo' ? "మండల ప్రజా పరిషత్, చేవెళ్ల" : defaultOfficeLevel === 'mpo' ? "ఎం.పి.డి.ఓ. కార్యాలయం, చేవెళ్ల" : "రాంపూర్");
  const [mandalName, setMandalName] = useState("చేవెళ్ల");
  const [districtName, setDistrictName] = useState("రంగారెడ్డి");
  const [toWhom, setToWhom] = useState(defaultOfficeLevel === 'mpdo' ? "మండలంలోని సమస్త గ్రామ పంచాయతీ కార్యదర్శులకు / సర్పంచులకు," : defaultOfficeLevel === 'mpo' ? "గౌరవ జిల్లా పంచాయతీ అధికారి గారు," : "గౌరవనీయులైన మండల ప్రజా పరిషత్ అభివృద్ధి అధికారి (MPDO) గారికి,");
  const [rawTopic, setRawTopic] = useState("మా ఊర్లో 3వ వార్డులో తాగునీటి బోరు మోటార్ కాలిపోయింది. అత్యవసరంగా తాగునీటి సరఫరా పునరుద్ధరించడానికి పంచాయతీ సాధారణ నిధుల నుండి రూ. 28,000 ఖర్చు చేయడానికి అనుమతి మంజూరు చేయవలసిందిగా కోరుచున్నాము.");
  const [sigMode, setSigMode] = useState<"SEC_ONLY" | "SARP_SEC" | "SARP_UPA_SEC" | "MPDO_ONLY" | "MPDO_SUPT" | "MPO_ONLY" | "MPDO_MPO" | "MPO_DPO">(defaultOfficeLevel === 'mpdo' ? "MPDO_ONLY" : defaultOfficeLevel === 'mpo' ? "MPO_ONLY" : "SARP_SEC");
  const [pageSize, setPageSize] = useState<"A4" | "Legal" | "A5">("A4");
  const [draftIndex, setDraftIndex] = useState(1);
  const [copiedLetter, setCopiedLetter] = useState(false);
  const [draftOptions, setDraftOptions] = useState<Array<{ subject: string; ref: string; body: string }>>([]);

  const generateDrafts = () => {
    const txt = rawTopic.trim();
    if (officeLevel === "gp") {
      setDraftOptions([
        {
          subject: `${txt.substring(0, 42)}... - తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 52 & 58 (తప్పనిసరి విధులు & గ్రామ నిధి) ప్రకారం నిధుల మంజూరు విన్నపం.`,
          ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 52 (గ్రామ పంచాయతీ తప్పనిసరి విధులు - పారిశుద్ధ్యం, తాగునీరు) & సెక్షన్ 58 (గ్రామ నిధి). 2) గ్రామ పంచాయతీ పాలకవర్గ ఆమోద తీర్మానం, తేదీ: ${letterDate}.`,
          body: `పై విషయము మరియు సూచికను అనుసరించి తమరికి సవినయంగా తెలియజేయునది ఏమనగా, మా ${officeName} గ్రామ పంచాయతీ పరిధిలో ప్రజలకు నిరంతరం మెరుగైన మౌలిక వసతులు కల్పించుటకు ఈ క్రింది అత్యవసర పని గుర్తించబడినది:\n\n"${txt}"\n\nతెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 52 ప్రకారం పారిశుద్ధ్య నిర్వహణ, త్రాగునీటి సరఫరా మరియు వీధి దీపాల ఏర్పాట్లు గ్రామ పంచాయతీ యొక్క ప్రాథమిక మరియు తప్పనిసరి విధులు. సదరు బాధ్యతను సక్రమంగా నిర్వర్తించు నిమిత్తం 'గ్రామ నిధి' (Gram Panchayat Fund - Sec 58) నుండి అవసరమైన వ్యయమును చేయుటకు పంచాయతీ పాలకవర్గం ఏకగ్రీవంగా తీర్మానించినది.\n\nకావున, ప్రజా శ్రేయస్సు మరియు చట్టపరమైన నిబంధనలను దృష్టిలో ఉంచుకొని ఇట్టి పనుల నిర్వహణకు తగిన పరిపాలనా అనుమతిని మరియు నిధుల విడుదలను మంజూరు చేయవలసిందిగా గౌరవపూర్వకంగా కోరడమైనది.`
        },
        {
          subject: `చట్టపరమైన నోటీసు / నివారణ చర్యలు - ${txt.substring(0, 38)}... - సెక్షన్ 73 & 74 (అక్రమ నిర్మాణాలు, అనధికార లేఅవుట్లు).`,
          ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 73 (అక్రమ కట్టడాల తొలగింపు) & సెక్షన్ 74 (అనధికార లేఅవుట్లు & జరిమానాలు). 2) క్షేత్రస్థాయి పరిశీలన నివేదిక, తేదీ: ${letterDate}.`,
          body: `ఆర్యా / నోటీసు గ్రహీత,\n\nమా ${officeName} గ్రామ పంచాయతీ పరిధిలో చట్ట విరుద్ధంగా మరియు గ్రామ పంచాయతీ అనుమతి లేకుండా చేపట్టబడిన నిర్మాణాలపై తక్షణ చర్యలు తీసుకోవలసి ఉన్నది.\n\nసమస్య వివరములు: ${txt}\n\nతెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 73 ప్రకారం గ్రామ పంచాయతీ అనుమతి లేని కట్టడాలు మరియు సెక్షన్ 74 ప్రకారం అనధికార లేఅవుట్లపై నోటీసులు జారీ చేసి తగిన జరిమానా విధించుటకు మరియు ఆస్తులను నిరోధించుటకు జీపీకి పూర్తి చట్టబద్ధమైన అధికారాలు కలవు.\n\nకావున, సంబంధిత వ్యక్తులకు చట్టప్రకారం నోటీసులు జారీ చేసి పనులను వెంటనే నిలిపివేయవలసిందిగా ఆదేశించుచున్నాము.`
        },
        {
          subject: `పన్నుల వసూలు & రికవరీ నివేదిక - ${txt.substring(0, 38)}... - సెక్షన్ 61-70 & 195 (ఇంటి పన్ను మరియు రెవెన్యూ బకాయిలు).`,
          ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 61-70 (ఇంటి పన్ను అసెస్‌మెంట్) & సెక్షన్ 195/279 (రెవెన్యూ బకాయిల వలె రికవరీ). 2) పంచాయతీ ట్యాక్స్ రిజిస్టర్.`,
          body: `మహాశయా,\n\nగ్రామ పంచాయతీ అభివృద్ధికి ప్రధాన వనరు అయిన ఇంటి పన్నులు మరియు నాన్-ట్యాక్స్ రెవెన్యూ వసూళ్లపై ప్రత్యేక దృష్టి పెట్టడం జరిగినది.\n\nప్రస్తుత అంశము: ${txt}\n\nతెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 సెక్షన్ 61 నుండి 70 వరకు గల నిబంధనల ప్రకారం ప్రతి భవన యజమాని వార్షిక ఇంటి పన్నును సకాలంలో చెల్లಿಸవలెను. గడువులోగా చెల్లించనిచో సెక్షన్ 195 మరియు 279 ప్రకారం రెవెన్యూ బకాయిల వలె ఆస్తుల జప్తు మరియు రికవరీ చర్యలు చేపట్టబడును.\n\nసదరు బకాయిదారులకు తుది డిమాండ్ నోటీసులు జారీ చేయడమైనది.`
        }
      ]);
    } else if (officeLevel === "mpdo") {
      setDraftOptions([
        {
          subject: `మండల ప్రజా పరిషత్ ప్రొసీడింగ్స్ - ${txt.substring(0, 42)}... - తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 సెక్షన్ 119-195 నిబంధనలు.`,
          ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 119-195 (మండల పరిషత్ అధికారాలు & విధులు). 2) MPDO కార్యాలయ సర్క్యులర్ తేదీ: ${letterDate}.`,
          body: `పై విషయము మరియు సూచికను పురస్కరించుకొని ${mandalName} మండలంలోని సమస్త గ్రామ పంచాయతీ కార్యదర్శులకు మరియు సర్పంచులకు జారీ చేయు ప్రొసీడింగ్స్ ఉత్తర్వులు:\n\n"${txt}"\n\nతెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 నిర్దేశించిన విధులకు అనుగుణంగా ప్రతి గ్రామ పంచాయతీ పారిశుద్ధ్యం, ట్యాక్స్ వసూళ్లు మరియు రికార్డుల నిర్వహణ సక్రమంగా చేపట్టవలెను. ప్రభుత్వ ప్రాధాన్యతా కార్యక్రమాల అమలులో ఎలాంటి నిర్లక్ష్యమును సహించేది లేదు.\n\nకావున ఈ ఉత్తర్వులు అందిన వెంటనే సంబంధిత నివేదికను ఈ కార్యాలయంలో సమర్పించవలెను.`
        },
        {
          subject: `షోకాజ్ నోటీసు / అధికారిక ఉత్తర్వు - ${txt.substring(0, 38)}... - సెక్షన్ 42, 43 & 268 (కార్యదర్శి విధులు మరియు విధుల్లో ఆటంకం).`,
          ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 42 & 43 (పంచాయతీ కార్యదర్శి విధులు) & సెక్షన్ 268 (విధులకు ఆటంకం). 2) తనిఖీ నివేదిక సంఖ్య: MPDO/ADM/2026.`,
          body: `ఉత్తర్వు: ${mandalName} మండల పరిధిలో ప్రభుత్వ కార్యక్రమాల అమలు మరియు విధి నిర్వహణలో చోటుచేసుకున్న లోపములపై జారీ చేయబడుచున్నది:\n\nవివరములు: ${txt}\n\nతెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 సెక్షన్ 43 మరియు సెక్షన్ 268 ప్రకారం విధి నిర్వహణలో నిర్లక్ష్యం వహించినా లేదా అధికార విధులకు ఆటంకం కలిగించినా తగిన చట్టపరమైన చర్యలు తీసుకోబడతాయి.\n\nకావున, సదరు అంశంపై రెండు రోజుల్లోగా తగిన వివరణను రాతపూర్వకంగా సమర్పించాలని ఆదేశించడమైనది.`
        },
        {
          subject: `షెడ్యూల్డ్ ప్రాంతాలు (PESA) / నిధుల మంజూరు - ${txt.substring(0, 38)}... - సెక్షన్ 244-251 & 252-260 (ఆర్థిక సంఘం మరియు పెసా చట్టం).`,
          ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 244-251 (ఆర్థిక సంఘం) & సెక్షన్ 252-260 (షెడ్యూల్డ్ ఏరియాలు - PESA). 2) మండల పరిషత్ తీర్మానం.`,
          body: `ప్రొసీడింగ్స్: మండల ప్రజా పరిషత్ అభివృద్ధి అధికారి (MPDO), ${mandalName} వారి ఉత్తర్వులు.\n\nప్రస్తావన: ${txt}\n\nతెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 లోని ఆర్థిక నిబంధనలు (సెక్షన్ 244-251) మరియు షెడ్యూల్డ్ ప్రాంతాల (PESA) ప్రత్యేక అధికారాల (సెక్షన్ 252-260) మార్గదర్శకాలకు అనుగుణంగా, మండల పరిషత్ సాధారణ నిధుల నుండి సదరు అభివృద్ధి పని నిమిత్తం పరిపాలనా అనుమతి మంజూరు చేయడమైనది.\n\nనిబంధనల ప్రకారం పనులు పూర్తి చేసి యుటిలైజేషన్ సర్టిఫికేట్ (UC) మరియు గ్రామ సభ తీర్మాన ప్రతిని సమర్పించవలసిందిగా సూచించడమైనది.`
        }
      ]);
    } else {
      // MPO Office Level (మండల పంచాయతీ అధికారి)
      if (mpoTarget === "dpo") {
        setDraftOptions([
          {
            subject: `మండల పంచాయతీ అధికారి (MPO) నివేదిక / మెమో టు DPO - ${txt.substring(0, 35)}... - సెక్షన్ 32, 37 & 195.`,
            ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 32 & 37 (రికార్డులు & తనిఖీలు). 2) DPO గారి సర్క్యులర్, తేదీ: ${letterDate}.`,
            body: `గౌరవనీయులైన జిల్లా పంచాయతీ అధికారి (DPO) గారికి,\n\nసమర్పించు నివేదిక ఏమనగా, ${mandalName} మండల పరిధిలోని గ్రామ పంచాయతీలలో ${txt} కు సంబంధించి క్షేత్రస్థాయి పరిశీలన నిర్వహించడం జరిగినది.\n\nతెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 నిబంధనల ప్రకారం గ్రామ పంచాయతీల రికార్డులు, ట్యాక్స్ వసూళ్లు మరియు అభివృద్ధి పనుల పురోగతిని సమీక్షించి ఈ నివేదికను తమరి పరిశీలనార్థం సమర్పించుచున్నాము. తదుపరి ఆదేశాలకోసం విన్నవించడమైనది.`
          },
          {
            subject: `MPO నుండి DPO గారికి ప్రతిపాదన / అభ్యర్థన - ${txt.substring(0, 35)}... - సెక్షన్ 58 & 195.`,
            ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 58 & 195. 2) జీపీ తీర్మానం.`,
            body: `గౌరవనీయులైన జిల్లా పంచాయతీ అధికారి (DPO) గారికి,\n\nఅంశం: ${txt}\n\nమండలంలోని గ్రామ పంచాయతీల పరిధిలో అత్యవసరంగా చేపట్టవలసిన పనులు మరియు పాలనాపరమైన అనుమతుల నిమిత్తం ఈ ప్రతిపాదనను తమరికి సమర్పించడమైనది. నిబంధనల ప్రకారం తగిన ఉత్తర్వులు జారీ చేయవలసిందిగా కోరడమైనది.`
          },
          {
            subject: `MPO రెవెన్యూ & బకాయిల రికవరీ నివేదిక to DPO - ${txt.substring(0, 35)}... - సెక్షన్ 61-70.`,
            ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 61-70 (ట్యాక్స్ అసెస్‌మెంట్). 2) మండల ట్యాక్స్ రిపోర్ట్.`,
            body: `గౌరవనీయులైన జిల్లా పంచాయతీ అధికారి (DPO) గారికి,\n\n${mandalName} మండల పరిధిలో ఇంటి పన్నులు మరియు నాన్-ట్యాక్స్ రెవెన్యూ వసూళ్ల ప్రగతి నివేదిక:\n\nవివరములు: ${txt}\n\nచట్ట నిబంధనల ప్రకారం బకాయిదారులపై రెవెన్యూ రికవరీ చర్యలు వేగవంతం చేయడం జరిగినది. పూర్తి వివరాలు తమరి అవగాహనార్థం నివేదించడమైనది.`
          }
        ]);
      } else if (mpoTarget === "dlpo") {
        setDraftOptions([
          {
            subject: `మండల పంచాయతీ అధికారి (MPO) నివేదిక / మెమో టు DLPO - ${txt.substring(0, 35)}... - సెక్షన్ 32, 37 & 195.`,
            ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 32 & 37. 2) DLPO గారి సర్క్యులర్, తేదీ: ${letterDate}.`,
            body: `గౌరవనీయులైన డివిజనల్ పంచాయతీ అధికారి (DLPO) గారికి,\n\nసమర్పించు నివేదిక ఏమనగా, ${mandalName} మండల పరిధిలోని గ్రామ పంచాయతీలలో ${txt} కు సంబంధించి క్షేత్రస్థాయి పరిశీలన నిర్వహించడం జరిగినది.\n\nతెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 నిబంధనల ప్రకారం గ్రామ పంచాయతీల రికార్డులు మరియు అభివృద్ధి పనుల పురోగతిని సమీక్షించి ఈ నివేదికను తమరి పరిశీలనార్థం సమర్పించుచున్నాము.`
          },
          {
            subject: `MPO నుండి DLPO గారికి ప్రతిపాదన / అభ్యర్థన - ${txt.substring(0, 35)}... - సెక్షన్ 58 & 195.`,
            ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 58 & 195. 2) జీపీ తీర్మానం.`,
            body: `గౌరవనీయులైన డివిజనల్ పంచాయతీ అధికారి (DLPO) గారికి,\n\nఅంశం: ${txt}\n\nమండలంలోని గ్రామ పంచాయతీల పరిధిలో అత్యవసరంగా చేపట్టవలసిన పనులు మరియు పాలనాపరమైన అనుమతుల నిమిత్తం ఈ ప్రతిపాదనను తమరికి సమర్పించడమైనది. తగిన ఉత్తర్వులు జారీ చేయవలసిందిగా కోరడమైనది.`
          },
          {
            subject: `MPO డివిజనల్ సమీక్షా నివేదిక to DLPO - ${txt.substring(0, 35)}... - సెక్షన్ 61-70.`,
            ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 61-70. 2) డివిజనల్ మీటింగ్ మినిట్స్.`,
            body: `గౌరవనీయులైన డివిజనల్ పంచాయతీ అధికారి (DLPO) గారికి,\n\n${mandalName} మండల పరిధిలో ఇంటి పన్నులు మరియు గ్రామ నిధి వసూళ్ల ప్రగతి నివేదిక:\n\nవివరములు: ${txt}\n\nనిబంధనల ప్రకారం బకాయిదారులపై రికవరీ చర్యలు వేగవంతం చేయడం జరిగినది. పూర్తి వివరాలు తమరి పరిశీలనార్థం నివేదించడమైనది.`
          }
        ]);
      } else if (mpoTarget === "ps") {
        setDraftOptions([
          {
            subject: `MPO షోకాజ్ నోటీసు to పంచాయతీ కార్యదర్శి (PS) - ${txt.substring(0, 35)}... - సెక్షన్ 42 & 43.`,
            ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 42 & 43 (కార్యదర్శి విధులు & బాధ్యతలు). 2) MPO తనిఖీ నివేదిక.`,
            body: `మండల పంచాయతీ అధికారి (MPO), ${mandalName} వారి ద్వారా పంచాయతీ కార్యదర్శికి జారీ చేయబడు షోకాజ్ మెమో:\n\nఅంశం: ${txt}\n\nతెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 సెక్షన్ 42 మరియు 43 ప్రకారం గ్రామ పంచాయతీ కార్యదర్శి తన విధులను, రికార్డుల నిర్వహణను మరియు పారిశుద్ధ్య పనులను సక్రమంగా నిర్వహించవలెను. విధి నిర్వహణలో చోటుచేసుకున్న ఈ వైఫల్యంపై రెండు రోజుల్లోగా తగిన వివరణను సమర్పించవలసిందిగా ఆదేశించడమైనది.`
          },
          {
            subject: `MPO మెమో to పంచాయతీ కార్యదర్శి - ట్యాక్స్ వసూళ్లు & రికార్డులు - సెక్షన్ 61-70.`,
            ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 61-70 & 195. 2) మండల సమీక్షా సమావేశం.`,
            body: `మండల పంచాయతీ అధికారి (MPO) ఉత్తర్వులు / మెమో:\n\nగ్రామ పంచాయతీ కార్యదర్శికి సూచన: ${txt}\n\nగ్రామ పంచాయతీ పరిధిలో ఇంటి పన్నుల వసూలు మరియు గ్రామ నిధి (Gram Panchayat Fund) రికార్డులను వెంటనే అప్‌డేట్ చేసి, నివేదికను ఈ కార్యాలయంలో అందజేయవలెను. నిర్లక్ష్యం వహిస్తే శాఖాపరమైన చర్యలు ఉంటాయి.`
          },
          {
            subject: `MPO అత్యవసర ఆదేశాలు to పంచాయతీ కార్యదర్శి - ${txt.substring(0, 35)}... - సెక్షన్ 268.`,
            ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 268. 2) ప్రభుత్వ ఆదేశాలు.`,
            body: `మండల పంచాయతీ అధికారి (MPO), ${mandalName} వారి హెచ్చరిక మెమో:\n\nవిషయము: ${txt}\n\nప్రభుత్వ ప్రాధాన్యతా కార్యక్రమాలు మరియు గ్రామ సభల నిర్వహణలో కార్యదర్శి ప్రదర్శించిన అలసత్వంపై తీవ్రంగా స్పందిస్తూ, తక్షణమే సదరు పనులను పూర్తి చేసి కంప్లైయన్స్ రిపోర్ట్ సమర్పించాలని ఆదేశించడమైనది.`
          }
        ]);
      } else {
        setDraftOptions([
          {
            subject: `MPO అధికారిక నోటీసు to సర్పంచ్ - ${txt.substring(0, 35)}... - సెక్షన్ 58 & 73 (అక్రమ కట్టడాలు).`,
            ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 58 (గ్రామ నిధి) & సెక్షన్ 73 (అక్రమ నిర్మాణాలు). 2) గ్రామస్థుల ఫిర్యాదు.`,
            body: `మండల పంచాయతీ అధికారి (MPO), ${mandalName} వారి ద్వారా గ్రామ సర్పంచ్‌కు జారీ చేయబడు అధికారిక నోటీసు:\n\nవివరములు: ${txt}\n\nతెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 నిబంధనలకు విరుద్ధంగా జీపీ పరిధిలో జరుగుతున్న అనధికార పనులు మరియు నిధుల వినియోగంపై తక్షణమే వివరణ ఇవ్వవలసిందిగా కోరడమైనది. నిబంధనలను పాటించనిచో చట్టపరమైన చర్యలు తీసుకోబడతాయి.`
          },
          {
            subject: `MPO మెమో to సర్పంచ్ - గ్రామ నిధులు & అభివృద్ధి పనులు - సెక్షన్ 52 & 58.`,
            ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 52 & 58. 2) ఆడిట్ అభ్యంతరాలు.`,
            body: `మండల పంచాయతీ అధికారి (MPO) ఉత్తర్వులు:\n\nగ్రామ పంచాయతీ సర్పంచ్‌కు జారీ చేయబడు మెమో: ${txt}\n\nగ్రామ నిధి (Gram Panchayat Fund) మరియు 15వ ఆర్థిక సంఘం నిధుల వ్యయములో పంచాయతీ తీర్మానాలు మరియు చట్ట నిబంధనలను కచ్చితంగా పాటించవలెను.`
          },
          {
            subject: `MPO హెచ్చరిక నోటీసు to సర్పంచ్ - విధి నిర్వహణ & గ్రామ సభలు - సెక్షన్ 6 & 7.`,
            ref: `1) తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 - సెక్షన్ 6 & 7 (గ్రామ సభ). 2) మండల స్థాయి సమీక్ష.`,
            body: `మండల పంచాయతీ అధికారి (MPO), ${mandalName} వారి హెచ్చరిక నోటీసు:\n\nవిషయం: ${txt}\n\nనిర్ణీత కాలపరిమితిలో గ్రామ సభల నిర్వహణ మరియు పారిశుద్ధ్య నిర్వహణ చేపట్టడంలో సర్పంచ్ ప్రత్యేక చొరవ తీసుకోవాలని సూచించడమైనది.`
          }
        ]);
      }
    }
  };

  useEffect(() => {
    generateDrafts();
  }, [officeLevel, mpoTarget, letterDate, officeName, mandalName, rawTopic]);

  const activeDraft = draftOptions[draftIndex - 1] || { subject: "", ref: "", body: "" };

  const handleCopyLetter = () => {
    const textToCopy = `${letterNo} | తేదీ: ${letterDate}\nTo,\n${toWhom}\n\nవిషయము: ${activeDraft.subject}\nసూచిక: ${activeDraft.ref}\n\n${activeDraft.body}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedLetter(true);
    setTimeout(() => setCopiedLetter(false), 2000);
    if (addToast) addToast("✅ లేఖ వివరాలు క్లిప్‌బోర్డ్‌కి కాపీ అయ్యాయి!");
  };

  const handleDownloadWord = () => {
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
        <title>${activeDraft.subject}</title>
        <!--[if gte mso 9]>
        <xml>
         <o:DocumentProperties>
          <o:Author>E-Vedhika - Mana Panchayath (ఈ-వేదిక)</o:Author>
          <o:Company>తెలంగాణ ప్రభుత్వం - ఈ-వేదిక</o:Company>
          <o:Title>${activeDraft.subject}</o:Title>
         </o:DocumentProperties>
        </xml>
        <![endif]-->
      </head>
      <body style="font-family: 'Times New Roman', 'Nirmala UI', serif; padding: 20px; font-size: 12pt; color: #000;">
        <div style="text-align: center; border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 20px;">
          <p style="font-size: 11pt; font-weight: bold; margin: 0;">తెలంగాణ ప్రభుత్వం (Government of Telangana)</p>
          <h2 style="font-size: 14pt; color: #0d3b66; margin: 5px 0;">${officeLevel === 'gp' ? `గ్రామ పంచాయతీ కార్యాలయం, ${officeName}` : officeLevel === 'mpdo' ? `${mandalName} మండల ప్రజా పరిషత్` : `మండల పంచాయతీ అధికారి (MPO) కార్యాలయం, ${mandalName}`}</h2>
          <p style="font-size: 10pt; margin: 0;">మండలం: ${mandalName}, జిల్లా: ${districtName}</p>
        </div>
        <table width="100%" style="font-weight: bold; font-size: 11pt; margin-bottom: 15px;">
          <tr>
            <td align="left">${letterNo}</td>
            <td align="right">తేదీ: ${letterDate}</td>
          </tr>
        </table>
        <div style="font-size: 11pt; font-weight: bold; margin-bottom: 15px;">
          <p>To,</p>
          <p style="margin-left: 20px;">${toWhom}</p>
          <p style="margin-left: 20px; font-weight: normal;">${officeLevel === 'gp' ? `${mandalName} మండలం, ${districtName} జిల్లా.` : `${districtName} జిల్లా.`}</p>
        </div>
        <div style="font-size: 11pt; margin-bottom: 15px;">
          <p><strong>విషయము:</strong> ${activeDraft.subject}</p>
          <p><strong>సూచిక:</strong> ${activeDraft.ref}</p>
        </div>
        <div style="font-size: 11pt; line-height: 1.8; white-space: pre-wrap; margin-bottom: 40px; text-align: justify;">
          ${activeDraft.body}
        </div>
        <div style="font-size: 11pt; margin-bottom: 25px;">
          <p>Thanking you,</p>
        </div>
        <table width="100%" style="font-size: 11pt; font-weight: bold; margin-top: 40px;">
          <tr>
            <td align="right" valign="top" style="text-align: right;">
              <p style="margin: 0; font-weight: bold;">తమ విధేయుడు,</p>
              <br/><br/><br/>
              <p style="margin: 0; font-weight: bold;">
                ${sigMode === 'SEC_ONLY' ? 'పంచాయతీ కార్యదర్శి' : sigMode === 'SARP_SEC' ? 'సర్పంచ్ & పంచాయతీ కార్యదర్శి' : sigMode === 'SARP_UPA_SEC' ? 'సర్పంచ్, ఉప సర్పంచ్ & కార్యదర్శి' : sigMode === 'MPDO_ONLY' ? 'మండల ప్రజా పరిషత్ అభివృద్ధి అధికారి' : sigMode === 'MPDO_SUPT' ? 'సూపరింటెండెంట్ & MPDO' : sigMode === 'MPO_ONLY' ? 'మండల పంచాయతీ అధికారి' : sigMode === 'MPDO_MPO' ? 'MPDO & మండల పంచాయతీ అధికారి' : 'మండల పంచాయతీ అధికారి & DPO'}
              </p>
              <p style="margin: 3px 0 0 0; font-weight: normal; font-size: 10pt;">${officeName.includes(mandalName) ? officeName + '.' : officeName + ', ' + mandalName + '.'}</p>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `E-Vedhika_Official_Letter_${officeName}_${Date.now()}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (addToast) addToast("✅ E-Vedhika Author మెటాడేటా మరియు తెలుగు ఫాంట్‌తో MS Word (.doc) డౌన్‌లోడ్ అయింది!");
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <style>{`
        @page {
          size: ${pageSize === 'Legal' ? 'legal portrait' : pageSize === 'A5' ? 'a5 portrait' : 'A4 portrait'};
          margin: 15mm;
        }
        @media print {
          body * { visibility: hidden !important; }
          #deskPrintArea, #deskPrintArea * { visibility: visible !important; }
          #deskPrintArea {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            box-shadow: none !important;
          }
        }
      `}</style>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#030d22] via-[#091f48] to-[#04112c] border-2 border-amber-400/30 rounded-2xl p-4 sm:p-6 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-bold mb-2">
              ⭐ స్మార్ట్ అధికారిక లేఖల జనరేటర్ (Smart Official Letters)
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white flex flex-wrap items-center gap-2">
              <span>గ్రామ పంచాయతీ, MPDO & MPO అధికారిక లేఖలు, నోటీసులు & ప్రొసీడింగ్స్</span>
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 సెక్షన్లతో కూడిన అధికారిక లేఖలు, మెమోలు మరియు ప్రింట్ ప్రివ్యూ.
            </p>
          </div>
          {!defaultOfficeLevel && (
            <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 flex-wrap">
              <button
                onClick={() => {
                  setOfficeLevel("gp");
                  setOfficeName("రాంపూర్");
                  setLetterNo("లేఖ నెం: 142/GP-RMP/2026");
                  setToWhom("గౌరవనీయులైన మండల ప్రజా పరిషత్ అభివృద్ధి అధికారి (MPDO) గారికి,");
                  setSigMode("SARP_SEC");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  officeLevel === "gp" ? "bg-blue-600 text-white shadow" : "text-slate-400 hover:text-white"
                }`}
              >
                <Building size={14} /> 🏢 గ్రామ పంచాయతీ
              </button>
              <button
                onClick={() => {
                  setOfficeLevel("mpdo");
                  setOfficeName(`${mandalName} మండల ప్రజా పరిషత్`);
                  setLetterNo("నెం: MPDO/ADM/2026");
                  setToWhom("మండలంలోని సమస్త గ్రామ పంచాయతీ కార్యదర్శులకు / సర్పంచులకు,");
                  setSigMode("MPDO_ONLY");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  officeLevel === "mpdo" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
                }`}
              >
                <Landmark size={14} /> 🏛️ MPDO కార్యాలయం
              </button>
              <button
                onClick={() => {
                  setOfficeLevel("mpo");
                  setOfficeName(`ఎం.పి.డి.ఓ. కార్యాలయం, ${mandalName}`);
                  setLetterNo("మెమో నెం: MPO/CHV/2026");
                  setToWhom("గౌరవ జిల్లా పంచాయతీ అధికారి గారు,");
                  setSigMode("MPO_ONLY");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  officeLevel === "mpo" ? "bg-teal-600 text-white shadow" : "text-slate-400 hover:text-white"
                }`}
              >
                <FileCheck size={14} /> 📋 MPO డెస్క్ (నోటీసులు/మెమోలు)
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Config Panel */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
            <FileText size={16} className="text-blue-600" /> లేఖ వివరాలు & ఇన్‌పుట్ (Letter Settings)
          </h2>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 font-medium leading-relaxed">
            <strong>💡 గమనిక:</strong> ఇక్కడ చూపిన వివరాలు (రాంపూర్, లేఖ నెం మొదలైనవి) కేవలం ఉదాహరణకు (Ex / Example) మాత్రమే. మీ స్వంత గ్రామం, కార్యాలయం లేదా సమస్యకు తగినట్లుగా వాటిని ఎడిట్ చేసుకోవచ్చు.
          </div>

          <div className="space-y-3">
            {officeLevel === "mpo" && (
              <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 space-y-2">
                <label className="text-xs font-black text-teal-900 block">
                  📋 MPO నోటీస్ / మెమో గ్రహీత (MPO Recipient):
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {[
                    { id: "dpo", label: "DPO గారికి" },
                    { id: "dlpo", label: "DLPO గారికి" },
                    { id: "ps", label: "కార్యదర్శికి (PS)" },
                    { id: "sarpanch", label: "సర్పంచ్‌కి" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setMpoTarget(t.id as any);
                        if (t.id === "dpo") {
                          setToWhom("గౌరవ జిల్లా పంచాయతీ అధికారి గారు,");
                          setLetterNo("మెమో నెం: MPO/DPO/2026");
                        } else if (t.id === "dlpo") {
                          setToWhom("గౌరవ డివిజనల్ పంచాయతీ అధికారి గారు,");
                          setLetterNo("మెమో నెం: MPO/DLPO/2026");
                        } else if (t.id === "ps") {
                          setToWhom(`గ్రామ పంచాయతీ కార్యదర్శి, ${officeName} గారికి,`);
                          setLetterNo("షోకాజ్ నెం: MPO/PS/2026");
                        } else {
                          setToWhom(`గ్రామ పంచాయతీ సర్పంచ్, ${officeName} గారికి,`);
                          setLetterNo("నోటీస్ నెం: MPO/SARP/2026");
                        }
                      }}
                      className={`py-2 rounded-lg text-xs font-black transition cursor-pointer border ${
                        mpoTarget === t.id
                          ? "bg-teal-700 text-white border-teal-700 shadow"
                          : "bg-white text-teal-800 border-teal-200 hover:bg-teal-100"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">గ్రామం / కార్యాలయం పేరు (Ex: రాంపూర్)</label>
              <input
                type="text"
                value={officeName}
                onChange={(e) => setOfficeName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">మండలం (Mandal)</label>
                <input
                  type="text"
                  value={mandalName}
                  onChange={(e) => setMandalName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">జిల్లా (District)</label>
                <input
                  type="text"
                  value={districtName}
                  onChange={(e) => setDistrictName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">లేఖ నెం (Letter No)</label>
                <input
                  type="text"
                  value={letterNo}
                  onChange={(e) => setLetterNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">తేదీ (Date)</label>
                <input
                  type="text"
                  value={letterDate}
                  onChange={(e) => setLetterDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">ఎవరికి రాస్తున్నారు (To Address)</label>
              <input
                type="text"
                value={toWhom}
                onChange={(e) => setToWhom(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">సమస్య / సబ్జెక్ట్ అంశం (Topic / Issue)</label>
              <textarea
                rows={3}
                value={rawTopic}
                onChange={(e) => setRawTopic(e.target.value)}
                placeholder="ఉదా: 3వ వార్డులో బోరు మోటార్ మరమ్మతు కొరకు..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            {/* Draft Option Selectors */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">డ్రాఫ్ట్ వేరియంట్ ఎంచుకోండి (Draft Options)</label>
              <div className="grid grid-cols-3 gap-1.5">
                {[1, 2, 3].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setDraftIndex(idx)}
                    className={`py-2 rounded-xl text-xs font-black transition cursor-pointer border ${
                      draftIndex === idx
                        ? "bg-[#0d3b66] text-white border-[#0d3b66] shadow"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    వేరియంట్ {idx}
                  </button>
                ))}
              </div>
            </div>

            {/* Signature Mode */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">సంతకాల మోడ్ (Signature Authority)</label>
              <select
                value={sigMode}
                onChange={(e) => setSigMode(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="SARP_SEC">సర్పంచ్ & పంచాయతీ కార్యదర్శి (Sarpanch & Secretary)</option>
                <option value="SARP_UPA_SEC">సర్పంచ్, ఉప సర్పంచ్ & కార్యదర్శి</option>
                <option value="SEC_ONLY">పంచాయతీ కార్యదర్శి మాత్రమే (Secretary Only)</option>
                <option value="MPDO_ONLY">మండల పరిషత్ అభివృద్ధి అధికారి (MPDO)</option>
                <option value="MPDO_SUPT">MPDO & సూపరింటెండెంట్</option>
                <option value="MPO_ONLY">మండల పంచాయతీ అధికారి (MPO Only)</option>
                <option value="MPDO_MPO">MPDO & మండల పంచాయతీ అధికారి (MPO)</option>
                <option value="MPO_DPO">MPO & జిల్లా పంచాయతీ అధికారి (DPO)</option>
              </select>
            </div>

            {/* Page Size & Print Actions */}
            <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100">
              <div className="flex items-center gap-1">
                {(['A4', 'Legal', 'A5'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setPageSize(sz)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                      pageSize === sz ? "bg-amber-500 text-slate-950 font-black" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={handleDownloadWord}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer shadow-xs"
                >
                  <FileText size={14} />
                  <span>వర్డ్ (Word)</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyLetter}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  {copiedLetter ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  <span>{copiedLetter ? "కాపీ అయింది!" : "కాపీ"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer shadow-xs"
                >
                  <Printer size={14} />
                  <span>ప్రింట్</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Print Preview Area */}
        <div className="lg:col-span-7 bg-slate-100 rounded-2xl border border-slate-300 p-4 sm:p-6 overflow-x-auto flex justify-center">
          <div
            id="deskPrintArea"
            className="bg-white w-full max-w-[210mm] min-h-[297mm] p-8 sm:p-12 shadow-xl rounded-xl border border-slate-200 text-slate-900 font-serif flex flex-col justify-between relative"
          >
            {/* Letter Header */}
            <div className="space-y-4">
              <div className="text-center border-b-2 border-slate-900 pb-4 space-y-1">
                <p className="text-xs font-black uppercase tracking-widest text-slate-600">తెలంగాణ ప్రభుత్వం (Government of Telangana)</p>
                <h3 className="text-lg sm:text-xl font-black text-[#0d3b66]">
                  {officeLevel === 'gp' ? `గ్రామ పంచాయతీ కార్యాలయం, ${officeName}` : officeLevel === 'mpdo' ? `${mandalName} మండల ప్రజా పరిషత్` : `మండల పంచాయతీ అధికారి (MPO) కార్యాలయం, ${mandalName}`}
                </h3>
                <p className="text-xs font-bold text-slate-700">
                  మండలం: {mandalName}, జిల్లా: {districtName}
                </p>
              </div>

              {/* Letter No & Date */}
              <div className="flex items-center justify-between text-xs font-black pt-2 border-b border-slate-200 pb-2">
                <span>{letterNo}</span>
                <span>తేదీ: {letterDate}</span>
              </div>

              {/* To Address */}
              <div className="text-xs font-bold space-y-0.5 pt-2">
                <p>To,</p>
                <p className="font-black text-slate-900 pl-4">{toWhom}</p>
                <p className="pl-4 font-normal text-slate-700">{officeLevel === 'gp' ? `${mandalName} మండలం, ${districtName} జిల్లా.` : `${districtName} జిల్లా.`}</p>
              </div>

              {/* Subject & Reference */}
              <div className="space-y-2 text-xs pt-2">
                <p className="font-black leading-relaxed">
                  <span className="underline">విషయము:</span> {activeDraft.subject}
                </p>
                <p className="font-bold leading-relaxed">
                  <span className="underline">సూచిక:</span> {activeDraft.ref}
                </p>
              </div>

              {/* Body */}
              <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap pt-4 font-medium text-slate-800 text-justify">
                {activeDraft.body}
              </div>
            </div>

            {/* Letter Footer Signatures */}
            <div className="pt-12 mt-8 border-t border-slate-200">
              <p className="text-xs font-bold mb-6">Thanking you,</p>
              <div className="flex justify-end text-xs font-bold">
                <div className="text-right space-y-4">
                  <p className="font-black">తమ విధేయుడు,</p>
                  <div className="h-14" />
                  <div className="space-y-1">
                    <p className="font-black">
                      {sigMode === 'SEC_ONLY' && 'పంచాయతీ కార్యదర్శి'}
                      {sigMode === 'SARP_SEC' && 'సర్పంచ్ & పంచాయతీ కార్యదర్శి'}
                      {sigMode === 'SARP_UPA_SEC' && 'సర్పంచ్, ఉప సర్పంచ్ & కార్యదర్శి'}
                      {sigMode === 'MPDO_ONLY' && 'మండల ప్రజా పరిషత్ అభివృద్ధి అధికారి (MPDO)'}
                      {sigMode === 'MPDO_SUPT' && 'సూపరింటెండెంట్ & MPDO'}
                      {sigMode === 'MPO_ONLY' && 'మండల పంచాయతీ అధికారి'}
                      {sigMode === 'MPDO_MPO' && 'MPDO & మండల పంచాయతీ అధికారి'}
                      {sigMode === 'MPO_DPO' && 'మండల పంచాయతీ అధికారి & జిల్లా పంచాయతీ అధికారి (DPO)'}
                    </p>
                    <p className="font-normal text-[11px] text-slate-700">{officeName.includes(mandalName) ? `${officeName}.` : `${officeName}, ${mandalName}.`}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 2. PORTAL GATEWAY TOOL
export function PortalGatewayTool({ addToast }: { addToast?: (msg: string) => void }) {
  const portals = [
    { name: "తెలంగాణ ఈ-పంచాయత్ పోర్టల్", url: "https://epanchayat.telangana.gov.in/", cat: "GP Portal", desc: "ఇంటి పన్నులు, ఆస్తుల నమోదు & DSR రిపోర్టింగ్" },
    { name: "ధరణి పోర్టల్ (Dharani Telangana)", url: "https://dharani.telangana.gov.in/", cat: "Land Records", desc: "భూ రికార్డులు, మ్యుటేషన్ & రిజిస్ట్రేషన్ సేవలు" },
    { name: "CFMS తెలంగాణ ట్రెజరీ", url: "https://cfms.telangana.gov.in/", cat: "Treasury", desc: "జీతాలు, బిల్లులు మరియు PFMS ట్రెజరీ ట్రాకింగ్" },
    { name: "జనన & మరణాల నమోదు (UBD Portal)", url: "https://crsorgi.gov.in/", cat: "Birth & Death", desc: "జనన మరియు మరణ ధ్రువీకరణ పత్రాల ఆన్‌లైన్ జారీ" },
    { name: "ఈ-గ్రామ స్వరాజ్ (eGramSwaraj)", url: "https://egramswaraj.gov.in/", cat: "Central Portal", desc: "గ్రామ పంచాయతీ డెవలప్‌మెంట్ ప్లాన్ (GPDP) & ఆడిట్" },
    { name: "ఆడిట్ ఆన్‌లైన్ (AuditOnline)", url: "https://auditonline.gov.in/", cat: "Audit", desc: "గ్రామ పంచాయతీ వార్షిక ఆడిట్ నివేదికల నిర్వహణ" }
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <h2 className="text-xl sm:text-2xl font-black mb-2">లైవ్ ప్రభుత్వ పోర్టల్స్ గేట్‌వే (Live Government Portals Gateway)</h2>
        <p className="text-xs sm:text-sm text-slate-200">
          పంచాయతీ కార్యదర్శులు మరియు ఆపరేటర్లు నిత్యం ఉపయోగించే అధికారిక ప్రభుత్వ వెబ్‌సైట్లకు తక్షణ కనెక్టివిటీ.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {portals.map((p, idx) => (
          <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
            <div className="space-y-2">
              <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-wider">
                {p.cat}
              </span>
              <h3 className="text-sm font-black text-slate-900">{p.name}</h3>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">{p.desc}</p>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> లైవ్ (Online)
              </span>
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#0d3b66] hover:bg-blue-800 text-white rounded-xl text-xs font-bold transition"
              >
                <span>ఓపెన్</span> <ExternalLink size={12} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 3. PAYMENT VOUCHER TOOL
export function PaymentVoucherTool({ addToast }: { addToast?: (msg: string) => void }) {
  const [gpName, setGpName] = useState("రాంపూర్");
  const [voucherNo, setVoucherNo] = useState("04/2026");
  const [date, setDate] = useState(() => getTodayDDMMYYYY());
  const [paidTo, setPaidTo] = useState("శ్రీ వెంకటేశ్వర ఎలక్ట్రికల్ వర్క్స్");
  const [amount, setAmount] = useState("28000");
  const [desc, setDesc] = useState("3వ వార్డులో కాలిపోయిన బోరు మోటార్ వైండింగ్ మరియు కొత్త స్టార్టర్ బాక్స్ కొనుగోలు వ్యయం.");
  const [fundHead, setFundHead] = useState("15వ ఆర్థిక సంఘం నిధులు (15th FC Tied Fund)");

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-black text-slate-900">గ్రామ పంచాయతీ అధికారిక చెల్లింపు వోచర్ (GP Payment Voucher)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">గ్రామ పంచాయతీ పేరు</label>
            <input type="text" value={gpName} onChange={(e) => setGpName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">వోచర్ నెం & తేదీ</label>
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={voucherNo} onChange={(e) => setVoucherNo(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />
              <input type="text" value={date} onChange={(e) => setDate(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">ఎవరికి చెల్లించబడినది (Paid To)</label>
            <input type="text" value={paidTo} onChange={(e) => setPaidTo(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">మొత్తం (Amount in ₹)</label>
            <input type="text" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-slate-700 block mb-1">ఖర్చు వివరణ (Description / Work Particulars)</label>
            <input type="text" value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />
          </div>
        </div>
        <div className="pt-2 flex justify-end">
          <button onClick={() => window.print()} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs">
            <Printer size={15} /> ప్రింట్ వోచర్
          </button>
        </div>
      </div>

      {/* Voucher Print Preview */}
      <div className="bg-white rounded-2xl border-2 border-slate-900 p-8 shadow-md max-w-[210mm] mx-auto space-y-6 font-serif">
        <div className="text-center border-b-2 border-slate-900 pb-3">
          <h3 className="text-base font-black">గ్రామ పంచాయతీ కార్యాలయం, {gpName}</h3>
          <p className="text-xs font-bold">మండలం: చేవెళ్ల, జిల్లా: రంగారెడ్డి</p>
          <p className="text-xs font-black uppercase mt-1">చెల్లింపు వోచర్ (Payment Voucher)</p>
        </div>

        <div className="flex justify-between text-xs font-bold">
          <span>వోచర్ నెం: {voucherNo}</span>
          <span>తేదీ: {date}</span>
        </div>

        <div className="border border-slate-900 p-4 space-y-3 text-xs">
          <div className="flex justify-between border-b border-slate-300 pb-2">
            <span className="font-bold">ఖర్చు నిధి హెడ్:</span>
            <span className="font-black">{fundHead}</span>
          </div>
          <div className="flex justify-between border-b border-slate-300 pb-2">
            <span className="font-bold">వీరికి చెల్లించబడినది:</span>
            <span className="font-black">{paidTo}</span>
          </div>
          <div className="flex justify-between border-b border-slate-300 pb-2">
            <span className="font-bold">పని వివరాలు:</span>
            <span className="font-medium text-right max-w-md">{desc}</span>
          </div>
          <div className="flex justify-between pt-1">
            <span className="font-bold text-sm">మొత్తం (ರೂ):</span>
            <span className="font-black text-sm">₹ {Number(amount).toLocaleString('en-IN')}/-</span>
          </div>
        </div>

        <div className="pt-16 flex justify-between text-xs font-bold">
          <div className="text-center space-y-6">
            <div className="h-10 border-b border-slate-900 w-36" />
            <p>బిల్లుదారుని సంతకం</p>
          </div>
          <div className="text-center space-y-6">
            <div className="h-10 border-b border-slate-900 w-36" />
            <p>పంచాయతీ కార్యదర్శి</p>
          </div>
          <div className="text-center space-y-6">
            <div className="h-10 border-b border-slate-900 w-36" />
            <p>సర్పంచ్</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// 4. GP CERTIFICATES TOOL
export function GPCertificatesTool({ addToast }: { addToast?: (msg: string) => void }) {
  const [certType, setCertType] = useState<"noc" | "income" | "residence">("noc");
  const [applicant, setApplicant] = useState("రమేష్ కుమార్");
  const [fatherName, setFatherName] = useState("నర్సింಹ ರೆಡ್ಡಿ");
  const [gpName, setGpName] = useState("రాంపూర్");
  const [purpose, setPurpose] = useState("బ్యాంకు రుణం మరియు ఉపాధి నిమిత్తం");

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-black text-slate-900">ధ్రువీకరణ పత్రాలు & NOC జెనరేటర్ (GP Certificates & NOC)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">సర్టిఫికెట్ రకం</label>
            <select value={certType} onChange={(e) => setCertType(e.target.value as any)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
              <option value="noc">నిరభ్యంతర పత్రం (NOC)</option>
              <option value="income">ఆదాయ ధ్రువీకరణ పత్రం (Income Certificate)</option>
              <option value="residence">నివాస ధ్రువీకరణ పత్రం (Residence Certificate)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">దరఖాస్తుదారు పేరు</label>
            <input type="text" value={applicant} onChange={(e) => setApplicant(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">తండ్రి / భర్త పేరు</label>
            <input type="text" value={fatherName} onChange={(e) => setFatherName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">గ్రామ పంచాయతీ</label>
            <input type="text" value={gpName} onChange={(e) => setGpName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-slate-700 block mb-1">ఉద్దేశం (Purpose)</label>
            <input type="text" value={purpose} onChange={(e) => setPurpose(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />
          </div>
        </div>
        <div className="pt-2 flex justify-end">
          <button onClick={() => window.print()} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs">
            <Printer size={15} /> ప్రింట్ సర్టిఫికెట్
          </button>
        </div>
      </div>

      {/* Print Preview */}
      <div className="bg-white rounded-2xl border-2 border-slate-900 p-10 shadow-md max-w-[210mm] mx-auto space-y-6 font-serif">
        <div className="text-center border-b-2 border-slate-900 pb-4 space-y-1">
          <h3 className="text-lg font-black">గ్రామ పంచాయతీ కార్యాలయం, {gpName}</h3>
          <p className="text-xs font-bold">మండలం: చేవెళ్ల, జిల్లా: రంగారెడ్డి</p>
          <h4 className="text-sm font-black uppercase pt-2 text-[#0d3b66]">
            {certType === 'noc' && 'నిరభ్యంతర ధ్రువీకరణ పత్రం (No Objection Certificate)'}
            {certType === 'income' && 'గ్రామ పంచాయతీ ఆదాయ ధ్రువీకరణ పత్రం'}
            {certType === 'residence' && 'నివాస ధ్రువీకరణ పత్రం (Residence Certificate)'}
          </h4>
        </div>

        <div className="flex justify-between text-xs font-bold">
          <span>సర్టిఫికెట్ నెం: GP/{gpName}/2026/089</span>
          <span>తేదీ: {getTodayDDMMYYYY()}</span>
        </div>

        <div className="text-xs sm:text-sm leading-relaxed space-y-4 pt-2 font-medium">
          <p>
            ఈ ధ్రువీకరణ పత్రం ద్వారా ఏమని తెలియజేయడమైనది అనగా, శ్రీ/శ్రీమతి <strong className="underline">{applicant}</strong>, తండ్రి/భర్త పేరు <strong className="underline">{fatherName}</strong> గారు మా {gpName} గ్రామ పంచాయతీ పరిధిలో నివసించుచున్నారు అని రికార్డుల ఆధారంగా ధ్రువీకరించడమైనది.
          </p>
          <p>
            ఈ ధ్రువీకరణ పత్రమును <strong className="underline">{purpose}</strong> కొరకు జారీ చేయడమైనది. ఇతని/ఇతని ప్రవర్తన మా గ్రామంలో ఎటువంటి ఫిర్యాదులకు తావులేకుండా సత్ప్రవర్తన కలిగి ఉన్నారు.
          </p>
        </div>

        <div className="pt-20 flex justify-between text-xs font-bold">
          <div className="text-center space-y-6">
            <p>గ్రామ పెద్దల సంతకం</p>
          </div>
          <div className="text-center space-y-6">
            <div className="h-12 border-b border-slate-900 w-40" />
            <p className="font-black">పంచాయతీ కార్యదర్శి / సర్పంచ్</p>
            <p>గ్రామ పంచాయతీ, {gpName}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// 5. PUBLIC NOTICE BOARD TOOL
export function PublicNoticeBoardTool({ addToast }: { addToast?: (msg: string) => void }) {
  const [notices, setNotices] = useState([
    { id: 1, title: "గ్రామ సభ సమావేశం - 2026 బడ్జెట్ ఆమోదం", date: "15-12-2026", desc: "గ్రామ పంచాయతీ కార్యాలయం వద్ద రాబోయే ఆర్థిక సంవత్సర బడ్జెట్ మరియు 15వ ఆర్థిక సంఘం నిధుల కేటాయింపుపై గ్రామ సభ నిర్వహించబడును." },
    { id: 2, title: "ఇంటి పన్ను రాయితీ & చివరి తేదీ హెచ్చరిక", date: "31-12-2026", desc: "గ్రామ పంచాయతీ పరిధిలోని ఆస్తిదారులు అందరూ డిసెంబర్ 31 లోపు ఇంటి పన్ను చెల్లించి వడ్డీ రాయితీని పొందవలసిందిగా కోరడమైనది." }
  ]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <h2 className="text-xl sm:text-2xl font-black mb-2">పబ్లిక్ డిజిటల్ నోటీస్ బోర్డు (Public Notice Board)</h2>
        <p className="text-xs sm:text-sm text-slate-200">
          గ్రామ పంచాయతీ ప్రకటనలు, గ్రామ సభ నోటీసులు మరియు ప్రభుత్వ సర్క్యులర్ల పబ్లిక్ డిజిటల్ బోర్డు.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {notices.map((n) => (
          <div key={n.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 text-[10px] font-black uppercase tracking-wider">
                అధికారిక ప్రకటన
              </span>
              <span className="text-xs font-bold text-slate-500">{n.date}</span>
            </div>
            <h3 className="text-base font-black text-slate-900">{n.title}</h3>
            <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">{n.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// 6. GRAM SABHA RESOLUTIONS REGISTER TOOL
export function GramSabhaRegisterTool({ addToast }: { addToast?: (msg: string) => void }) {
  const [gpName, setGpName] = useState("రాంపూర్");
  const [mandalName, setMandalName] = useState("చేవెళ్ల");
  const [districtName, setDistrictName] = useState("రంగారెడ్డి");
  const [meetingDate, setMeetingDate] = useState(() => getTodayDDMMYYYY());
  const [meetingType, setMeetingType] = useState("సాధారణ గ్రామ సభ (Ordinary Gram Sabha)");
  const [totalAttendees, setTotalAttendees] = useState("145");
  const [womenAttendees, setWomenAttendees] = useState("82");
  const [resolutions, setResolutions] = useState([
    { no: "01", subject: "15వ కేంద్ర ఆర్థిక సంఘం (15th FC) టైడ్ & అన్‌టైడ్ గ్రాంట్ల వినియోగంపై తీర్మానం.", desc: "గ్రామ పంచాయతీ పరిధిలో మురుగునీటి కాలువలు మరియు తాగునీటి శుద్ధి కేంద్రం (RO Plant) నిర్వహణకు నిధులు కేటాయించుట.", status: "ఏకగ్రీవంగా ఆమోదించబడింది" },
    { no: "02", subject: "గ్రామ పంచాయతీ వార్షిక బడ్జెట్ 2026-27 ఆమోదం.", desc: "రాబోయే ఆర్థిక సంవత్సరానికి గాను అంచనా ఆదాయం మరియు వ్యయ వివరాలతో కూడిన బడ్జెట్‌ను గ్రామ సభ ముందు ఉంచి ఆమోదించుట.", status: "ఏకగ్రీవంగా ఆమోదించబడింది" },
    { no: "03", subject: "హరితహారం & పారిశుద్ధ్య ప్రత్యేక కార్యక్రమాలు.", desc: "ప్రతి ఇంటి వద్ద చెత్త సేకరణ మరియు గ్రామ అంతర్గత వీధులలో మొక్కల పెంపకం, రక్షణపై తీర్మానం.", status: "ఏకగ్రీవంగా ఆమోదించబడింది" }
  ]);
  const [newSub, setNewSub] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const handleAddResolution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSub.trim()) return;
    const nextNo = String(resolutions.length + 1).padStart(2, '0');
    setResolutions([...resolutions, { no: nextNo, subject: newSub, desc: newDesc || "గ్రామ సభ సమావేశంలో చర్చించి ఆమోదించబడినది.", status: "ఏకగ్రీవంగా ఆమోదించబడింది" }]);
    setNewSub("");
    setNewDesc("");
    if (addToast) addToast("✅ కొత్త గ్రామ సభ తీర్మానం జోడించబడింది!");
  };

  const handleDownloadWord = () => {
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
        <title>గ్రామ సభ తీర్మానాల రిజిస్టర్ - ${gpName}</title>
        <!--[if gte mso 9]>
        <xml>
         <o:DocumentProperties>
          <o:Author>E-Vedhika - Mana Panchayath (ఈ-వేదిక)</o:Author>
          <o:Company>తెలంగాణ ప్రభుత్వం - ఈ-వేదిక</o:Company>
          <o:Title>గ్రామ సభ తీర్మానాల రిజిస్టర్</o:Title>
         </o:DocumentProperties>
        </xml>
        <![endif]-->
      </head>
      <body style="font-family: 'Times New Roman', 'Nirmala UI', serif; padding: 20px; font-size: 12pt; color: #000;">
        <div style="text-align: center; border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 20px;">
          <p style="font-size: 11pt; font-weight: bold; margin: 0;">తెలంగాణ ప్రభుత్వం (Government of Telangana)</p>
          <h2 style="font-size: 14pt; color: #0d3b66; margin: 5px 0;">గ్రామ సభ తీర్మానాలు & మినిట్స్ రిజిస్టర్, ${gpName}</h2>
          <p style="font-size: 10pt; margin: 0;">మండలం: ${mandalName}, జిల్లా: ${districtName} | తేదీ: ${meetingDate}</p>
        </div>
        <div style="margin-bottom: 20px; font-size: 11pt;">
          <p><strong>సమావేశ రకం:</strong> ${meetingType}</p>
          <p><strong>హాజరైన మొత్తం సభ్యులు:</strong> ${totalAttendees} (మహిళలు: ${womenAttendees})</p>
        </div>
        <table width="100%" border="1" cellspacing="0" cellpadding="8" style="border-collapse: collapse; font-size: 11pt;">
          <thead>
            <tr style="background: #f1f5f9;">
              <th align="center" width="10%">తీర్మానం నెం</th>
              <th align="left" width="45%">అంశం / విషయం</th>
              <th align="left" width="45%">వివరణ & స్థితి</th>
            </tr>
          </thead>
          <tbody>
            ${resolutions.map(r => `
              <tr>
                <td align="center"><strong>${r.no}</strong></td>
                <td><strong>${r.subject}</strong></td>
                <td>${r.desc}<br/><span style="color: #16a34a; font-weight: bold;">[${r.status}]</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <table width="100%" style="font-size: 11pt; font-weight: bold; margin-top: 50px;">
          <tr>
            <td align="left" valign="top">
              <p>గ్రామ సభ అధ్యక్షులు (సర్పంచ్)</p>
            </td>
            <td align="right" valign="top">
              <p>సమావేశ నిర్వహణాధికారి (పంచాయతీ కార్యదర్శి)</p>
              <p>గ్రామ పంచాయతీ, ${gpName}</p>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Gram_Sabha_Register_${gpName}_${Date.now()}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (addToast) addToast("✅ E-Vedhika Author మెటాడేటాతో గ్రామ సభ రిజిస్టర్ MS Word (.doc) డౌన్‌లోడ్ అయింది!");
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="bg-gradient-to-r from-teal-900 via-blue-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold mb-2 inline-block">
            ⭐ కొత్త సెక్షన్ (New Section)
          </span>
          <h2 className="text-xl sm:text-2xl font-black mb-2">గ్రామ సభ తీర్మానాలు & మినిట్స్ డిజిటల్ రిజిస్టర్</h2>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 సెక్షన్ 6 & 7 ప్రకారం గ్రామ సభ తీర్మానాలు మరియు హాజరు వివరాల డిజిటల్ రిజిస్టర్.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadWord}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow"
          >
            <FileText size={16} /> వర్డ్ డౌన్‌లోడ్
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow"
          >
            <Printer size={16} /> ప్రింట్ రిజిస్టర్
          </button>
        </div>
      </div>

      {/* Config Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">సమావేశ వివరాలు (Meeting Info)</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">గ్రామ పంచాయతీ</label>
              <input type="text" value={gpName} onChange={(e) => setGpName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">మండలం</label>
                <input type="text" value={mandalName} onChange={(e) => setMandalName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">జిల్లా</label>
                <input type="text" value={districtName} onChange={(e) => setDistrictName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">సమావేశ తేదీ</label>
                <input type="text" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">మొత్తం హాజరైనవారు</label>
                <input type="text" value={totalAttendees} onChange={(e) => setTotalAttendees(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              </div>
            </div>
          </div>

          <form onSubmit={handleAddResolution} className="pt-4 border-t border-slate-100 space-y-3">
            <h4 className="text-xs font-black text-slate-900 uppercase">కొత్త తీర్మానం జోడించు (Add Resolution)</h4>
            <div>
              <input type="text" placeholder="తీర్మాన విషయం / సబ్జెక్ట్..." value={newSub} onChange={(e) => setNewSub(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            </div>
            <div>
              <textarea rows={2} placeholder="తీర్మాన పూర్తి వివరాలు..." value={newDesc} onChange={(e) => setNewDesc(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold resize-none" />
            </div>
            <button type="submit" className="w-full py-2 bg-[#0d3b66] hover:bg-blue-900 text-white rounded-xl text-xs font-bold cursor-pointer">
              + తీర్మానం యాడ్ చేయి
            </button>
          </form>
        </div>

        {/* Preview / Register View */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-300 p-6 shadow-sm space-y-6">
          <div className="text-center border-b-2 border-slate-900 pb-3">
            <p className="text-[11px] font-black uppercase text-slate-600">తెలంగాణ ప్రభుత్వం (Government of Telangana)</p>
            <h3 className="text-base font-black text-[#0d3b66]">గ్రామ సభ తీర్మానాలు & మినిట్స్ రిజిస్టర్, {gpName}</h3>
            <p className="text-xs font-bold text-slate-700">మండలం: {mandalName}, జిల్లా: {districtName} | తేది: {meetingDate}</p>
          </div>

          <div className="flex justify-between text-xs font-bold bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span>సమావేశ రకం: {meetingType}</span>
            <span>హాజరైన సభ్యులు: {totalAttendees} (మహిళలు: {womenAttendees})</span>
          </div>

          <div className="space-y-3">
            {resolutions.map((r, i) => (
              <div key={i} className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-blue-900">తీర్మానం నెం: {r.no}</span>
                  <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{r.status}</span>
                </div>
                <h4 className="text-xs font-black text-slate-900">{r.subject}</h4>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">{r.desc}</p>
              </div>
            ))}
          </div>

          <div className="pt-8 border-t border-slate-200 flex justify-between text-xs font-bold">
            <div>
              <p>గ్రామ సభ అధ్యక్షులు (సర్పంచ్)</p>
            </div>
            <div className="text-right">
              <p>సమావేశ నిర్వహణాధికారి (కార్యదర్శి)</p>
              <p>{gpName}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 7. SMART ADMIN DESK WRAPPER
export function SmartAdminDesk({ addToast }: { addToast?: (msg: string) => void }) {
  return <SmartLettersTool addToast={addToast} />;
}