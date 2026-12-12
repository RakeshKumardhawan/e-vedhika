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
    description: "పూర్తిస్థాయి సెక్యూరిటీ & యాంటీ-స్పామ్ రక్షణ, లైవ్ టెలిగ్రామ్ సింక్, /online_portal లోనే Admin Studio (Custom Modules, Links & Test Passwords మేనేజ్‌మెంట్) మరియు www.e-vedhika.in కోసం లైవ్ ప్రభుత్వ పోర్టల్ స్టేటస్ రీలే విడుదల చేయబడ్డాయి.",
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
    description: "యూజర్ Support Chat పంపిన వెంటనే Admin కు బెల్ నోటిఫికేషన్, సౌండ్, హెడర్ బ్యాడ్జ్ మరియు టెలిగ్రామ్ అలర్ట్ ఫీచర్, UBD లైవ్ సర్వర్ సింక్ మరియు Software Hub సెర్చ్ మెరుగుదలలు విడుదల చేయబడ్డాయి.",
    color: "bg-indigo-700",
    isHot: true
  },
  {
    id: "sys_v108_guardian",
    version: "V1.0.8",
    time: 1794398400000,
    date: "11 Nov 2026",
    badge: "GUARDIAN",
    title: "UBD టూల్ v1.0.8 (Guardian Build) రిలీజ్ 🛡️",
    description: "కొత్త 17-స్టెప్ రియల్-టైమ్ ఆడిట్ మ్యాట్రిక్స్ మరియు సిస్టమ్ ట్రే గార్డియన్ ఫీచర్లతో v1.0.8 విడుదల చేయబడింది. ఇది మీ PC ఆరోగ్యాన్ని 24*7 పర్యవేక్షిస్తుంది మరియు సమస్యలను ఆటోమేటిక్‌గా పరిష్కరిస్తుంది.",
    color: "bg-indigo-700",
  },
  {
    id: "sys_v169",
    version: "V1.6.9",
    time: 1780681124000,
    date: "25, అక్టోబర్ 2026",
    badge: "UPDATE",
    title: "వైట్ స్క్రీన్ & పెర్ఫార్మెన్స్ ఫిక్స్ 🚀",
    description: "వెబ్‌సైట్ ఓపెన్ చేసేటప్పుడు వస్తున్న తెల్ల స్క్రీన్ (White Screen) సమస్యను పూర్తిగా పరిష్కరించాము. సర్వర్ కోటా ఇబ్బందులు ఉన్నా కూడా ఇప్పుడు పోర్టల్ లోడ్ అవుతుంది. వేగం మరియు స్థిరత్వం మెరుగుపరచబడ్డాయి.",
    color: "bg-blue-600",
  },
  {
    id: "sys_v168",
    version: "V1.6.8",
    time: Date.now(),
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    badge: "UPDATE",
    title: "MAS రిపోర్ట్ పార్సర్ మెరుగుదలలు 🚀",
    description: "e-Panchayat పోర్టల్ నుండి వచ్చే జిలా లెవల్ రిపోర్ట్‌లను మరింత సజావుగా ప్రాసెస్ చేసేలా పార్సర్‌లో మార్పులు చేసాము. యూజర్ కోరిక మేరకు ర్యాంక్ మరియు గ్రేడ్ కాలమ్స్ తొలగించబడ్డాయి.",
    color: "bg-sky-600",
  },
  {
    id: "sys_v167",
    version: "V1.6.7",
    time: Date.now(),
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    badge: "MAJOR",
    title: "MAS రిపోర్ట్ ప్రాసెసింగ్ మెరుగుదలలు 🚀",
    description: "జిలా లెవల్ MAS రిపోర్ట్‌లలో 'Entered' మరియు '%' ఫార్మాట్‌ను గుర్తించేలా పార్సర్ (Parser) మెరుగుపరచబడింది. ఇప్పుడు e-Panchayat పోర్టల్ నుండి డౌన్లోడ్ చేసిన అన్ని రకాల ఫైల్స్ సజావుగా పనిచేస్తాయి.",
    color: "bg-emerald-600",
  },
  {
    id: "sys_v166",
    version: "V1.6.6",
    time: Date.now(),
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    badge: "UPDATE",
    title: "జిలా MAS రిపోర్ట్ అప్‌డేట్ 🚀",
    description: "జిలా లెవల్ MAS రిపోర్ట్‌లో ఇప్పుడు మండలం వారీగా ర్యాంక్ (Rank), గ్రేడ్ (Grade) మరియు వాట్సాప్ షేర్ (WhatsApp Share) ఫీచర్లు అందుబాటులోకి వచ్చాయి.",
    color: "bg-orange-500",
  },
  {
    id: "sys_v165",
    version: "V1.6.5",
    time: Date.now(),
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    badge: "NEW",
    title: "డైరెక్ట్ డౌన్లోడ్స్ & పర్మనెంట్ ఫైల్ సిస్టం 🚀",
    description: "అప్‌డేట్స్ వచ్చిన ప్రతిసారీ ఫైల్స్ పోకుండా శాశ్వతంగా ఉండేలా (Permanent File Handling) మార్పులు చేసాము మరియు పోస్ట్‌లలో డైరెక్ట్ డౌన్లోడ్ లింక్ (Direct Download Link) ఇచ్చే కొత్త ఫీచర్ తీసుకువచ్చాము.",
    color: "bg-fuchsia-500",
  },
  {
    id: "sys_v164",
    version: "V1.6.4",
    time: Date.now(),
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    badge: "UPDATE",
    title: "ట్రాఫిక్ ఎనలిటిక్స్ & ఫైల్ అప్‌డేట్స్ 🚀",
    description: "యూజర్స్ ఏ ప్లాట్‌ఫామ్ ద్వారా (WhatsApp, Facebook, etc.) వెబ్‌సైట్‌ను విజిట్ చేస్తున్నారో ట్రాక్ చేయడానికి కొత్త ఎనలిటిక్స్ ఫీచర్ మరియు అడ్మిన్ ప్యానెల్‌లో విజువలైజేషన్, అలాగే పోస్ట్‌ల ఫైల్స్ అప్‌లోడ్‌లో కొత్త బ్యాడ్జ్ కేటగిరీల ఫీచర్ తీసుకురాబడింది.",
    color: "bg-blue-500",
  },
  {
    id: "sys_v163",
    version: "V1.6.3",
    time: 1780594724000,
    date: "04, జూన్ 2026",
    badge: "UPDATE",
    title: "నాలెడ్జ్ హబ్ & అడ్వాన్స్డ్ కామెంట్ సిస్టం 🚀",
    description: "PR Act Hub ని 'నాలెడ్జ్ హబ్' గా మార్చాము. అలాగే కామెంట్స్ ని లైక్ చేయడం మరియు అడ్మిన్ కామెంట్స్ ని కన్ఫర్మేషన్ తో డిలీట్ చేసే అడ్వాన్స్డ్ ఫీచర్స్ తీసుకువచ్చాము.",
    color: "bg-rose-500",
  },
  {
    id: "sys_v162",
    version: "V1.6.2",
    time: 1779537600000,
    date: "23, మే 2026",
    badge: "MAJOR",
    title: "Farmer Registry WOW Progress 🚀",
    description: "Farmer Registry లో WOW అనిపించే డైనమిక్ ప్రోగ్రెస్ బార్ మరియు విజువల్స్ జోడించబడ్డాయి. మొబైల్ లో కూడా పక్కాగా అడ్జస్ట్ అయ్యేలా రీసెట్ బటన్ కిందకు మార్చబడింది.",
    color: "bg-emerald-500",
  },
  {
    id: "sys_v160",
    version: "V1.6.0",
    time: 1779451200000,
    date: "22, మే 2026",
    badge: "MAJOR",
    title: "అడ్వాన్స్డ్ మల్టీ-ఫైల్ పైప్‌లైన్",
    description: "ఒకేసారి మల్టిపుల్ గ్రామ పంచాయతీల ఫైళ్లను అప్‌లోడ్ చేసి బ్యాక్-టు-బ్యాక్ లైవ్ వెరిఫికేషన్ చేసే ఆటోమేషన్ ఫీచర్ రిలీజ్ అయ్యింది.",
    color: "bg-indigo-600",
  },
  {
    id: "sys_v158",
    version: "V1.5.8",
    time: 1779278400000,
    date: "20, మే 2026",
    badge: "UPDATE",
    title: "PR Act 2018 పాకెట్ గైడ్",
    description: "తెలంగాణ పంచాయతీ రాజ్ చట్టం 2018 లోని అన్ని సెక్షన్లు మరియు షెడ్యూల్స్ ఇప్పుడు సులభంగా వెతుక్కునేలా అందుబాటులోకి వచ్చాయి.",
  },
  {
    id: "sys_v148",
    version: "V1.4.8",
    time: 1778846400000,
    date: "15, మే 2026",
    badge: "NEW",
    title: "కొత్త యూజర్ ఇంటర్‌ఫేస్",
    description: "మొత్తం వెబ్ పోర్టల్ ఇప్పుడు మరింత వేగంగా మరియు అందంగా మార్చబడింది. మొబైల్ యూజర్లకు ప్రత్యేకమైన ఫీచర్లు యాడ్ అయ్యాయి.",
  },
];
