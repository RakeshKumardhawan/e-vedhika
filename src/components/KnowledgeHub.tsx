import React, { useState } from 'react';
import {
  Book,
  Search,
  FileText,
  Bookmark,
  ChevronRight,
  Scale,
  Info,
  CheckCircle2,
  ShieldAlert,
  Building2,
  Users,
  Coins,
  Gavel,
  Sparkles,
  Wrench,
  Cpu,
  Terminal,
  AlertTriangle,
  ExternalLink,
  Calendar,
  Layers,
  GraduationCap,
  MonitorCheck,
  KeyRound,
  ClipboardCheck
} from 'lucide-react';
import { LearningCenterTracks, PrActInteractiveAssistant } from './LearningCenterTracks';
import { useSiteLang, tx } from '../utils/i18n';

export interface PracticalTutorial {
  id: string;
  category: 'ubd_crs' | 'dsc_tokens' | 'browser_windows' | 'gp_governance';
  badge: string;
  titleTe: string;
  titleEn: string;
  intro: string;
  problemStatement: string;
  prerequisites: string[];
  stepByStep: { stepTitle: string; detail: string }[];
  uiCheckpoints: string[];
  expectedResult: string;
  commonErrors: { error: string; cause: string }[];
  troubleshootingFixes: string[];
  precautions: string[];
  officialSources: { name: string; url: string }[];
  lastVerified: string;
}

export const PRACTICAL_TUTORIALS_DATA: PracticalTutorial[] = [
  {
    id: 'telangana-ap-ubd-birth-death-workflow',
    category: 'ubd_crs',
    badge: 'TUTORIAL 01 • UBD & CRS',
    titleTe: 'తెలంగాణ UBD & ఏపీ CRS పోర్టల్‌లో జనన, మరణ నమోదు & సర్టిఫికెట్ జారీ విధానం',
    titleEn: 'Telangana UBD & AP CRS Birth/Death Registration, Verification & Certificate Issuance Guide',
    intro:
      'జనన మరియు మరణ నమోదు చట్టం 1969 (RBD Act, 1969) ప్రకారం గ్రామ పంచాయతీ పరిధిలో జరిగే ప్రతి జనన, మరణ సంఘటనను నిర్ణీత గడువులోగా ఆన్‌లైన్ పోర్టల్‌లో (తెలంగాణలో ubd.telangana.gov.in / ఆంధ్రప్రదేశ్‌లో crsorgi.gov.in) నమోదు చేసి డిజిటల్ సంతకంతో సర్టిఫికెట్ జారీ చేయాలి.',
    problemStatement:
      'ఆపరేటర్లు మరియు పంచాయతీ కార్యదర్శులు ఆన్‌లైన్‌లో జనన/మరణ ఎంట్రీ చేసేటప్పుడు Normal (21 రోజులలోపు) vs Delayed Registration (21-30 రోజులు, 30 రోజుల నుండి 1 సంవత్సరం, 1 సంవత్సరం పైబడినవి) నిబంధనలు, జతచేయాల్సిన పత్రాలు మరియు తెలుగు/ఇంగ్లీష్ ద్విభాషా స్పెల్లింగ్ నమోదులో తరచుగా సందేహాలు ఎదుర్కొంటున్నారు.',
    prerequisites: [
      'గ్రామ పంచాయతీ అధికారిక UBD / CRS ఆపరేటర్ మరియు రిజిస్ట్రార్ (Panchayat Secretary) లాగిన్ ఐడి & పాస్‌వర్డ్.',
      'ఆసుపత్రి డిశ్చార్జ్ సమ్మరీ / ఫారమ్-1 (జనన నివేదిక) లేదా ఫారమ్-2 (మరణ నివేదిక), తల్లిదండ్రుల/మృతుని ఆధార్ కార్డు కాపీ.',
      'ఆలస్య నమోదు (Delayed Entry > 1 Year) అయితే RDO / సబ్-కలెక్టర్ ఉత్తర్వులు (Proceedings), నాన్-అవైలబిలిటీ సర్టిఫికెట్ (NAC) మరియు నోటరీ అఫిడవిట్ (200 KB లోపు PDF).',
      'పంచాయతీ కార్యదర్శి యొక్క చెల్లుబాటు అయ్యే Class-3 DSC USB Token (ProxKey లేదా HYP2003/ePass2003).'
    ],
    stepByStep: [
      {
        stepTitle: 'Step 1: దరఖాస్తు గడువు (Time Slab) గుర్తింపు',
        detail: 'సంఘటన జరిగిన తేదీ నుండి 21 రోజులలోపు అయితే సాధారణ నమోదు (Normal Registration - ఉచితం). 21 నుండి 30 రోజులలోపు అయితే గ్రామ పంచాయతీ రిజిస్ట్రార్ అనుమతితో ఆలస్య రుసుముతో నమోదు. 30 రోజుల నుండి 1 సంవత్సరం లోపు అయితే MPDO / సంబంధిత అధికారి అనుమతి పత్రం అవసరం. 1 సంవత్సరం దాటితే RDO / మెజిస్ట్రేట్ ఉత్తర్వులు తప్పనిసరి.'
      },
      {
        stepTitle: 'Step 2: UBD పోర్టల్ లాగిన్ & ఫారమ్ ఎంపిక',
        detail: 'Microsoft Edge (IE Mode) బ్రౌజర్‌లో ubd.telangana.gov.in ఓపెన్ చేసి GP RLB లాగిన్‌తో సైన్ ఇన్ అవ్వండి. మెనూలో Birth Registration -> Add Birth Registration (లేదా Death Registration -> Add Death Registration) ఎంచుకోండి.'
      },
      {
        stepTitle: 'Step 3: శిశువు / మృతుని మరియు తల్లిదండ్రుల వివరాల నమోదు',
        detail: 'సంఘటన తేదీ (Date of Birth/Death), లింగం (Gender), పుట్టిన/మరణించిన స్థలం (Institution/House), తండ్రి పేరు, తల్లి పేరు మరియు శాశ్వత చిరునామాను ఆధార్ కార్డులో ఉన్న విధంగా ఇంగ్లీష్ మరియు తెలుగు (Unicode) లో ఖచ్చితంగా టైప్ చేయండి.'
      },
      {
        stepTitle: 'Step 4: డాక్యుమెంట్ అప్‌లోడ్ & Draft Preview తనిఖీ',
        detail: 'ఆసుపత్రి ధృవీకరణ పత్రం లేదా RDO ప్రొసీడింగ్స్ PDF (200 KB లోపు) అప్‌లోడ్ చేసి, Submit చేసే ముందు Draft Preview ప్రింట్ తీసి దరఖాస్తుదారునితో అక్షర దోషాలు లేవని నిర్ధారించుకోండి.'
      },
      {
        stepTitle: 'Step 5: DSC USB Token ద్వారా డిజిటల్ సంతకం (Digital Signing)',
        detail: 'Approve / Sign విభాగంలోకి వెళ్లి, కార్యదర్శి DSC టోకెన్‌ను కంప్యూటర్‌కు కనెక్ట్ చేసి, Digital Signer పాప్-అప్‌లో సర్టిఫికెట్ ఎంచుకుని Token PIN ఎంటర్ చేయండి. సంతకం పూర్తయిన వెంటనే బార్‌కోడ్/QR కోడ్‌తో కూడిన తుది సర్టిఫికెట్ జనరేట్ అవుతుంది.'
      }
    ],
    uiCheckpoints: [
      'UBD లాగిన్ పేజీ పైన Microsoft Edge అడ్రస్ బార్‌లో "Internet Explorer (e)" ఐకాన్ కనిపిస్తుందో లేదో తనిఖీ చేయండి.',
      'తెలుగు పేరు టైప్ చేసినప్పుడు బాక్స్‌లో అక్షరాలు విరిగిపోకుండా స్పష్టమైన Unicode తెలుగు ఫాంట్‌లో కనిపించాలి.',
      'Approve క్లిక్ చేసినప్పుడు సిస్టమ్ ట్రేలో DSK / Digital Signer రన్ అవుతూ సర్టిఫికెట్ ఎంపిక విండో ఓపెన్ కావాలి.'
    ],
    expectedResult:
      'దరఖాస్తు విజయవంతంగా ఆమోదించబడి, ప్రభుత్వ క్యూఆర్ కోడ్ (QR Code) మరియు డిజిటల్ సంతకం కలిగిన అధికారిక జనన/మరణ ధృవీకరణ పత్రం PDF డౌన్‌లోడ్ అవుతుంది.',
    commonErrors: [
      {
        error: 'File Size Exceeds Maximum Limit / Invalid PDF Format',
        cause: 'అప్‌లోడ్ చేసే RDO ప్రొసీడింగ్స్ లేదా ఆధార్ PDF పరిమాణం 200 KB కంటే ఎక్కువగా ఉండటం లేదా ఫైల్ పేరులో ప్రత్యేక గుర్తులు (@, #, &, .) ఉండటం.'
      },
      {
        error: 'Session Expired / Blank Page After Submit',
        cause: 'ఫారమ్ నింపడానికి 15 నిమిషాల కంటే ఎక్కువ సమయం తీసుకోవడం లేదా Edge లో IE5 Document Mode ఆఫ్‌లో ఉండటం.'
      }
    ],
    troubleshootingFixes: [
      'PDF సైజు తగ్గించడానికి ఈ-వేదిక పోర్టల్‌లోని "PDF Compress" టూల్ ఉపయోగించి ఫైల్‌ను 180 KB లోపుకు మార్చండి మరియు ఫైల్ పేరును కేవలం ఇంగ్లీష్ అక్షరాలతో (ఉదా: RDO_Order_123.pdf) సేవ్ చేయండి.',
      'సబ్మిట్ చేసే ముందు ఒకసారి మరో ట్యాబ్‌లో పోర్టల్ సెషన్ యాక్టివ్‌గా ఉందో లేదో చూసుకుని Submit నొక్కండి.'
    ],
    precautions: [
      'ఒక్కసారి డిజిటల్ సంతకం (DSC Sign) చేసిన తర్వాత పేరు లేదా తేదీ మార్చాలంటే Correction ప్రక్రియ చాలా సంక్లిష్టంగా ఉంటుంది; కాబట్టి సంతకానికి ముందే రెండుసార్లు సరిచూసుకోండి.',
      'ఆఫ్‌లైన్ జనన మరణ రిజిస్టర్‌లో నమోదు చేసిన ఎంట్రీ నంబర్‌ను ఆన్‌లైన్ అప్లికేషన్ రిఫరెన్స్‌తో సరిపోల్చి భద్రపరచండి.'
    ],
    officialSources: [
      { name: 'Telangana UBD Official Portal', url: 'https://ubd.telangana.gov.in/' },
      { name: 'Central CRS Portal (AP & National)', url: 'https://dc.crsorgi.gov.in/' },
      { name: 'Telangana UBD MIS Status Portal', url: 'https://ubdmis.telangana.gov.in/' }
    ],
    lastVerified: '14 నవంబర్ 2026 (November 14, 2026)'
  },
  {
    id: 'dsc-digital-signer-java-port-troubleshooting',
    category: 'dsc_tokens',
    badge: 'TUTORIAL 02 • DSC & JAVA SIGNER',
    titleTe: 'DSC డిజిటల్ సంతకం సమస్యలు, DSK Signer & Java 32-Bit పూర్తి కాన్ఫిగరేషన్ గైడ్',
    titleEn: 'Complete DSC Digital Signature, DSK Signer Service & Java JRE 8 (32-Bit) Configuration Guide',
    intro:
      'ప్రభుత్వ పోర్టల్స్ (UBD, eGramSwaraj, IFMIS) లో సర్టిఫికెట్లు మరియు బిల్లులపై డిజిటల్ సంతకం చేయడానికి బ్రౌజర్‌కు మరియు USB టోకెన్‌కు మధ్య వారధిగా "Digital Signer / DSK Service" మరియు "Java JRE 8 (32-bit)" పనిచేస్తాయి.',
    problemStatement:
      'చాలా గ్రామ పంచాయతీ కంప్యూటర్లలో DSC టోకెన్ పెట్టినప్పటికీ "Error in Signing", "DSC Signer Service Not Running", "Port 8080/8443 Connection Refused" లేదా "Java Application Blocked by Security" అనే ఎర్రర్లు వస్తుంటాయి.',
    prerequisites: [
      'Windows 7 (SP1) / Windows 10 / Windows 11 ఆపరేటింగ్ సిస్టమ్ (Administrator ఖాతా).',
      'Java JRE 8 Update 202 లేదా 301 (తప్పనిసరిగా x86 / 32-bit వెర్షన్ — 64-bit Windows అయినా సరే 32-bit Java అవసరం).',
      'UBD Digital Signer (DSK Signer) ఇన్‌స్టాలర్ మరియు సంబంధిత USB Token డ్రైవర్.'
    ],
    stepByStep: [
      {
        stepTitle: 'Step 1: పాత/కాన్‌ఫ్లిక్ట్ Java వెర్షన్ల తొలగింపు & 32-bit Java ఇన్‌స్టాలేషన్',
        detail: 'Control Panel -> Programs and Features ఓపెన్ చేసి పాత కరప్ట్ అయిన Java వెర్షన్లను తీసివేసి, ఈ-వేదిక Software Hub నుండి Java JRE 8 (32-bit / i586) డౌన్‌లోడ్ చేసి "Run as Administrator" గా ఇన్‌స్టాల్ చేయండి.'
      },
      {
        stepTitle: 'Step 2: Configure Java -> Exception Site List జత చేయడం',
        detail: 'Windows స్టార్ట్ మెనూలో "Configure Java" ఓపెన్ చేసి, "Security" ట్యాబ్‌కు వెళ్లండి. అక్కడ "Edit Site List" క్లిక్ చేసి https://ubd.telangana.gov.in, http://ubd.telangana.gov.in, https://ubdmis.telangana.gov.in మరియు http://127.0.0.1:8080 లింకులను Add చేసి OK నొక్కండి.'
      },
      {
        stepTitle: 'Step 3: DSK / Digital Signer సర్వీస్ ఇన్‌స్టాలేషన్ & పోర్ట్ తనిఖీ',
        detail: 'DSK Signer సెటప్‌ను ఇన్‌స్టాల్ చేసిన తర్వాత డెస్క్‌టాప్‌పై ఉన్న DSK Signer షార్ట్‌కట్‌పై Right-click ఇచ్చి "Run as Administrator" క్లిక్ చేయండి. టాస్క్‌బార్ ట్రేలో Signer ఐకాన్ రన్ అవుతుందో లేదో చూడండి.'
      },
      {
        stepTitle: 'Step 4: Localhost Loopback & SSL State క్లియర్ చేయడం',
        detail: 'బ్రౌజర్‌లో http://127.0.0.1:8080 లేదా https://127.0.0.1:8443 ఓపెన్ చేసి "Advanced -> Proceed to 127.0.0.1" క్లిక్ చేయండి. ఆపై Internet Options -> Content ట్యాబ్‌లో "Clear SSL State" బటన్ నొక్కండి.'
      }
    ],
    uiCheckpoints: [
      'Windows Taskbar కుడివైపు కింద (System Tray) లో Digital Signer / Java కప్పు ఐకాన్ యాక్టివ్‌గా కనిపించాలి.',
      'Configure Java -> Security ట్యాబ్‌లో Security Level "High" లో ఉండి, Exception Site List లో UBD URL లు కనిపించాలి.',
      'services.msc లో "Smart Card (SCardSvr)" సర్వీస్ Status "Running" మరియు Startup Type "Automatic" గా ఉండాలి.'
    ],
    expectedResult:
      'UBD పోర్టల్‌లో "Sign / Approve" బటన్ నొక్కగానే 2 సెకన్లలోపు డిజిటల్ సర్టిఫికెట్ పాప్-అప్ విండో ఓపెన్ అయి, PIN ఎంటర్ చేయగానే సంతకం పూర్తవుతుంది.',
    commonErrors: [
      {
        error: 'Failed to validate certificate / Application Blocked by Java Security',
        cause: 'Configure Java -> Advanced ట్యాబ్‌లో revocation చెక్ ఆన్‌లో ఉండటం లేదా Exception Site List లో సైట్ యాడ్ చేయకపోవడం.'
      },
      {
        error: 'Signer Server Not Connected (127.0.0.1 Refused to Connect)',
        cause: 'Antivirus ఫైర్‌వాల్ పోర్ట్ 8080 ను బ్లాక్ చేయడం లేదా DSK Signer అడ్మినిస్ట్రేటర్‌గా రన్ కాకపోవడం.'
      }
    ],
    troubleshootingFixes: [
      'Configure Java -> Advanced ట్యాబ్‌లోకి వెళ్లి "Perform signed code certificate revocation checks on" కింద "Do not check (not recommended)" ఎంచుకుని Apply నొక్కండి.',
      'మీరు E-Vedhika UBD Setting Manager (v1.0.9) ఉపయోగించి "17-Step Auto Configure" నొక్కితే పైన పేర్కొన్న అన్ని Java, Registry మరియు Firewall సెట్టింగ్స్ 30 సెకన్లలో ఆటోమేటిక్‌గా సెట్ అవుతాయి.'
    ],
    precautions: [
      'ఒకే కంప్యూటర్‌లో ఒకేసారి రెండు DSC USB టోకెన్లను పెట్టి సంతకం చేయడానికి ప్రయత్నించవద్దు; ప్రస్తుతం సంతకం చేసే కార్యదర్శి టోకెన్ మాత్రమే USB పోర్ట్‌లో ఉంచండి.',
      'Java ఆటో-అప్‌డేట్ (Auto Update) ఆప్షన్‌ను ఆఫ్‌లో ఉంచండి, లేదంటే కొత్త అప్‌డేట్ వల్ల పాత ఆప్లెట్ సపోర్ట్ నిలిచిపోవచ్చు.'
    ],
    officialSources: [
      { name: 'Telangana UBD Portal DSC Instructions', url: 'https://ubd.telangana.gov.in/' },
      { name: 'Controller of Certifying Authorities (CCA India)', url: 'https://cca.gov.in/' }
    ],
    lastVerified: '14 నవంబర్ 2026 (November 14, 2026)'
  },
  {
    id: 'watchdata-proxkey-token-installation-guide',
    category: 'dsc_tokens',
    badge: 'TUTORIAL 03 • PROXKEY TOKEN',
    titleTe: 'WatchData ProxKey USB Token ఇన్‌స్టాలేషన్ & సర్టిఫికెట్ కాన్ఫిగరేషన్ గైడ్',
    titleEn: 'WatchData ProxKey DSC Token Driver Installation, PIN Verification & Certificate Registration',
    intro:
      'గ్రామ పంచాయతీ కార్యదర్శులు అత్యధికంగా ఉపయోగించే WatchData ProxKey USB టోకెన్ కంప్యూటర్‌లో గుర్తించబడటానికి (Token Detection) సరైన Middleware డ్రైవర్ మరియు Smart Card సర్వీస్ తప్పనిసరి.',
    problemStatement:
      'ProxKey USB టోకెన్‌ను CPU కి కనెక్ట్ చేసినప్పుడు టోకెన్‌లో లైట్ వెలుగుతున్నప్పటికీ, "No Token Detected" అని రావడం లేదా WDProxKey టూల్‌లో సర్టిఫికెట్ కనిపించకపోవడం.',
    prerequisites: [
      'WatchData ProxKey USB Token (చెల్లుబాటు అయ్యే Class-3 DSC సర్టిఫికెట్‌తో).',
      'ProxKey Middleware Setup (Windows 7/10/11 Compatible వెర్షన్).',
      'టోకెన్ యొక్క User PIN (సాధారణంగా 8 లేదా అంతకంటే ఎక్కువ అక్షరాలు/అంకెలు).'
    ],
    stepByStep: [
      {
        stepTitle: 'Step 1: USB టోకెన్ కనెక్ట్ చేసి My Computer / This PC లో డ్రైవ్ తనిఖీ',
        detail: 'మదర్‌బోర్డు వెనుక ఉన్న ప్రధాన USB పోర్ట్‌కు ProxKey టోకెన్‌ను కనెక్ట్ చేయండి. లేదా ఈ-వేదిక Software Hub నుండి తాజా WatchData ProxKey డ్రైవర్‌ను డౌన్‌లోడ్ చేసుకోండి.'
      },
      {
        stepTitle: 'Step 2: అడ్మినిస్ట్రేటర్‌గా డ్రైవర్ ఇన్‌స్టాలేషన్',
        detail: 'Setup.exe ఫైల్‌పై Right-click ఇచ్చి "Run as Administrator" ఎంచుకోండి. ఇన్‌స్టాలేషన్ పూర్తయ్యే వరకు టోకెన్‌ను బయటకు తీయవద్దు.'
      },
      {
        stepTitle: 'Step 3: WDProxKey మేనేజ్‌మెంట్ టూల్‌లో సర్టిఫికెట్ రిజిస్ట్రేషన్',
        detail: 'డెస్క్‌టాప్‌పై వచ్చిన "WDProxKey" ఐకాన్ ఓపెన్ చేయండి. "Certificate" ట్యాబ్‌లో కార్యదర్శి పేరు మరియు Expiry Date కనిపిస్తున్నాయో లేదో చూడండి. కనిపిస్తే సర్టిఫికెట్ సెలెక్ట్ చేసి "Register Certificate" క్లిక్ చేయండి.'
      },
      {
        stepTitle: 'Step 4: Internet Options లో Personal Certificate నిర్ధారణ',
        detail: 'Windows Run (Win + R) లో "inetcpl.cpl" టైప్ చేసి Content -> Certificates -> Personal ట్యాబ్‌లోకి వెళ్లండి. అక్కడ మీ DSC సర్టిఫికెట్ జాబితాలో కనిపిస్తుందో లేదో నిర్ధారించుకోండి.'
      }
    ],
    uiCheckpoints: [
      'WDProxKey టూల్ ఎడమవైపు కింద "Token Status: Connected" అని ఆకుపచ్చ రంగులో కనిపించాలి.',
      'Certificate ట్యాబ్‌లో Valid From మరియు Valid To తేదీలు ప్రస్తుత తేదీకి చెల్లుబాటు అయ్యేలా ఉండాలి.',
      'Diagnostic ట్యాబ్‌లో CSP మరియు PKCS#11 మాడ్యూల్స్ "OK" అని చూపించాలి.'
    ],
    expectedResult:
      'ProxKey టోకెన్‌లోని డిజిటల్ సర్టిఫికెట్ Windows Certificate Store లో నమోదు చేయబడి, UBD మరియు eGramSwaraj పోర్టల్స్‌లో సంతకానికి సిద్ధంగా ఉంటుంది.',
    commonErrors: [
      {
        error: 'Token Locked / Incorrect PIN Remaining Attempts: 0',
        cause: 'తప్పు User PIN ను వరుసగా 6 సార్లు కంటే ఎక్కువగా ఎంటర్ చేయడం వల్ల భద్రతా కారణాల రీత్యా టోకెన్ లాక్ అవ్వడం.'
      },
      {
        error: 'Smart Card Resource Manager is Not Running',
        cause: 'Windows లో SCardSvr సర్వీస్ డిసేబుల్ అయి ఉండటం.'
      }
    ],
    troubleshootingFixes: [
      'Smart Card సర్వీస్ ఆగిపోతే కమాండ్ ప్రాంప్ట్ (Admin) ఓపెన్ చేసి "sc config SCardSvr start= auto" మరియు "net start SCardSvr" కమాండ్లను రన్ చేయండి.',
      'టోకెన్ లాక్ అయితే మళ్లీ తప్పు పిన్ కొట్టకుండా మీ DSC ప్రొవైడర్ (eMudhra / Capricorn / Pantasign / VSign) నుండి Admin Unblock PIN (SO PIN) ద్వారా మాత్రమే అన్‌లాక్ చేయించుకోండి.'
    ],
    precautions: [
      'డిజిటల్ సంతకం జరుగుతున్న సమయంలో (Signing in progress) ఎట్టి పరిస్థితుల్లోనూ USB టోకెన్‌ను కంప్యూటర్ నుండి లాగవద్దు; దీనివల్ల టోకెన్ చిప్ పాడయ్యే ప్రమాదం ఉంది.',
      'DSC గడువు (Validity) ముగియడానికి కనీసం 15 రోజుల ముందే రెన్యువల్ చేసుకోండి.'
    ],
    officialSources: [
      { name: 'Controller of Certifying Authorities (CCA)', url: 'https://cca.gov.in/' },
      { name: 'eGramSwaraj DSC Registration Guide', url: 'https://egramswaraj.gov.in/' }
    ],
    lastVerified: '14 నవంబర్ 2026 (November 14, 2026)'
  },
  {
    id: 'hyp2003-epass2003-auto-token-configuration',
    category: 'dsc_tokens',
    badge: 'TUTORIAL 04 • HYP2003 / ePass2003',
    titleTe: 'HYP2003 / ePass2003 Auto USB Token కాన్ఫిగరేషన్ & డ్రైవర్ సెటప్ విధానం',
    titleEn: 'Feitian ePass2003Auto / Hypersecu HYP2003 Token Manager Setup & CSP Configuration',
    intro:
      'Feitian ePass2003Auto మరియు Hypersecu HYP2003 టోకెన్లు ప్రభుత్వ పోర్టల్స్‌లో విస్తృతంగా ఉపయోగించే హై-సెక్యూరిటీ FIPS 140-2 USB టోకెన్లు. వీటికి సరైన CSP (Cryptographic Service Provider) కాన్ఫిగరేషన్ అవసరం.',
    problemStatement:
      'ePass2003 / HYP2003 టోకెన్ పెట్టినప్పుడు Token Manager లో సర్టిఫికెట్ కనిపిస్తున్నప్పటికీ, బ్రౌజర్‌లో డిజిటల్ సంతకం చేసేటప్పుడు "Private Key Not Found" లేదా "Cannot Acquire Context" అనే ఎర్రర్ రావడం.',
    prerequisites: [
      'ePass2003Auto లేదా HYP2003 USB Token.',
      'ePass2003-Setup / HYP2003 Token Manager ఇన్‌స్టాలర్ (Software Hub లో అందుబాటులో ఉంది).',
      'Windows Administrator అనుమతులు.'
    ],
    stepByStep: [
      {
        stepTitle: 'Step 1: పాత ePass డ్రైవర్ క్లీనప్ & కొత్త Setup ఇన్‌స్టాలేషన్',
        detail: 'ఇప్పటికే పాత వెర్షన్ ePass2003 ఇన్‌స్టాల్ అయి ఉంటే Uninstall చేసి సిస్టమ్ రీస్టార్ట్ చేయండి. ఆపై కొత్త ePass2003 / HYP2003 సెటప్‌ను "Run as Administrator" గా రన్ చేయండి.'
      },
      {
        stepTitle: 'Step 2: CSP రకం ఎంపిక (Microsoft Base Smart Card vs EnterSafe)',
        detail: 'ఇన్‌స్టాలేషన్ సమయంలో అడిగే ఆప్షన్లలో "Private CSP (EnterSafe / HyperPKI)" ఎంచుకుని Finish నొక్కండి. దీనివల్ల Java Signer మరియు IE Mode రెండూ టోకెన్‌ను సులభంగా గుర్తిస్తాయి.'
      },
      {
        stepTitle: 'Step 3: Token Manager లో Login & Certificate Register',
        detail: 'డెస్క్‌టాప్‌పై ఉన్న "ePass2003 Token Manager" ఓపెన్ చేసి "Login" బటన్ నొక్కి మీ User PIN ఎంటర్ చేయండి. ఆపై మీ పేరుపై ఉన్న సర్టిఫికెట్‌ను సెలెక్ట్ చేసి "Register" బటన్ నొక్కండి.'
      }
    ],
    uiCheckpoints: [
      'ePass2003 Token Manager లో ఎడమవైపు టోకెన్ సీరియల్ నంబర్ మరియు కుడివైపు సర్టిఫికెట్ వివరాలు కనిపించాలి.',
      '"Login" బటన్ క్లిక్ చేసి PIN వేసినప్పుడు ఎటువంటి ఎర్రర్ లేకుండా Key Pair మరియు Certificate వివరాలు అన్‌లాక్ అవ్వాలి.'
    ],
    expectedResult:
      'HYP2003 / ePass2003 టోకెన్ Windows CryptoAPI మరియు PKCS#11 రెండింటితో అనుసంధానమై UBD, eGramSwaraj మరియు IFMIS పోర్టల్స్‌లో నిరంతరాయంగా పనిచేస్తుంది.',
    commonErrors: [
      {
        error: 'Keyset does not exist / Private Key cannot be accessed',
        cause: 'Token Manager లో సర్టిఫికెట్ Register అవ్వకపోవడం లేదా Windows Certificate Store లో పాత గడువు ముగిసిన సర్టిఫికెట్లు ఉండిపోవడం.'
      }
    ],
    troubleshootingFixes: [
      'Internet Options -> Content -> Certificates -> Personal లోకి వెళ్లి గడువు ముగిసిన (Expired) పాత సర్టిఫికెట్లను Remove చేయండి. ఆపై Token Manager లో మళ్లీ "Register" క్లిక్ చేయండి.'
    ],
    precautions: [
      'ePass2003 Token Manager లోని "Initialize Token" బటన్‌ను ఎప్పుడూ నొక్కవద్దు! Initialize నొక్కితే టోకెన్‌లోని డిజిటల్ సర్టిఫికెట్ శాశ్వతంగా డిలీట్ అయిపోతుంది.'
    ],
    officialSources: [
      { name: 'CCA India Token Guidelines', url: 'https://cca.gov.in/' },
      { name: 'Telangana UBD Portal', url: 'https://ubd.telangana.gov.in/' }
    ],
    lastVerified: '14 నవంబర్ 2026 (November 14, 2026)'
  },
  {
    id: 'microsoft-edge-ie-mode-ie5-configuration',
    category: 'browser_windows',
    badge: 'TUTORIAL 05 • EDGE IE MODE',
    titleTe: 'Microsoft Edge లో IE Mode & IE5 Document Mode శాశ్వత కాన్ఫిగరేషన్ గైడ్',
    titleEn: 'Microsoft Edge Internet Explorer Mode (IE Mode) & IE5 Compatibility Setup for Government Portals',
    intro:
      'Windows 10 మరియు Windows 11 లో Internet Explorer 11 తొలగించబడినందున, లెగసీ ప్రభుత్వ పోర్టల్స్ (ముఖ్యంగా తెలంగాణ UBD పోర్టల్) పనిచేయాలంటే Microsoft Edge బ్రౌజర్‌లో "IE Mode" మరియు "IE5 Document Mode" ఎనేబుల్ చేయడం తప్పనిసరి.',
    problemStatement:
      'సాధారణ Chrome లేదా Edge లో UBD సైట్ ఓపెన్ చేస్తే మెనూ బటన్లు క్లిక్ కాకపోవడం, లాగిన్ అయిన వెంటనే బయటకు వచ్చేయడం, లేదా ప్రతి 30 రోజులకు ఒకసారి IE Mode గడువు ముగిసిపోవడం.',
    prerequisites: [
      'Microsoft Edge తాజా వెర్షన్ (Windows 10 లేదా Windows 11).',
      'ఇంటర్నెట్ కనెక్షన్ మరియు Windows Admin అనుమతులు.'
    ],
    stepByStep: [
      {
        stepTitle: 'Step 1: Edge Default Browser Settings ఓపెన్ చేయడం',
        detail: 'Microsoft Edge ఓపెన్ చేసి అడ్రస్ బార్‌లో "edge://settings/defaultbrowser" అని టైప్ చేసి Enter నొక్కండి.'
      },
      {
        stepTitle: 'Step 2: Allow sites to be reloaded in Internet Explorer mode ఎనేబుల్ చేయడం',
        detail: '"Allow sites to be reloaded in Internet Explorer mode (IE mode)" డ్రాప్‌డౌన్‌లో "Allow" ఎంచుకుని, పక్కనే వచ్చే "Restart" బటన్ నొక్కండి.'
      },
      {
        stepTitle: 'Step 3: IE Mode Pages లో UBD లింకులు జత చేయడం',
        detail: 'Restart అయిన తర్వాత అదే పేజీలో క్రింద ఉన్న "Internet Explorer mode pages -> Add" క్లిక్ చేసి https://ubd.telangana.gov.in/ మరియు https://ubdmis.telangana.gov.in/ లింకులను జత చేయండి.'
      },
      {
        stepTitle: 'Step 4: Compatibility View & IE5 Document Mode సెట్ చేయడం',
        detail: 'UBD పేజీ ఓపెన్ అయిన తర్వాత అడ్రస్ బార్‌లోని "IE (e)" ఐకాన్‌పై క్లిక్ చేసి "Open this page in Compatibility View" ఆన్ చేయండి. ఒకవేళ అలైన్‌మెంట్ సరిగా లేకపోతే F12 (IEChooser) ద్వారా Document Mode ని IE5 కి సెట్ చేయండి.'
      }
    ],
    uiCheckpoints: [
      'అడ్రస్ బార్ ఎడమవైపు చిన్న Internet Explorer "e" లోగో కనిపించాలి.',
      'UBD లాగిన్ తర్వాత ఎడమవైపు నావిగేషన్ మెనూ (Birth Registration, Death Registration, Search, Reports) సరిగ్గా విస్తరించాలి.'
    ],
    expectedResult:
      'Windows 10/11 కంప్యూటర్లలో కూడా పాత Internet Explorer 11 లో పనిచేసినట్లే UBD పోర్టల్ మెనూలు, పాప్-అప్‌లు మరియు DSC సంతకం 100% సజావుగా పనిచేస్తాయి.',
    commonErrors: [
      {
        error: 'IE Mode Pages Expired After 30 Days',
        cause: 'Microsoft Edge డిఫాల్ట్‌గా మాన్యువల్ IE Mode లిస్ట్‌ను 30 రోజుల వరకే ఉంచుతుంది.'
      },
      {
        error: 'Certificate Print Pop-up Window Not Opening',
        cause: 'Internet Options లో Pop-up Blocker ఆన్‌లో ఉండటం.'
      }
    ],
    troubleshootingFixes: [
      '30 రోజుల గడువు సమస్య రాకుండా ఉండాలంటే Enterprise Site List XML పాలసీని ఉపయోగించాలి (ఈ-వేదిక UBD Setting Manager v1.0.9 దీన్ని ఆటోమేటిక్‌గా Windows Registry లో కాన్ఫిగర్ చేస్తుంది).',
      'Run (Win + R) -> inetcpl.cpl -> Privacy ట్యాబ్‌లో "Turn on Pop-up Blocker" టిక్ తీసివేసి Apply నొక్కండి.'
    ],
    precautions: [
      'IE Mode ని కేవలం UBD వంటి పాత ప్రభుత్వ పోర్టల్స్‌కు మాత్రమే పరిమితం చేయండి; ఆధునిక వెబ్‌సైట్లను (ఉదా: e-vedhika.in, Gmail) సాధారణ Edge లేదా Chrome లోనే వాడండి.'
    ],
    officialSources: [
      { name: 'Microsoft Learn - Configure IE Mode in Edge', url: 'https://learn.microsoft.com/en-us/deployedge/edge-ie-mode' },
      { name: 'Telangana UBD Official Portal', url: 'https://ubd.telangana.gov.in/' }
    ],
    lastVerified: '14 నవంబర్ 2026 (November 14, 2026)'
  },
  {
    id: 'windows-troubleshooting-ssl-tls-firewall-guide',
    category: 'browser_windows',
    badge: 'TUTORIAL 06 • WINDOWS FIXES',
    titleTe: 'Windows 7/10/11 ట్రబుల్‌షూటింగ్: TLS 1.2, Trusted Sites & Firewall సెట్టింగ్స్',
    titleEn: 'Windows System Troubleshooting: TLS 1.0/1.1/1.2, Trusted Sites, ActiveX & Port Unblocking',
    intro:
      'గ్రామ పంచాయతీ కంప్యూటర్లలో ప్రభుత్వ వెబ్‌సైట్లు "This page can’t be displayed" లేదా "Secure connection failed" అని చూపించినప్పుడు Windows Internet Options మరియు Security సెట్టింగ్స్ సరిచేయడం అవసరం.',
    problemStatement:
      'ఇంటర్నెట్ వేగంగా పనిచేస్తున్నప్పటికీ ప్రభుత్వ పోర్టల్స్ ఓపెన్ కాకపోవడం, ActiveX కంట్రోల్స్ బ్లాక్ అవ్వడం లేదా సిస్టమ్ టైమ్ తేడా వల్ల SSL Certificate Error రావడం.',
    prerequisites: [
      'Windows 7 / 8.1 / 10 / 11 కంప్యూటర్.',
      'Control Panel -> Internet Options యాక్సెస్.'
    ],
    stepByStep: [
      {
        stepTitle: 'Step 1: సిస్టమ్ తేదీ & సమయం (IST +05:30) సరిచూడటం',
        detail: 'కంప్యూటర్ CMOS బ్యాటరీ వీక్ అయినప్పుడు తేదీ మారిపోతే ఏ HTTPS ప్రభుత్వ సైట్ ఓపెన్ కాదు. ముందుగా Date & Time సెట్టింగ్స్‌లో Time Zone "(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi" ఉందో లేదో చూసి "Sync now" క్లిక్ చేయండి.'
      },
      {
        stepTitle: 'Step 2: TLS 1.0, TLS 1.1, TLS 1.2 ఎనేబుల్ చేయడం',
        detail: 'Run (Win + R) లో "inetcpl.cpl" టైప్ చేసి "Advanced" ట్యాబ్‌కు వెళ్లండి. క్రిందికి స్క్రోల్ చేసి Use TLS 1.0, Use TLS 1.1, మరియు Use TLS 1.2 మూడింటికీ టిక్ పెట్టి Apply నొక్కండి.'
      },
      {
        stepTitle: 'Step 3: Trusted Sites & ActiveX Controls కాన్ఫిగరేషన్',
        detail: 'Internet Options -> Security -> Trusted Sites -> Sites క్లిక్ చేసి *.telangana.gov.in మరియు *.gov.in యాడ్ చేయండి. ఆపై "Custom Level" లోకి వెళ్లి ActiveX controls and plug-ins విభాగంలోని ఆప్షన్లను "Enable" చేయండి.'
      }
    ],
    uiCheckpoints: [
      'Internet Options -> Advanced లో TLS 1.0, 1.1, 1.2 చెక్‌బాక్స్‌లు టిక్ అయి ఉండాలి.',
      'Trusted Sites జాబితాలో ప్రభుత్వ డొమైన్లు చేర్చబడి ఉండాలి.'
    ],
    expectedResult:
      'SSL/TLS కనెక్షన్ లోపాలు తొలగిపోయి అన్ని ప్రభుత్వ పోర్టల్స్ మరియు DSC ఆప్లెట్లు ఎటువంటి అడ్డంకి లేకుండా లోడ్ అవుతాయి.',
    commonErrors: [
      {
        error: 'Your clock is ahead / behind (NET::ERR_CERT_DATE_INVALID)',
        cause: 'కంప్యూటర్ తేదీ లేదా సంవత్సరం తప్పుగా ఉండటం.'
      }
    ],
    troubleshootingFixes: [
      'ప్రతిసారి కంప్యూటర్ ఆన్ చేసినప్పుడు తేదీ మారిపోతుంటే CPU మదర్‌బోర్డులోని CR2032 CMOS బ్యాటరీని (రూ. 20-30 ఉంటుంది) మార్చండి.'
    ],
    precautions: [
      'Trusted Sites లో కేవలం అధికారిక ప్రభుత్వ వెబ్‌సైట్లను (*.gov.in, *.nic.in) మాత్రమే యాడ్ చేయండి; అపరిచిత వెబ్‌సైట్లను Trusted Sites లో చేర్చవద్దు.'
    ],
    officialSources: [
      { name: 'National Informatics Centre (NIC)', url: 'https://www.nic.in/' }
    ],
    lastVerified: '14 నవంబర్ 2026 (November 14, 2026)'
  },
  {
    id: 'gpdp-planning-panchayat-documentation-guide',
    category: 'gp_governance',
    badge: 'TUTORIAL 07 • GPDP & GP GOVERNANCE',
    titleTe: 'గ్రామ పంచాయతీ అభివృద్ధి ప్రణాళిక (GPDP), 15వ ఆర్థిక సంఘం నిధులు & డిజిటల్ రికార్డుల నిర్వహణ',
    titleEn: 'Gram Panchayat Development Plan (GPDP), 15th FC Tied/Untied Grants & Digital Documentation Guide',
    intro:
      'ప్రతి గ్రామ పంచాయతీ రాబోయే ఆర్థిక సంవత్సరానికి తమ గ్రామ అవసరాలను గుర్తించి, గ్రామ సభ ఆమోదంతో వార్షిక అభివృద్ధి ప్రణాళిక (GPDP) రూపొందించి eGramSwaraj పోర్టల్‌లో అప్‌లోడ్ చేయాలి.',
    problemStatement:
      '15వ ఆర్థిక సంఘం (15th Finance Commission) నిధులలో Tied (60%) మరియు Untied (40%) నిబంధనల ప్రకారం పనుల విభజన, LSDG 9 థీమ్‌ల ఎంపిక మరియు eGramSwaraj-PFMS పేమెంట్ వర్క్‌ఫ్లోలో స్పష్టత లేకపోవడం వల్ల ప్లాన్ ఆమోదంలో జాప్యం జరుగుతోంది.',
    prerequisites: [
      'గ్రామ సభ తీర్మానం కాపీ మరియు Panchayat Nirnay యాప్‌లో సమావేశ వివరాల నమోదు.',
      'గ్రామ పంచాయతీ జనాభా వివరాలు మరియు వార్షిక నిధుల కేటాయింపు అంచనా (Resource Envelope).',
      'eGramSwaraj Maker, Checker (Panchayat Secretary) మరియు Approver (Sarpanch / Special Officer) లాగిన్ వివరాలు & DSC.'
    ],
    stepByStep: [
      {
        stepTitle: 'Step 1: LSDG 9 థీమ్‌లలో ప్రాధాన్యత థీమ్ ఎంపిక & గ్రామ సభ',
        detail: 'పేదరికం లేని గ్రామం, ఆరోగ్యకరమైన గ్రామం, పరిశుభ్రమైన-పచ్చని గ్రామం, తగినంత నీరు ఉన్న గ్రామం వంటి 9 సుస్థిర అభివృద్ధి థీమ్‌లలో గ్రామ సభ ద్వారా వార్షిక సంకల్పాన్ని ఎంచుకోవాలి.'
      },
      {
        stepTitle: 'Step 2: 15వ ఆర్థిక సంఘం Tied (60%) vs Untied (40%) బడ్జెట్ విభజన',
        detail: 'మొత్తం 15వ ఆర్థిక సంఘం నిధులలో కనీసం 30% పారిశుద్ధ్యం & ODF స్థితి నిర్వహణకు, 30% తాగునీటి సరఫరా & వర్షపు నీటి సంరక్షణకు (మొత్తం 60% Tied) కేటాయించాలి. మిగిలిన 40% Untied నిధులను వీధి దీపాలు, అంతర్గత రోడ్లు, డ్రైనేజీ వంటి స్థానిక అవసరాలకు కేటాయించవచ్చు.'
      },
      {
        stepTitle: 'Step 3: ఈ-వేదిక GPDP Planning Tool తో ముందస్తు బడ్జెట్ లెక్కింపు',
        detail: 'ఈ-వేదిక వర్క్‌స్పేస్‌లోని GPDP Planning Tool ఓపెన్ చేసి మీ GP నిధులను ఎంటర్ చేస్తే Tied/Untied శాతాలు ఆటోమేటిక్‌గా లెక్కించబడతాయి. దాని ఆధారంగా పనుల జాబితా సిద్ధం చేసుకోండి.'
      },
      {
        stepTitle: 'Step 4: eGramSwaraj పోర్టల్‌లో Action Plan అప్‌లోడ్ & ఆమోదం',
        detail: 'egramswaraj.gov.in లో Planning -> Reporting -> Action Plan లో పనులను నమోదు చేసి, గ్రామ సభ ఆమోద పత్రాన్ని అప్‌లోడ్ చేసి Plan Approve చేయండి.'
      }
    ],
    uiCheckpoints: [
      'Tied Sanitation కేటాయింపు >= 30% మరియు Tied Drinking Water కేటాయింపు >= 30% ఉందో లేదో సరిచూసుకోవాలి.',
      'ప్రతి పనికి అంచనా వ్యయం (Estimated Cost) మరియు ఫండ్ సోర్స్ (15th FC / SFC / General Fund) సరిగ్గా మ్యాప్ చేయబడి ఉండాలి.'
    ],
    expectedResult:
      'గ్రామ పంచాయతీ వార్షిక ప్రణాళిక నిబంధనలకు అనుగుణంగా 100% ఖచ్చితత్వంతో eGramSwaraj లో ఆమోదించబడి, పనుల అమలు (Technical/Admin Sanction & PFMS e-Payment) కు సిద్ధమవుతుంది.',
    commonErrors: [
      {
        error: 'Allocated amount in Tied Grant is less than mandatory 30% limit',
        cause: 'పారిశుద్ధ్యం లేదా తాగునీటి విభాగానికి 30% కంటే తక్కువ బడ్జెట్ కేటాయించడం.'
      },
      {
        error: 'Vendor / DSC Mismatch in eGramSwaraj PFMS Payment',
        cause: 'Checker లేదా Approver DSC సర్టిఫికెట్ eGramSwaraj లో ఆమోదించబడకపోవడం లేదా PFMS తో సింక్ కాకపోవడం.'
      }
    ],
    troubleshootingFixes: [
      'eGramSwaraj లో నమోదు చేసే ముందే ఈ-వేదిక GPDP బడ్జెట్ క్యాలిక్యులేటర్‌లో పనుల విలువలను సరిచూసుకుంటే శాతాల తేడా రాదు.'
    ],
    precautions: [
      'అధికారిక నిబంధనలు vs స్వతంత్ర సాంకేతిక మార్గదర్శకత్వం: ఈ-వేదిక అందించే GPDP క్యాలిక్యులేటర్ ముందస్తు ప్రణాళికా సౌలభ్యం కోసం మాత్రమే. అధికారిక ఆమోదం మరియు ఆడిట్ కోసం కేంద్ర పంచాయతీరాజ్ మంత్రిత్వ శాఖ (egramswaraj.gov.in / auditonline.gov.in) ఉత్తర్వులను పాటించాలి.'
    ],
    officialSources: [
      { name: 'eGramSwaraj Official Portal', url: 'https://egramswaraj.gov.in/' },
      { name: 'Panchayat Nirnay Portal', url: 'https://meetingonline.gov.in/' },
      { name: 'AuditOnline Portal', url: 'https://auditonline.gov.in/' }
    ],
    lastVerified: '14 నవంబర్ 2026 (November 14, 2026)'
  }
];

interface ActSection {
  id: string;
  sectionNumber: string;
  titleTe: string;
  titleEn: string;
  category: 'governance' | 'duties' | 'finance' | 'services' | 'elections';
  summaryTe: string;
  detailsTe: string;
  keyPointsTe: string[];
  importantNoteTe?: string;
}

const PR_ACT_SECTIONS: ActSection[] = [
  {
    id: 'sec-1-2',
    sectionNumber: 'సెక్షన్ 1 & 2 (Section 1 & 2)',
    titleTe: 'చట్టం పేరు, విస్తరణ, ప్రారంభం మరియు నిర్వచనాలు',
    titleEn: 'Title, Extent, Commencement and Definitions',
    category: 'governance',
    summaryTe: 'తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 పరిధి, వర్తింపు మరియు చట్టంలో ఉపయోగించిన ముఖ్య పదాల నిర్వచనాలు.',
    detailsTe: 'ఈ చట్టాన్ని "తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018" (Telangana Panchayat Raj Act, 2018) అని పిలుస్తారు. ఇది తెలంగాణ రాష్ట్రవ్యాప్తంగా షెడ్యూల్డ్ ఏరియాలు మరియు మున్సిపల్ కార్పొరేషన్లు/మున్సిపాలిటీలు మినహా మిగిలిన అన్ని గ్రామీణ ప్రాంతాలకు వర్తిస్తుంది. సెక్షన్ 2 ప్రకారం గ్రామ సభ, గ్రామ పంచాయతీ, కలెక్టర్, కమిషనర్, ఎన్నికల సంఘం వంటి కీలక పదాలకు చట్టబద్ధమైన అర్థాలు నిర్వచించబడ్డాయి.',
    keyPointsTe: [
      'షెడ్యూల్డ్ ప్రాంతాల్లోని (PESA Areas) గిరిజన ఆచారాలు మరియు సంప్రదాయాలకు విరుద్ధం కాకుండా ఈ చట్టం వర్తిస్తుంది.',
      'గ్రామం అనగా ప్రభుత్వం నోటిఫై చేసిన రెవెన్యూ గ్రామం లేదా గూడెం, తండా, హ్యాబిటేషన్.',
      'ఈ-పంచాయత్ ఆపరేటర్ / కార్యదర్శిని ఎగ్జిక్యూటివ్ అథారిటీగా గుర్తిస్తుంది.'
    ]
  },
  {
    id: 'sec-3-5',
    sectionNumber: 'సెక్షన్ 3, 4 & 5 (Section 3-5)',
    titleTe: 'గ్రామ పంచాయతీల ఏర్పాటు, నియోజకవర్గాలు మరియు వార్డుల విభజన',
    titleEn: 'Constitution of Gram Panchayats, Wards and Incorporation',
    category: 'governance',
    summaryTe: 'జనాభా ప్రాతిపదికన నూతన గ్రామ పంచాయతీల ఏర్పాటు, వార్డుల పునర్విభజన మరియు కార్పొరేట్ హోదా.',
    detailsTe: 'ప్రభుత్వం లేదా కమిషనర్ నోటిఫికేషన్ ద్వారా రెవెన్యూ గ్రామాలు లేదా ఆవాసాలను గ్రామ పంచాయతీలుగా ఏర్పాటు చేయవచ్చు. ప్రతి గ్రామ పంచాయతీ ఒక చట్టబద్ధమైన సంస్థ (Body Corporate), దీనికి శాశ్వత ఉత్తరాధికారం (Perpetual Succession) మరియు సాధారణ ముద్ర (Common Seal) ఉంటాయి.',
    keyPointsTe: [
      'జనాభా ప్రాతిపదికన ప్రతి జీపీలో కనీసం 5 నుండి గరిష్టంగా 20 వార్డులు ఉంటాయి.',
      'ప్రతి వార్డుకు ఒక వార్డు సభ్యుడు (Ward Member) ప్రత్యక్ష ఎన్నిక ద్వారా ఎన్నుకోబడతారు.',
      'గ్రామ పంచాయతీ తన పేరు మీద ఆస్తులను కొనుగోలు చేయడం, విక్రయించడం మరియు ఒప్పందాలు కుదుర్చుకోవచ్చు.'
    ]
  },
  {
    id: 'sec-6',
    sectionNumber: 'సెక్షన్ 6 (Section 6)',
    titleTe: 'గ్రామ సభ (Gram Sabha) నిర్మాణం, కోరమ్ మరియు సమావేశాలు',
    titleEn: 'Gram Sabha Constitution, Quorum and Meetings Schedule',
    category: 'governance',
    summaryTe: 'గ్రామ పంచాయతీ ఓటర్లందరితో కూడిన గ్రామ సభ నిర్మాణం, సంవత్సరానికి కనీసం 6 సమావేశాలు మరియు కోరమ్ నిబంధనలు.',
    detailsTe: 'గ్రామ పంచాయతీ ఓటర్ల జాబితాలో పేరున్న ప్రతి ఒక్కరూ గ్రామ సభ సభ్యుడే. ప్రతి రెండు నెలలకు ఒకసారి (సంవత్సరానికి కనీసం 6 సార్లు) గ్రామ సభ నిర్వహించడం తప్పనిసరి. గ్రామ సభకు సర్పంచ్ అధ్యక్షత వహిస్తారు.',
    keyPointsTe: [
      'గ్రామ సభ నిర్వహణకు ఓటర్ల సంఖ్యను బట్టి కనీస కోరమ్ (Quorum - 50 లేదా 10% మంది ఓటర్లు) తప్పనిసరి.',
      'గ్రామ బడ్జెట్, వార్షిక ఆడిట్ నివేదిక, సంక్షేమ పథకాల లబ్ధిదారుల ఎంపిక గ్రామ సభలోనే ఆమోదించాలి.',
      'గ్రామ సభ సమావేశాలను వీడియో లేదా ఫోటోగ్రఫీ ద్వారా రికార్డు చేసి ఈ-పంచాయత్ పోర్టల్‌లో అప్‌లోడ్ చేయాలి.'
    ],
    importantNoteTe: 'గ్రామ సభ తీర్మానం లేకుండా ఏ లబ్ధిదారుని ఎంపిక చేసినా లేదా బడ్జెట్ కేటాయించినా అది చెల్లదు.'
  },
  {
    id: 'sec-15-20',
    sectionNumber: 'సెక్షన్ 15 నుండి 20 (Section 15-20)',
    titleTe: 'సర్పంచ్ మరియు వార్డు సభ్యుల అర్హతలు, అనర్హతలు (ఇద్దరు పిల్లల నిబంధన)',
    titleEn: 'Qualifications, Disqualifications, Two-Child Norm and Election Rules',
    category: 'elections',
    summaryTe: 'సర్పంచ్ లేదా వార్డు సభ్యుడిగా పోటీ చేయడానికి కావలసిన వయస్సు, విద్యార్హతలు మరియు అనర్హత అంశాలు.',
    detailsTe: 'పోటీ చేయడానికి 21 సంవత్సరాలు నిండి ఉండాలి మరియు స్థానిక గ్రామ పంచాయతీ ఓటరు అయి ఉండాలి. ఇద్దరు కంటే ఎక్కువ సంతానం ఉన్నవారు (మే 30, 1994 తర్వాత జన్మించినవారు) పోటీ చేయడానికి అనర్హులు.',
    keyPointsTe: [
      'గ్రామ పంచాయతీకి ఎలాంటి పన్ను బకాయిలు ఉండకూడదు (No Dues Certificate తప్పనిసరి).',
      'ప్రభుత్వ ఉద్యోగులు, కాంట్రాక్టర్లు మరియు నేరారోపణ ఎదుర్కొంటున్నవారు అనర్హులు.',
      'సర్పంచ్ లేదా వార్డు సభ్యుడు వరుసగా మూడు (3) సమావేశాలకు అనుమతి లేకుండా గైర్హాజరైతే పదవి కోల్పోతారు.'
    ]
  },
  {
    id: 'sec-21-31',
    sectionNumber: 'సెక్షన్ 21 నుండి 31 (Section 21-31)',
    titleTe: 'సర్పంచ్, ఉప-సర్పంచ్ ఎన్నిక, రిజర్వేషన్లు మరియు అవిశ్వాస తీర్మానం',
    titleEn: 'Election of Sarpanch, Upa-Sarpanch, Reservations and No-Confidence Motion',
    category: 'elections',
    summaryTe: 'సర్పంచ్ మరియు ఉప-సర్పంచ్ ఎంపిక విధానం, ఎస్సీ, ఎస్టీ, బీసీ మరియు మహిళలకు రిజర్వేషన్లు.',
    detailsTe: 'సర్పంచ్ పదవికి ప్రత్యక్ష ఎన్నిక జరుగుతుంది. వార్డు సభ్యుల నుండి ఒకరు ఉప-సర్పంచ్‌గా ఎన్నుకోబడతారు. రాజ్యాంగ నిబంధనల ప్రకారం ఎస్సీ, ఎస్టీ, బీసీ మరియు మహిళలకు రొటేషన్ పద్ధతిలో రిజర్వేషన్లు కేటాయిస్తారు.',
    keyPointsTe: [
      'సర్పంచ్‌పై అసంతృప్తి ఉంటే చట్ట నిబంధనల ప్రకారం మూడింట రెండూంతుల (2/3rds) సభ్యుల మద్దతుతో అవిశ్వాస తీర్మానం ప్రవేశపెట్టవచ్చు.',
      'ఎన్నికైన మొదటి ఒక సంవత్సరం వరకు సర్పంచ్‌పై అవిశ్వాస తీర్మానానికి అవకాశం లేదు.',
      'సర్పంచ్ రాజీనామాను జిల్లా పంచాయతీ అధికారికి (DPO) సమర్పించాలి.'
    ]
  },
  {
    id: 'sec-32-37',
    sectionNumber: 'సెక్షన్ 32 నుండి 37 (Section 32-37)',
    titleTe: 'సర్పంచ్ మరియు ఉప-సర్పంచ్ అధికారాలు, విధులు, మరియు జాయింట్ చెక్ పవర్',
    titleEn: 'Powers, Duties of Sarpanch, Upa-Sarpanch & Joint Check Power',
    category: 'duties',
    summaryTe: 'సర్పంచ్ నిర్వహించాల్సిన పాలనాపరమైన విధులు, చెక్ పవర్ మరియు విధుల్లో నిర్లక్ష్యంపై చర్యలు.',
    detailsTe: 'సర్పంచ్ గ్రామ పంచాయతీ పరిపాలనకు నాయకత్వం వహిస్తారు. పంచాయతీ నిధుల డ్రా కోసం సర్పంచ్ మరియు పంచాయతీ కార్యదర్శి / ఉప-సర్పంచ్ ఉమ్మడి సంతకాలు (Joint Check Power) తప్పనిసరి.',
    keyPointsTe: [
      'గ్రామంలో 100% పారిశుద్ధ్యం, వీధి దీపాలు, తాగునీరు మరియు హరితహారం మొక్కల సంరక్షణ బాధ్యత సర్పంచ్‌ది.',
      'సెక్షన్ 37 ప్రకారం విధుల్లో తీవ్రమైన నిర్లక్ష్యం లేదా నిధుల దుర్వినియోగం జరిగితే కలెక్టర్ సస్పెండ్ చేయవచ్చు.',
      'సర్పంచ్ గైర్హాజరీలో ఉప-సర్పంచ్ తాత్కాలిక బాధ్యతలు నిర్వహిస్తారు.'
    ],
    importantNoteTe: 'డిజిటల్ సిగ్నేచర్ సర్టిఫికెట్ (DSC) దుర్వినియోగం చేస్తే క్రిమినల్ కేసులు నమోదవుతాయి.'
  },
  {
    id: 'sec-38-43',
    sectionNumber: 'సెక్షన్ 38 నుండి 43 (Section 38-43)',
    titleTe: 'పంచాయతీ కార్యదర్శి (Panchayat Secretary) బాధ్యతలు మరియు రికార్డుల నిర్వహణ',
    titleEn: 'Panchayat Secretary Duties, Executive Authority & Records Maintenance',
    category: 'duties',
    summaryTe: 'పంచాయతీ కార్యదర్శి యొక్క ఎగ్జిక్యూటివ్ అధికారాలు, క్యాష్ బుక్ మరియు రికార్డుల నిర్వహణ.',
    detailsTe: 'పంచాయతీ కార్యదర్శి గ్రామ పంచాయతీకి ముఖ్య కార్యనిర్వాహక అధికారి. జీపీ తీర్మానాల అమలు, పన్నుల వసూలు, జనన-మరణాల నమోదు మరియు ప్రభుత్వ పథకాల అమలు కార్యదర్శి విధి.',
    keyPointsTe: [
      'ప్రతిరోజూ DSR (Daily Sanitation Report) మరియు శానిటేషన్ పనులను పర్యవేక్షించాలి.',
      'క్యాష్ బుక్, స్టాక్ రిజిస్టర్ మరియు అసెస్‌మెంట్ రిజిస్టర్లను ఎల్లప్పుడూ అప్‌డేట్‌గా ఉంచాలి.',
      'ఆడిట్ అధికారులకు అన్ని రికార్డులను తనిఖీ కోసం సమర్పించాలి.'
    ]
  },
  {
    id: 'sec-51-60',
    sectionNumber: 'సెక్షన్ 51 నుండి 60 (Section 51-60)',
    titleTe: 'గ్రామ పంచాయతీ బడ్జెట్, గ్రామ నిధి (Gram Panchayat Fund) మరియు ఆస్తులు',
    titleEn: 'GP Budget, Gram Panchayat Fund, Properties and Assets Vesting',
    category: 'finance',
    summaryTe: 'వార్షిక బడ్జెట్ తయారీ, గ్రామ నిధి ఏర్పాటు, పన్నులు మరియు ప్రభుత్వ గ్రాంట్ల జమ.',
    detailsTe: 'ప్రతి సంవత్సరం ఫిబ్రవరి లోపు రాబోయే ఆర్థిక సంవత్సరానికి బడ్జెట్ రూపొందించి గ్రామ పంచాయతీ ఆమోదం పొందాలి. జీపీ పరిధిలోని అన్ని రోడ్లు, డ్రైనేజీలు, చెరువులు మరియు ప్రభుత్వ ఆస్తులు జీపీ ఆధీనంలో ఉంటాయి.',
    keyPointsTe: [
      'ఇంటి పన్నులు, వాటర్ ట్యాక్స్, ప్రభుత్వ గ్రాంట్లు అన్నీ గ్రామ నిధి ఖాతాలోనే జమ చేయాలి.',
      'జీపీ ఆస్తులను ఎవరైనా ఆక్రమిస్తే తొలగించే పూర్తి అధికారం పంచాయతీకి ఉంది.',
      'నిధులను కేవలం అభివృద్ధి మరియు పారిశుద్ధ్య పనులకు మాత్రమే ఖర్చు చేయాలి.'
    ]
  },
  {
    id: 'sec-61-74',
    sectionNumber: 'సెక్షన్ 61 నుండి 74 (Section 61-74)',
    titleTe: 'పన్నుల విధింపు, ఇంటి పన్ను, అక్రమ నిర్మాణాలు మరియు జరిమానాలు',
    titleEn: 'Taxation, House Tax Revision, Illegal Constructions and Penalties',
    category: 'finance',
    summaryTe: 'ఇంటి పన్ను అంచనా, కుళాయి ఫీజులు, అనుమతి లేని ఇళ్ల నిర్మాణాలు మరియు కూల్చివేత నోటీసులు.',
    detailsTe: 'గ్రామ పంచాయతీ తన పరిధిలోని భవనాలపై ప్రతి ఏటా ఇంటి పన్ను విధించాలి. ప్రతి 5 సంవత్సరాలకు ఒకసారి పన్నుల జనరల్ రివిజన్ (General Revision) చేయాలి. అనుమతి లేకుండా నిర్మించే కట్టడాలపై సెక్షన్ 73 ప్రకారం చర్యలు ఉంటాయి.',
    keyPointsTe: [
      'అనుమతి లేని లేఅవుట్లు మరియు భవన నిర్మాణాలపై భారీ జరిమానాలు విధించవచ్చు.',
      'వ్యవసాయ భూమిని ప్లాట్లుగా మార్చేటప్పుడు NALA మరియు లేఅవుట్ పర్మిషన్ తప్పనిసరి.',
      'పన్నులు చెల్లించని వారికి డిమాండ్ నోటీసులు జారీ చేసి ఆస్తులు జప్తు చేయవచ్చు.'
    ],
    importantNoteTe: 'సెక్షన్ 73 ప్రకారం అక్రమ నిర్మాణాలకు 7 రోజుల నోటీసు ఇచ్చి కూల్చివేయవచ్చు.'
  },
  {
    id: 'sec-75-101',
    sectionNumber: 'సెక్షన్ 75 నుండి 101 (Section 75-101)',
    titleTe: 'పబ్లిక్ హెల్త్, శానిటేషన్, డ్రైనేజీ మరియు వైకుంఠధామాలు',
    titleEn: 'Public Health, Sanitation, Drainage Systems and Burial Grounds',
    category: 'services',
    summaryTe: 'గ్రామంలో మురుగునీటి పారుదల, చెత్త నిర్వహణ, శ్మశానవాటికలు మరియు పారిశుద్ధ్య రక్షణ.',
    detailsTe: 'గ్రామంలో అంటువ్యాధులు ప్రబలకుండా పారిశుద్ధ్య నిర్వహణ చేయడం జీపీ ప్రథమ కర్తవ్యం. ప్రతి గ్రామంలో వైకుంఠధామం (Crematorium/Burial Ground) మరియు డంపింగ్ యార్డ్ ఏర్పాటు చేయాలి.',
    keyPointsTe: [
      'మురుగునీరు నిలవకుండా డ్రైనేజీలను క్రమం తప్పకుండా శుభ్రం చేయాలి.',
      'ప్రతి ఇంటి నుండి తడి మరియు పొడి చెత్తను వేర్వేరుగా సేకరించాలి.',
      'సార్వजनिक స్థలాలలో చెత్త వేసే వారికి జరిమానా విధించే అధికారం ఉంది.'
    ]
  },
  {
    id: 'sec-102-118',
    sectionNumber: 'సెక్షన్ 102 నుండి 118 (Section 102-118)',
    titleTe: 'గ్రామ నర్సరీలు, హరితహారం, రైతు వేదికలు మరియు మౌలిక వసతులు',
    titleEn: 'Village Nurseries, Haritha Haram, Rythu Vedikas and Infrastructures',
    category: 'services',
    summaryTe: 'పల్లె ప్రకృతి వనాలు, నర్సరీల నిర్వహణ మరియు హరితహారం మొక్కల పెంపకం.',
    detailsTe: 'ప్రతి గ్రామ పంచాయతీలో నర్సరీ ఏర్పాటు చేసి మొక్కలు పెంచాలి. పల్లె ప్రకృతి వనాలు మరియు వైకుంఠధామాల నిర్వహణను సర్పంచ్, కార్యదర్శి పర్యవేక్షించాలి.',
    keyPointsTe: [
      'నాటిన మొక్కలలో కనీసం 85% బతికేలా చూడడం జీపీ బాధ్యత.',
      'గ్రామాల్లో రైతు వేదికలు, క్రీడా ప్రాంతాలు మరియు వైకుంఠ ధామాలు సంరక్షించాలి.'
    ]
  },
  {
    id: 'sec-119-195',
    sectionNumber: 'సెక్షన్ 119 నుండి 195 (Section 119-195)',
    titleTe: 'మండల పరిషత్ (Mandal Parishad) మరియు జిల్లా పరిషత్ (Zilla Parishad)',
    titleEn: 'Constitution and Powers of Mandal Parishad and Zilla Parishad',
    category: 'governance',
    summaryTe: 'మండల పరిషత్ మరియు జిల్లా పరిషత్ ఏర్పాటు, స్టాండింగ్ కమిటీలు మరియు గ్రామీణాభివృద్ధి ప్రణాళికలు.',
    detailsTe: 'గ్రామ పంచాయతీల పైస్థాయిలో మండల పరిషత్ (MPP) మరియు జిల్లా స్థాయిలో జిల్లా పరిషత్ (ZPP) పని చేస్తాయి. ఇవి గ్రామాల మధ్య సమన్వయం మరియు పెద్ద స్థాయి అభివృద్ధి పనులను పర్యవేక్షిస్తాయి.',
    keyPointsTe: [
      'ఎంపీటీసీ (MPTC) సభ్యులతో మండల పరిషత్ మరియు జడ్పీటీసీ (ZPTC) సభ్యులతో జిల్లా పరిషత్ ఏర్పడతాయి.',
      'గ్రామ పంచాయతీల బడ్జెట్ మరియు ప్రణాళికలను ఇవి సమీక్షిస్తాయి.'
    ]
  },
  {
    id: 'sec-196-243',
    sectionNumber: 'సెక్షన్ 196 నుండి 243 (Section 196-243)',
    titleTe: 'ఎన్నికల నియమాలు, అవినీతి పద్ధతులు (Corrupt Practices) మరియు నేరాలు - శిక్షలు',
    titleEn: 'Election Rules, Corrupt Practices, Offences and Penalties',
    category: 'elections',
    summaryTe: 'స్థానిక ఎన్నికలలో ప్రవర్తనా నియమావళి, ఓటర్లను ప్రలోభపెట్టడం నేరం మరియు ఎన్నికల పిటిషన్లు.',
    detailsTe: 'ఎన్నికల సమయంలో డబ్బులు, మద్యం పంచడం లేదా ఓటర్లను బెదిరించడం చట్టరీత్యా నేరం. ఎన్నికల నిబంధనలు ఉల్లంఘిస్తే అనర్హత వేటు మరియు క్రిమినల్ కేసులు నమోదవుతాయి.',
    keyPointsTe: [
      'తప్పుడు కుల ధ్రువీకరణ పత్రాలు లేదా తప్పుడు వివరాలతో పోటీ చేస్తే చట్టపరమైన శిక్ష.',
      'ఎన్నికల ఖర్చుల నిబంధనలు అతిక్రమిస్తే అనర్హత.'
    ]
  },
  {
    id: 'sec-244-251',
    sectionNumber: 'సెక్షన్ 244 నుండి 251 (Section 244-251)',
    titleTe: 'రాష్ట్ర ఆర్థిక సంఘం (State Finance Commission) మరియు నిధుల కేటాయింపు',
    titleEn: 'State Finance Commission and Devolution of Funds',
    category: 'finance',
    summaryTe: 'పంచాయతీలకు ప్రభుత్వ నిధుల కేటాయింపు సిఫార్సు చేయడానికి రాష్ట్ర ఆర్థిక సంఘం ఏర్పాటు.',
    detailsTe: 'ప్రతి 5 సంవత్సరాలకు ఒకసారి ప్రభుత్వం రాష్ట్ర ఆర్థిక సంఘాన్ని ఏర్పాటు చేస్తుంది. ఈ సంఘం గ్రామ, మండల, జిల్లా పరిషత్‌లకు పన్నుల ఆదాయం పంపిణీ మరియు గ్రాంట్లపై ప్రభుత్వానికి సిఫార్సులు చేస్తుంది.',
    keyPointsTe: [
      'కేంద్ర మరియు రాష్ట్ర ఆర్థిక సంఘం నిధులు నేరుగా జీపీ ఖాతాలకు జమ అవుతాయి.',
      'గ్రామీణాభివృద్ధికి నిధుల వినియోగంపై ఆడిట్ నిర్వహించబడుతుంది.'
    ]
  },
  {
    id: 'sec-252-260',
    sectionNumber: 'సెక్షన్ 252 నుండి 260 (Section 252-260)',
    titleTe: 'షెడ్యూల్డ్ ఏరియాలు (PESA) - ప్రత్యేక అధికారాలు మరియు గిరిజన రక్షణ',
    titleEn: 'Scheduled Areas PESA Provisions, Tribal Rights and Gram Sabha Supremacy',
    category: 'governance',
    summaryTe: 'షెడ్యూల్డ్ ప్రాంతాలలో (Scheduled Areas) గ్రామ సభకు ఉండే అసాధారణ అధికారాలు మరియు గిరిజన ఆచారాల పరిరక్షణ.',
    detailsTe: 'పంచాయతీల విస్తరణ (PESA) చట్టం ప్రకారం షెడ్యూల్డ్ ప్రాంతాల్లోని గ్రామ సభలకు భూమి, వనరులు, మైనర్ ఫారెస్ట్ ప్రొడ్యూస్ (MFP) మరియు మద్యం నియంత్రణపై సర్వాధికారాలు ఉంటాయి.',
    keyPointsTe: [
      'గిరిజన ప్రాంతాలలో భూమి అన్యాక్రాంతం కాకుండా గ్రామ సభ అనుమతి తప్పనిసరి.',
      'స్థానిక వనరుల వాడకం మరియు అభివృద్ధి పనుల ఎంపికలో గ్రామ సభదే తుది నిర్ణయం.'
    ],
    importantNoteTe: 'పెసా (PESA) గ్రామాలలో సర్పంచ్ కంటే గ్రామ సభదే అత్యున్నత అధికారం.'
  },
  {
    id: 'sec-261-285',
    sectionNumber: 'సెక్షన్ 261 నుండి 285 (Section 261-285)',
    titleTe: 'వివిధ నిబంధనలు, అధికారుల విధులకు ఆటంకం (సెక్షన్ 268) మరియు రికవరీ',
    titleEn: 'Miscellaneous, Obstruction of Officers (Sec 268), Tax Recovery and Rules',
    category: 'duties',
    summaryTe: 'అధికారులను విధుల్లో అడ్డుకుంటే శిక్ష (సెక్షన్ 268), బకాయిల రికవరీ మరియు ప్రభుత్వ నియమావళి.',
    detailsTe: 'గ్రామ పంచాయతీ కార్యదర్శి లేదా ఇతర అధికారులు తమ విధి నిర్వహణ చేస్తుండగా ఎవరైనా దాడి చేసినా లేదా అడ్డుపడినా సెక్షన్ 268 ప్రకారం నాన్-బెయిలబుల్ కేసు మరియు కఠిన శిక్ష ఉంటుంది. పన్ను బకాయిలను రెవెన్యూ బకాయిల వలె వసూలు చేయవచ్చు.',
    keyPointsTe: [
      'సెక్షన్ 268: విధుల్లో ఉన్న పంచాయతీ అధికారితో దురుసుగా ప్రవర్తించినా, అడ్డుకున్నా కఠిన శిక్ష.',
      'సెక్షన్ 279: పన్నులు మరియు ఫీజులు చెల్లించని వారిపై రికవరీ చర్యలు.'
    ]
  },
  {
    id: 'sched-1-8',
    sectionNumber: 'షెడ్యూల్స్ I నుండి VIII (Schedules I - VIII)',
    titleTe: 'చట్టంలోని వివిధ షెడ్యూల్స్ మరియు 29 రకాల విధుల జాబితా',
    titleEn: 'Schedules I to VIII: 29 Functional Items and Statutory Forms',
    category: 'services',
    summaryTe: 'పంచాయతీలకు బదిలీ చేయబడిన 29 అంశాల జాబితా మరియు వివిధ చట్టబద్ధమైన నమూనా ఫారాలు.',
    detailsTe: 'తెలంగాణ పంచాయతీ రాజ్ చట్టం 2018 చివరిలో పొందుపరిచిన షెడ్యూల్స్ ప్రకారం జీపీలు నిర్వహించాల్సిన 29 సాంఘిక, ఆర్థిక మరియు అభివృద్ధి విధులను స్పష్టంగా పేర్కొన్నారు.',
    keyPointsTe: [
      'వ్యవసాయం, పశుసంవర్ధక శాఖ, తాగునీరు, విద్య, పారిశుద్ధ్యం వంటి 29 అంశాలు.',
      'ఎన్నికల ప్రవర్తనా నియమావళి మరియు ప్రమాణ స్వీకార నమూనా ఫారాలు.'
    ]
  }
];

const PRACTICAL_TUTORIALS_EN_CONTENT: Record<string, {
  intro: string;
  problemStatement: string;
  prerequisites: string[];
  stepByStep: { stepTitle: string; detail: string }[];
  uiCheckpoints: string[];
  expectedResult: string;
  commonErrors: { error: string; cause: string }[];
  troubleshootingFixes: string[];
  precautions: string[];
  lastVerified: string;
}> = {
  'telangana-ap-ubd-birth-death-workflow': {
    intro: 'Under the Registration of Births and Deaths Act, 1969 (RBD Act), every birth and death within Gram Panchayat limits must be registered online (ubd.telangana.gov.in in Telangana / crsorgi.gov.in in AP) within the statutory period and issued with a digitally signed certificate.',
    problemStatement: 'Operators and Panchayat Secretaries often face confusion between Normal (within 21 days) vs Delayed Registration slabs (21–30 days, 30 days to 1 year, >1 year), supporting PDFs, and bilingual spelling accuracy.',
    prerequisites: [
      'Official Gram Panchayat UBD / CRS Operator and Registrar (Panchayat Secretary) credentials.',
      'Hospital Discharge Summary / Form-1 (Birth Report) or Form-2 (Death Report), plus Parents / Deceased Aadhaar copies.',
      'For delayed entries (>1 year): RDO / Sub-Collector Proceedings, Non-Availability Certificate (NAC), and Notary Affidavit (<200 KB PDF).',
      'Valid Class-3 DSC USB Token of the Panchayat Secretary (ProxKey or HYP2003 / ePass2003).'
    ],
    stepByStep: [
      { stepTitle: 'Step 1: Identify Time Slab for Registration', detail: 'Within 21 days: Free Normal Registration. 21–30 days: Delayed fee with GP Registrar approval. 30 days to 1 year: MPDO / authorized officer permission required. Beyond 1 year: RDO / Executive Magistrate proceedings mandatory.' },
      { stepTitle: 'Step 2: UBD Portal Login & Form Selection', detail: 'Open ubd.telangana.gov.in in Microsoft Edge (IE Mode) and sign in with GP RLB credentials. Navigate to Birth Registration -> Add Birth Registration (or Death Registration -> Add Death Registration).' },
      { stepTitle: 'Step 3: Enter Child / Deceased & Parent Details', detail: 'Enter Date of Birth/Death, Gender, Place of event (Institution/House), Father/Mother name, and permanent address accurately matching Aadhaar records in both English and Unicode Telugu.' },
      { stepTitle: 'Step 4: Upload Documents & Verify Draft Preview', detail: 'Upload hospital proof or RDO Proceedings PDF (<200 KB), print a Draft Preview, and confirm zero spelling mistakes with the applicant before submitting.' },
      { stepTitle: 'Step 5: Digital Signing via DSC USB Token', detail: 'Open Approve / Sign, connect the Secretary DSC USB token, choose the certificate in the Digital Signer popup, and enter the Token PIN to generate the QR-verified certificate.' }
    ],
    uiCheckpoints: [
      'Verify the small Internet Explorer ("e") icon appears in the Microsoft Edge address bar on the UBD login page.',
      'Confirm Telugu text renders clearly in Unicode without broken characters.',
      'Check that DSK / Digital Signer is active in the Windows System Tray when clicking Approve.'
    ],
    expectedResult: 'The application is approved and an official Birth/Death certificate PDF with QR Code and Digital Signature downloads immediately.',
    commonErrors: [
      { error: 'File Size Exceeds Maximum Limit / Invalid PDF Format', cause: 'Uploaded RDO proceedings or Aadhaar PDF exceeds 200 KB or contains special characters (@, #, &, spaces) in the filename.' },
      { error: 'Session Expired / Blank Page After Submit', cause: 'Form took longer than 15 minutes to complete or Edge IE5 Document Mode is disabled.' }
    ],
    troubleshootingFixes: [
      'Use E-Vedhika’s "PDF Compress" tool to shrink PDFs below 180 KB and rename using simple English letters/underscores (e.g., RDO_Order_123.pdf).',
      'Check session activity in another portal tab before hitting Submit.'
    ],
    precautions: [
      'Once signed with DSC, correcting a name or date requires a formal correction workflow—always double-check twice before signing.',
      'Record the online application reference number alongside the offline register serial number.'
    ],
    lastVerified: '14 November 2026'
  },
  'dsc-digital-signer-java-port-troubleshooting': {
    intro: 'To digitally sign certificates and bills on government portals (UBD, eGramSwaraj, IFMIS), "Digital Signer / DSK Service" and "Java JRE 8 (32-bit)" act as the local bridge between your browser and USB DSC token.',
    problemStatement: 'Field computers frequently display "Error in Signing", "DSC Signer Service Not Running", "Port 8080/8443 Connection Refused", or "Java Application Blocked by Security" even when the USB token is plugged in.',
    prerequisites: [
      'Windows 7 (SP1) / Windows 10 / Windows 11 with Administrator privileges.',
      'Java JRE 8 Update 202 or 301 (strictly x86 / 32-bit edition — even on 64-bit Windows).',
      'UBD Digital Signer (DSK Signer) installer and USB Token driver.'
    ],
    stepByStep: [
      { stepTitle: 'Step 1: Remove Conflicting Java & Install 32-bit Java', detail: 'Uninstall broken or conflicting Java versions via Control Panel -> Programs and Features, then install Java JRE 8 (32-bit / i586) from E-Vedhika Software Hub using "Run as Administrator".' },
      { stepTitle: 'Step 2: Configure Java -> Add Exception Site List', detail: 'Open "Configure Java" from Start Menu -> Security tab -> Edit Site List, and add https://ubd.telangana.gov.in, http://ubd.telangana.gov.in, https://ubdmis.telangana.gov.in, and http://127.0.0.1:8080.' },
      { stepTitle: 'Step 3: Run DSK / Digital Signer as Administrator', detail: 'Install DSK Signer, right-click the desktop shortcut and choose "Run as Administrator", then confirm the Signer icon stays active in the taskbar tray.' },
      { stepTitle: 'Step 4: Trust Localhost Loopback & Clear SSL State', detail: 'Open http://127.0.0.1:8080 or https://127.0.0.1:8443 and accept "Advanced -> Proceed to 127.0.0.1", then click "Clear SSL State" inside Internet Options -> Content.' }
    ],
    uiCheckpoints: [
      'Digital Signer / Java icon must remain visible and active in the Windows System Tray.',
      'Configure Java -> Security should show High level with UBD URLs listed under Exception Site List.',
      'In services.msc, "Smart Card (SCardSvr)" must be Running with Automatic startup.'
    ],
    expectedResult: 'Clicking "Sign / Approve" in UBD opens the DSC certificate selector within 2 seconds and completes signing immediately after entering PIN.',
    commonErrors: [
      { error: 'Failed to validate certificate / Application Blocked by Java Security', cause: 'Certificate revocation checks enabled in Configure Java -> Advanced, or portal URL missing from Exception Site List.' },
      { error: 'Signer Server Not Connected (127.0.0.1 Refused to Connect)', cause: 'Antivirus/firewall blocking port 8080 or DSK Signer not launched as Administrator.' }
    ],
    troubleshootingFixes: [
      'In Configure Java -> Advanced, set "Perform signed code certificate revocation checks on" to "Do not check" and click Apply.',
      'Run E-Vedhika UBD Setting Manager (v1.0.9) "17-Step Auto Configure" to apply all Java, Registry, and Firewall rules in 30 seconds.'
    ],
    precautions: [
      'Never plug in two DSC USB tokens simultaneously on the same PC while signing.',
      'Disable Java Auto-Update so an unexpected upgrade does not break legacy applets.'
    ],
    lastVerified: '14 November 2026'
  },
  'watchdata-proxkey-token-installation-guide': {
    intro: 'WatchData ProxKey USB Tokens require the proper Middleware driver and Windows Smart Card service so portals can detect the certificate cleanly.',
    problemStatement: 'Even though the ProxKey LED turns on when plugged in, systems report "No Token Detected" or WDProxKey fails to list the DSC certificate.',
    prerequisites: [
      'WatchData ProxKey USB Token with an active Class-3 DSC certificate.',
      'ProxKey Middleware Setup (Windows 7/10/11 compatible).',
      'User PIN for the USB token.'
    ],
    stepByStep: [
      { stepTitle: 'Step 1: Connect Token & Check Drive', detail: 'Plug the ProxKey token directly into a rear motherboard USB port, or download the latest WatchData ProxKey driver from E-Vedhika Software Hub.' },
      { stepTitle: 'Step 2: Install Driver as Administrator', detail: 'Right-click Setup.exe -> "Run as Administrator" and keep the token plugged in until setup finishes.' },
      { stepTitle: 'Step 3: Register Certificate in WDProxKey', detail: 'Launch "WDProxKey", open the Certificate tab, verify the holder name and validity dates, select the certificate, and click "Register Certificate".' },
      { stepTitle: 'Step 4: Confirm in Internet Options', detail: 'Press Win+R -> run "inetcpl.cpl" -> Content -> Certificates -> Personal tab to confirm your DSC certificate appears in the Windows store.' }
    ],
    uiCheckpoints: [
      'Bottom-left status in WDProxKey must show green "Token Status: Connected".',
      'Valid From / Valid To dates must cover today’s date.',
      'Diagnostic tab must report CSP and PKCS#11 modules as "OK".'
    ],
    expectedResult: 'The certificate registers in the Windows Certificate Store and signs documents seamlessly across UBD and eGramSwaraj.',
    commonErrors: [
      { error: 'Token Locked / Incorrect PIN Remaining Attempts: 0', cause: 'Entering an incorrect User PIN more than 6 consecutive times locks the token chip.' },
      { error: 'Smart Card Resource Manager is Not Running', cause: 'Windows SCardSvr service is stopped or disabled.' }
    ],
    troubleshootingFixes: [
      'Open Command Prompt (Admin) and run: sc config SCardSvr start= auto & net start SCardSvr.',
      'If locked, contact your DSC issuing vendor (eMudhra / Capricorn / Pantasign / VSign) to unlock via Admin SO PIN.'
    ],
    precautions: [
      'Never unplug the USB token mid-signing—doing so can corrupt the token chip.',
      'Renew expiring DSC certificates at least 15 days before expiry.'
    ],
    lastVerified: '14 November 2026'
  },
  'hyp2003-epass2003-auto-token-configuration': {
    intro: 'Feitian ePass2003Auto and Hypersecu HYP2003 are FIPS 140-2 USB tokens widely used across government portals requiring clean CSP configuration.',
    problemStatement: 'Certificates appear inside Token Manager, yet browsers throw "Private Key Not Found" or "Cannot Acquire Context" during signing.',
    prerequisites: [
      'ePass2003Auto or HYP2003 USB Token.',
      'ePass2003-Setup / HYP2003 Token Manager installer (available in Software Hub).',
      'Windows Administrator rights.'
    ],
    stepByStep: [
      { stepTitle: 'Step 1: Clean Old Driver & Install Fresh Setup', detail: 'Uninstall older ePass2003 versions, reboot Windows, and install the latest ePass2003 / HYP2003 setup as Administrator.' },
      { stepTitle: 'Step 2: Select Private CSP Option', detail: 'During installation, pick "Private CSP (EnterSafe / HyperPKI)" so both Java Signer and Edge IE Mode detect the token.' },
      { stepTitle: 'Step 3: Login & Register in Token Manager', detail: 'Open "ePass2003 Token Manager", click Login, enter your User PIN, select your certificate, and click "Register".' }
    ],
    uiCheckpoints: [
      'Token serial number and certificate details must both appear inside ePass2003 Token Manager.',
      'Logging in with User PIN should unlock key pair details without errors.'
    ],
    expectedResult: 'HYP2003 / ePass2003 works reliably via Windows CryptoAPI and PKCS#11 on UBD, eGramSwaraj, and IFMIS.',
    commonErrors: [
      { error: 'Keyset does not exist / Private Key cannot be accessed', cause: 'Certificate not registered via Token Manager or expired duplicate certificates lingering in the Personal Store.' }
    ],
    troubleshootingFixes: [
      'Remove expired certificates under Internet Options -> Content -> Certificates -> Personal, then click Register again inside Token Manager.'
    ],
    precautions: [
      'NEVER click "Initialize Token" inside ePass2003 Token Manager—doing so permanently wipes the digital certificate from the hardware token!'
    ],
    lastVerified: '14 November 2026'
  },
  'microsoft-edge-ie-mode-ie5-configuration': {
    intro: 'With Internet Explorer 11 retired on Windows 10 and 11, legacy portals (especially Telangana UBD) require Microsoft Edge "IE Mode" and "IE5 Document Mode".',
    problemStatement: 'Opening UBD in standard Chrome or Edge prevents menu buttons from clicking, logs users out immediately, or stops working when Edge’s 30-day manual IE list expires.',
    prerequisites: [
      'Up-to-date Microsoft Edge on Windows 10 or Windows 11.',
      'Internet connection and Windows Administrator privileges.'
    ],
    stepByStep: [
      { stepTitle: 'Step 1: Open Edge Default Browser Settings', detail: 'Open Microsoft Edge and navigate to "edge://settings/defaultbrowser" in the address bar.' },
      { stepTitle: 'Step 2: Enable Internet Explorer Mode', detail: 'Set "Allow sites to be reloaded in Internet Explorer mode (IE mode)" to "Allow" and click Restart.' },
      { stepTitle: 'Step 3: Add UBD URLs to IE Mode Pages', detail: 'After restarting, click "Add" under Internet Explorer mode pages and add https://ubd.telangana.gov.in/ and https://ubdmis.telangana.gov.in/.' },
      { stepTitle: 'Step 4: Enable Compatibility View & IE5 Mode', detail: 'When UBD opens, click the "e" (IE) icon in the address bar and enable Compatibility View; if layout aligns poorly, set Document Mode to IE5 via F12 IEChooser.' }
    ],
    uiCheckpoints: [
      'Small blue Internet Explorer "e" badge must appear on the left side of the address bar.',
      'Left navigation menus (Birth, Death, Search, Reports) should expand normally after login.'
    ],
    expectedResult: 'Legacy menus, print pop-ups, and DSC signing work identically to classic Internet Explorer 11.',
    commonErrors: [
      { error: 'IE Mode Pages Expired After 30 Days', cause: 'Edge clears manual user-added IE Mode entries after 30 days by default.' },
      { error: 'Certificate Print Pop-up Window Not Opening', cause: 'Pop-up Blocker is enabled inside Internet Options.' }
    ],
    troubleshootingFixes: [
      'Use an Enterprise Site List XML policy (configured automatically by E-Vedhika UBD Setting Manager v1.0.9) to prevent 30-day expiry.',
      'Press Win+R -> inetcpl.cpl -> Privacy tab -> uncheck "Turn on Pop-up Blocker" and Apply.'
    ],
    precautions: [
      'Use IE Mode strictly for legacy government portals; keep modern apps (e-vedhika.in, Gmail) in standard Edge or Chrome.'
    ],
    lastVerified: '14 November 2026'
  },
  'windows-troubleshooting-ssl-tls-firewall-guide': {
    intro: 'When government sites show "This page can’t be displayed" or "Secure connection failed", Windows Internet Options and Security protocols need updating.',
    problemStatement: 'Even on fast internet, government portals fail to load, ActiveX controls stay blocked, or invalid system clocks cause SSL errors.',
    prerequisites: [
      'Windows 7 / 8.1 / 10 / 11 PC.',
      'Access to Control Panel -> Internet Options.'
    ],
    stepByStep: [
      { stepTitle: 'Step 1: Verify System Date & IST Time Zone', detail: 'An incorrect CMOS clock breaks every HTTPS site. Confirm Time Zone is "(UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi" and click "Sync now".' },
      { stepTitle: 'Step 2: Enable TLS 1.0, TLS 1.1 & TLS 1.2', detail: 'Press Win+R -> run "inetcpl.cpl" -> Advanced tab -> check Use TLS 1.0, Use TLS 1.1, and Use TLS 1.2 -> click Apply.' },
      { stepTitle: 'Step 3: Add Trusted Sites & Enable ActiveX', detail: 'Under Security -> Trusted Sites -> Sites, add *.telangana.gov.in and *.gov.in, then enable ActiveX controls under Custom Level.' }
    ],
    uiCheckpoints: [
      'TLS 1.0, 1.1, and 1.2 checkboxes checked in Internet Options -> Advanced.',
      'Official government domains added to Trusted Sites.'
    ],
    expectedResult: 'SSL/TLS handshake failures disappear and government portals + DSC applets load smoothly.',
    commonErrors: [
      { error: 'Your clock is ahead / behind (NET::ERR_CERT_DATE_INVALID)', cause: 'PC date or year is out of sync.' }
    ],
    troubleshootingFixes: [
      'If the date resets after every power-off, replace the CR2032 CMOS battery on the motherboard.'
    ],
    precautions: [
      'Add only trusted government domains (*.gov.in, *.nic.in) to Trusted Sites.'
    ],
    lastVerified: '14 November 2026'
  },
  'gpdp-planning-panchayat-documentation-guide': {
    intro: 'Every Gram Panchayat must identify local priorities, obtain Gram Sabha approval, and upload its annual Gram Panchayat Development Plan (GPDP) on eGramSwaraj.',
    problemStatement: 'Delays frequently occur due to 15th Finance Commission Tied (60%) vs Untied (40%) split rules, LSDG 9 Theme mapping, and eGramSwaraj-PFMS maker/checker workflows.',
    prerequisites: [
      'Gram Sabha resolution copy and Panchayat Nirnay meeting upload.',
      'GP population data and annual Resource Envelope.',
      'eGramSwaraj Maker, Checker (Secretary), Approver (Sarpanch) credentials & DSC.'
    ],
    stepByStep: [
      { stepTitle: 'Step 1: Select Priority LSDG Theme in Gram Sabha', detail: 'Pass the Sankalp resolution across the 9 LSDG themes (Clean & Green Village, Water Sufficient Village, Healthy Village, etc.).' },
      { stepTitle: 'Step 2: Split 15th FC Tied (60%) vs Untied (40%) Grants', detail: 'Allocate at least 30% to Sanitation/ODF and 30% to Drinking Water/Rainwater Harvesting (60% Tied total), and up to 40% Untied for street lights, internal roads, and drains.' },
      { stepTitle: 'Step 3: Pre-Calculate Using E-Vedhika GPDP Planning Tool', detail: 'Enter your GP grant figures in E-Vedhika’s GPDP Planning Tool to validate Tied/Untied percentages automatically before portal entry.' },
      { stepTitle: 'Step 4: Upload & Approve Action Plan on eGramSwaraj', detail: 'Enter activities under Planning -> Action Plan on egramswaraj.gov.in, attach the Gram Sabha resolution, and approve.' }
    ],
    uiCheckpoints: [
      'Tied Sanitation >= 30% and Tied Drinking Water >= 30% verified.',
      'Each work properly mapped to estimated cost and fund source (15th FC / SFC / General Fund).'
    ],
    expectedResult: 'The annual GPDP passes portal validation cleanly and becomes ready for sanctions and PFMS e-Payments.',
    commonErrors: [
      { error: 'Allocated amount in Tied Grant is less than mandatory 30% limit', cause: 'Sanitation or Drinking Water Tied allocation is below the 30% threshold.' },
      { error: 'Vendor / DSC Mismatch in eGramSwaraj PFMS Payment', cause: 'Checker or Approver DSC certificate is not approved or synced with PFMS.' }
    ],
    troubleshootingFixes: [
      'Validate figures in E-Vedhika’s GPDP Budget Calculator beforehand to avoid portal percentage rejections.'
    ],
    precautions: [
      'Always follow latest Ministry of Panchayati Raj (egramswaraj.gov.in / auditonline.gov.in) circulars for official plan approval and audit compliance.'
    ],
    lastVerified: '14 November 2026'
  }
};

const PR_ACT_SECTIONS_EN_CONTENT: Record<string, {
  summary: string;
  details: string;
  keyPoints: string[];
  importantNote?: string;
}> = {
  'sec-4': {
    summary: 'Overview of forming new Gram Panchayats, population thresholds, and statutory corporate status.',
    details: 'Under the Telangana Panchayat Raj Act, 2018, the Commissioner/Government may notify any revenue village, hamlet, or thanda as a Gram Panchayat. Every Gram Panchayat is a body corporate with perpetual succession and a common seal.',
    keyPoints: [
      'Special recognition for Scheduled Area (PESA) thandas and tribal habitations.',
      'Power to acquire/hold property and enter into contracts in the GP’s corporate name.',
      'Ward division scaled by population (minimum 5 up to 20 wards).'
    ]
  },
  'sec-6': {
    summary: 'Gram Sabha membership, mandatory meeting schedule, quorum norms, and core powers.',
    details: 'Every person registered on the Gram Panchayat voter roll is a member of the Gram Sabha. A Gram Sabha must be convened at least once every 2 months (minimum 6 meetings per year), presided over by the Sarpanch.',
    keyPoints: [
      'Minimum voter quorum (scaled 50 to 500 depending on GP population) is mandatory.',
      'Agenda covers annual budget, audit reports, tax collections, and beneficiary selection.',
      'Failure to convene mandatory Gram Sabhas without valid reason attracts action against Sarpanch and Secretary.'
    ],
    importantNote: 'Adjourned meetings due to lack of quorum do not require quorum on the reconvened date, but attendance registers and photos remain mandatory.'
  },
  'sec-15': {
    summary: 'Eligibility criteria to contest as Sarpanch or Ward Member and statutory disqualification grounds.',
    details: 'Registered voters of the Gram Panchayat aged 21 years or above may contest, except government servants, convicted persons, or individuals holding overdue GP tax arrears.',
    keyPoints: [
      'Obtain a No-Dues Certificate by clearing House Tax or other GP dues prior to nomination.',
      'Absenteeism without leave for 3 consecutive GP meetings leads to disqualification.',
      'Individuals holding direct interest in Panchayat contracts are disqualified.'
    ]
  },
  'sec-32': {
    summary: 'Statutory duties of the Sarpanch, sanitation, plantation survival (85%), and Section 37 suspension rules.',
    details: 'The Sarpanch serves as executive head of the elected GP body—presiding over meetings, inspecting records, and supervising village works alongside the Panchayat Secretary.',
    keyPoints: [
      'Ensure 100% sanitation, LED street lighting, and safe drinking water supply across wards.',
      'Joint responsibility with Secretary to achieve at least 85% plant survival annually.',
      'Under Section 37, the District Collector may suspend or remove a Sarpanch for abuse of funds or neglect of duty.'
    ],
    importantNote: 'GP payments operate via joint digital signatures (DSC / PFMS) of the Sarpanch and Upa-Sarpanch / authorized signatory as per government norms.'
  },
  'sec-42': {
    summary: 'Comprehensive administrative, financial, civic, and field duties of the Panchayat Secretary.',
    details: 'Appointed by the Government for each GP or cluster, the Panchayat Secretary safeguards GP assets and registers, executes resolutions, drives 100% tax collection, and enforces building/layout laws.',
    keyPoints: [
      'Conduct morning field sanitation checks and submit daily DSR & attendance reports.',
      'Act as Registrar of Births & Deaths issuing digitally signed UBD certificates.',
      'Achieve 100% collection of House Tax, Water Tax, and License Fees and deposit promptly.',
      'Issue immediate notices against unauthorized layouts and illegal constructions.',
      'Maintain Minutes Book for Gram Sabha & GP meetings along with Cash Book.'
    ],
    importantNote: 'Neglect of duty or financial irregularities attract disciplinary action and recovery under Section 43.'
  },
  'sec-52': {
    summary: 'Core civic amenities that every Gram Panchayat must fund and maintain on priority.',
    details: 'Gram Panchayat funds must prioritize essential public services—daily sanitation, safe drinking water supply, and functional street lighting.',
    keyPoints: [
      'Door-to-door garbage collection, drain desilting, and Vaikuntadhamam maintenance.',
      'Maintaining internal Mission Bhagiratha drinking water pipelines cleanly.',
      'LED street light upkeep with daytime switch-off discipline.',
      'Nursery upkeep and protection of Haritha Haram avenues.'
    ]
  },
  'sec-61': {
    summary: 'House Tax assessment, water charges, advertisement fees, shandy auctions, and Own Source Revenue (OSR).',
    details: 'Gram Panchayats are statutorily empowered to levy House Tax on all buildings within GP limits based on capital value or annual rental value.',
    keyPoints: [
      'Conduct General Revision of House Tax assessments once every 5 years.',
      'Applicable exemptions apply to government buildings, places of worship, dharmashalas, and schools.',
      'Process property transfers (Mutations) within SLA and update the Assessment Register.',
      'Deposit collected revenues immediately into the GP bank/treasury account.'
    ]
  },
  'sec-113': {
    summary: 'Approval norms for residential layouts and new building permissions inside Gram Panchayats.',
    details: 'Prior Gram Panchayat and DTCP/HMDA approval is compulsory before converting agricultural land into plots or erecting buildings.',
    keyPoints: [
      'Online GP-level approval applies for residential buildings up to G+2 within notified limits.',
      'Layouts must execute a Gift Deed transferring 10% open space for parks/utilities to the GP.',
      'Unauthorized layouts cannot receive building permissions and are liable to demolition.'
    ],
    importantNote: 'Permissions obtained via false facts or setback violations may be revoked after notice under Section 114.'
  }
};

export function PracticalTutorialsHub() {
  const { isEn } = useSiteLang();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTutorialId, setActiveTutorialId] = useState<string>(PRACTICAL_TUTORIALS_DATA[0].id);

  const categories = [
    { id: 'all', label: isEn ? 'All Guides' : 'అన్ని ట్యుటోరియల్స్ (All Guides)' },
    { id: 'ubd_crs', label: isEn ? 'UBD & CRS Birth/Death' : 'UBD & CRS జనన/మరణ నమోదు' },
    { id: 'dsc_tokens', label: isEn ? 'DSC, ProxKey & HYP2003' : 'DSC, ProxKey & HYP2003 టోకెన్లు' },
    { id: 'browser_windows', label: isEn ? 'Edge IE Mode & Windows' : 'Edge IE Mode & Windows Fixes' },
    { id: 'gp_governance', label: isEn ? 'GPDP Plan & GP Records' : 'GPDP ప్రణాళిక & పంచాయతీ రికార్డులు' },
  ];

  const filteredTutorials = PRACTICAL_TUTORIALS_DATA.filter(
    (t) => selectedCategory === 'all' || t.category === selectedCategory
  );

  const activeTutorial =
    PRACTICAL_TUTORIALS_DATA.find((t) => t.id === activeTutorialId) || filteredTutorials[0];
  const activeTutEn = activeTutorial ? PRACTICAL_TUTORIALS_EN_CONTENT[activeTutorial.id] : undefined;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-gradient-to-r from-[#0d3b66] via-[#005086] to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-blue-800/40">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold">
            <GraduationCap size={14} /> 11-Point Verified Field Tutorials
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 text-xs font-bold">
            {tx(isEn, 'Telangana & AP Gram Panchayat Technical Hub', 'తెలంగాణ & ఆంధ్రప్రదేశ్ గ్రామ పంచాయతీ టెక్నికల్ హబ్')}
          </span>
        </div>
        <h2 className="text-xl sm:text-3xl font-black tracking-tight mb-2">
          {tx(isEn, 'Practical Technical Tutorials & Knowledge Hub', 'ప్రాక్టికల్ టెక్నికల్ ట్యుటోరియల్స్ & నాలెడ్జ్ హబ్ (Practical Tutorials)')}
        </h2>
        <p className="text-slate-200 text-xs sm:text-sm leading-relaxed max-w-4xl">
          {tx(
            isEn,
            '11-point step-by-step field troubleshooting guides for UBD, DSC tokens (ProxKey / HYP2003), Microsoft Edge IE Mode, Windows Security, and GPDP planning for Panchayat Secretaries and Computer Operators.',
            'గ్రామ పంచాయతీ కార్యదర్శులు, ఈ-పంచాయతీ కంప్యూటర్ ఆపరేటర్లు మరియు టెక్నికల్ సిబ్బంది క్షేత్రస్థాయిలో ఎదుర్కొనే UBD, DSC టోకెన్ (ProxKey / HYP2003), Microsoft Edge IE Mode, Windows సెక్యూరిటీ మరియు GPDP బడ్జెట్ ప్రణాళిక సమస్యలకు 11-అంశాల సమగ్ర దశలవారీ పరిష్కార మార్గదర్శిని.'
          )}
        </p>
      </div>

      {/* Official Rules vs Independent Guidance Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
        <ShieldAlert className="text-amber-600 shrink-0 mt-0.5" size={20} />
        <div className="text-xs text-amber-950 leading-relaxed space-y-1">
          <p className="font-black text-amber-900 uppercase tracking-wide">
            {tx(isEn, 'Official Rules vs Independent Guidance', 'అధికారిక నిబంధనలు vs స్వతంత్ర సాంకేతిక మార్గదర్శకత్వం (Official Rules vs Independent Guidance)')}
          </p>
          <p className="font-medium">
            {tx(
              isEn,
              <>These computer settings, DSC driver configurations, and workflow guides are independent practical references created by <strong>E-Vedhika</strong> to help field operators. Always treat official government portals (ubd.telangana.gov.in, crsorgi.gov.in, egramswaraj.gov.in) and circulars as authoritative for policy and legal matters.</>,
              <>ఇక్కడ అందించిన కంప్యూటర్ సెట్టింగ్స్, DSC డ్రైవర్ కాన్ఫిగరేషన్ మరియు వర్క్‌ఫ్లో ట్యుటోరియల్స్ క్షేత్రస్థాయి ఆపరేటర్ల సాంకేతిక సహాయం కోసం <strong>ఈ-వేదిక (E-Vedhika)</strong> రూపొందించిన స్వతంత్ర ప్రాక్టికల్ గైడ్‌లు. ప్రభుత్వ విధానపరమైన నిర్ణయాలు, చట్టపరమైన నిబంధనలు మరియు అధికారిక ఆదేశాల కోసం సంబంధిత ప్రభుత్వ పోర్టల్స్ (ubd.telangana.gov.in, crsorgi.gov.in, egramswaraj.gov.in) మరియు అధికారిక సర్క్యులర్లను మాత్రమే ప్రామాణికంగా తీసుకోవాలి.</>
            )}
          </p>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setSelectedCategory(cat.id);
              const firstMatch = PRACTICAL_TUTORIALS_DATA.find(
                (t) => cat.id === 'all' || t.category === cat.id
              );
              if (firstMatch) setActiveTutorialId(firstMatch.id);
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              selectedCategory === cat.id
                ? 'bg-[#0d3b66] text-white border-[#0d3b66] shadow-md'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-blue-50 hover:border-blue-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Main Split Layout: Tutorial Selector List + 11-Section Detailed View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 space-y-2.5">
          {filteredTutorials.map((tut) => {
            const isSelected = activeTutorial?.id === tut.id;
            return (
              <button
                key={tut.id}
                type="button"
                onClick={() => setActiveTutorialId(tut.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50/90 border-blue-500 shadow-md ring-2 ring-blue-500/15'
                    : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[10px] font-black uppercase tracking-wider">
                    {tut.badge}
                  </span>
                  <ChevronRight
                    size={15}
                    className={isSelected ? 'text-blue-600 translate-x-0.5 transition-transform' : 'text-slate-400'}
                  />
                </div>
                <h3 className="text-sm font-black text-slate-900 leading-snug mb-1">
                  {isEn ? tut.titleEn : tut.titleTe}
                </h3>
                {!isEn && (
                  <p className="text-[11px] text-slate-500 font-semibold line-clamp-2">
                    {tut.titleEn}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {/* Right 11-Point Structured Article */}
        {activeTutorial && (
          <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden">
            {/* Article Header */}
            <div className="p-6 sm:p-8 bg-gradient-to-br from-slate-50 to-blue-50/50 border-b border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="px-3 py-1 rounded-lg bg-[#0d3b66] text-white text-xs font-black uppercase tracking-wider">
                  {activeTutorial.badge}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200">
                  <Calendar size={13} /> {tx(isEn, '11. Last Verified:', '11. చివరిగా ధృవీకరించిన తేదీ:')} {isEn && activeTutEn ? activeTutEn.lastVerified : activeTutorial.lastVerified}
                </span>
              </div>
              <h3 className="text-lg sm:text-2xl font-black text-slate-900 leading-snug mb-1.5">
                {isEn ? activeTutorial.titleEn : activeTutorial.titleTe}
              </h3>
              {!isEn && (
                <p className="text-xs sm:text-sm font-bold text-slate-500">
                  {activeTutorial.titleEn}
                </p>
              )}
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {/* 1. Intro & 2. Problem Statement */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50/60 p-4 rounded-2xl border border-blue-100">
                  <h4 className="text-xs font-black text-blue-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Info size={15} className="text-blue-600" /> {tx(isEn, '1. Introduction', '1. పరిచయం (Introduction)')}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                    {isEn && activeTutEn ? activeTutEn.intro : activeTutorial.intro}
                  </p>
                </div>
                <div className="bg-rose-50/60 p-4 rounded-2xl border border-rose-100">
                  <h4 className="text-xs font-black text-rose-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <AlertTriangle size={15} className="text-rose-600" /> {tx(isEn, '2. Problem Statement', '2. సమస్య వివరణ (Problem Statement)')}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                    {isEn && activeTutEn ? activeTutEn.problemStatement : activeTutorial.problemStatement}
                  </p>
                </div>
              </div>

              {/* 3. Prerequisites */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <ClipboardCheck size={16} className="text-indigo-600" /> {tx(isEn, '3. Prerequisites & System Requirements', '3. ముందస్తు అవసరాలు (Prerequisites & System Requirements)')}
                </h4>
                <ul className="space-y-2">
                  {(isEn && activeTutEn ? activeTutEn.prerequisites : activeTutorial.prerequisites).map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                      <CheckCircle2 size={15} className="text-indigo-600 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 4. Step-by-Step */}
              <div className="space-y-3">
                <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Wrench size={16} className="text-blue-600" /> {tx(isEn, '4. Step-by-Step Solution', '4. దశలవారీ పరిష్కారం (Step-by-Step Solution)')}
                </h4>
                <div className="space-y-3">
                  {(isEn && activeTutEn ? activeTutEn.stepByStep : activeTutorial.stepByStep).map((s, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-start gap-3.5">
                      <div className="w-7 h-7 rounded-xl bg-[#0d3b66] text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <div className="space-y-1">
                        <h5 className="text-xs sm:text-sm font-black text-slate-900">{s.stepTitle}</h5>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">{s.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. UI Checkpoints & 6. Expected Result */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-indigo-50/60 p-4 rounded-2xl border border-indigo-100">
                  <h4 className="text-xs font-black text-indigo-900 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <MonitorCheck size={15} className="text-indigo-600" /> {tx(isEn, '5. UI Verification Checkpoints', '5. స్క్రీన్ / UI తనిఖీ సూచనలు (UI Verification Checkpoints)')}
                  </h4>
                  <ul className="space-y-2">
                    {(isEn && activeTutEn ? activeTutEn.uiCheckpoints : activeTutorial.uiCheckpoints).map((cp, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 font-medium leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0 mt-1.5" />
                        <span>{cp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200">
                  <h4 className="text-xs font-black text-emerald-900 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <CheckCircle2 size={15} className="text-emerald-600" /> {tx(isEn, '6. Expected Result', '6. ఆశించిన ఫలితం (Expected Result)')}
                  </h4>
                  <p className="text-xs sm:text-sm text-emerald-950 font-medium leading-relaxed">
                    {isEn && activeTutEn ? activeTutEn.expectedResult : activeTutorial.expectedResult}
                  </p>
                </div>
              </div>

              {/* 7. Common Errors & 8. Fixes */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                <div>
                  <h4 className="text-xs sm:text-sm font-black text-rose-900 uppercase tracking-wider mb-2.5 flex items-center gap-2">
                    <AlertTriangle size={15} className="text-rose-600" /> {tx(isEn, '7. Common Errors & Causes', '7. సాధారణ సమస్యలు & కారణాలు (Common Errors)')}
                  </h4>
                  <div className="space-y-2">
                    {(isEn && activeTutEn ? activeTutEn.commonErrors : activeTutorial.commonErrors).map((ce, idx) => (
                      <div key={idx} className="bg-white p-3.5 rounded-xl border border-rose-100">
                        <p className="text-xs font-black text-rose-700 font-mono mb-1">❌ {ce.error}</p>
                        <p className="text-xs text-slate-700 font-medium"><strong>{tx(isEn, 'Cause:', 'కారణం:')}</strong> {ce.cause}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs sm:text-sm font-black text-emerald-900 uppercase tracking-wider mb-2.5 flex items-center gap-2">
                    <Terminal size={15} className="text-emerald-600" /> {tx(isEn, '8. Troubleshooting Fixes', '8. పరిష్కార మార్గాలు (Troubleshooting Fixes)')}
                  </h4>
                  <ul className="space-y-2">
                    {(isEn && activeTutEn ? activeTutEn.troubleshootingFixes : activeTutorial.troubleshootingFixes).map((fix, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 bg-white p-3 rounded-xl border border-emerald-100 font-medium">
                        <CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{fix}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 9. Precautions & 10. Sources */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-amber-50/80 p-4 rounded-2xl border border-amber-200">
                  <h4 className="text-xs font-black text-amber-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <ShieldAlert size={15} className="text-amber-600" /> {tx(isEn, '9. Important Precautions', '9. ముఖ్యమైన జాగ్రత్తలు (Important Precautions)')}
                  </h4>
                  <ul className="space-y-2">
                    {(isEn && activeTutEn ? activeTutEn.precautions : activeTutorial.precautions).map((pre, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-amber-950 font-medium leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0 mt-1.5" />
                        <span>{pre}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <ExternalLink size={15} className="text-blue-600" /> {tx(isEn, '10. Official Reference Sources', '10. అధికారిక సమాచార వనరులు (Official Reference Sources)')}
                  </h4>
                  <ul className="space-y-2">
                    {activeTutorial.officialSources.map((src, idx) => (
                      <li key={idx}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-900 underline"
                        >
                          <ExternalLink size={12} /> {src.name} ({src.url})
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function KnowledgeHubSection({ initialTab = 'pr_act' }: { initialTab?: 'pr_act' | 'tutorials' | 'gp_records' | 'coding_analytics' } = {}) {
  const { isEn } = useSiteLang();
  const [activeView, setActiveView] = useState<'pr_act' | 'tutorials' | 'gp_records' | 'coding_analytics'>(initialTab);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeSection, setActiveSection] = useState<ActSection | null>(PR_ACT_SECTIONS[4]); // Default to Section 42 (Panchayat Secretary Duties)

  const categories = [
    { id: 'all', label: isEn ? 'All Categories' : 'అన్ని విభాగాలు (All)', icon: Book },
    { id: 'governance', label: isEn ? 'GP Governance' : 'గ్రామ పంచాయతీ పాలన', icon: Building2 },
    { id: 'duties', label: isEn ? 'Duties & Powers' : 'విధులు & అధికారాలు', icon: Users },
    { id: 'finance', label: isEn ? 'Taxes & Finance' : 'పన్నులు & ఆర్థికం', icon: Coins },
    { id: 'services', label: isEn ? 'Services & Permissions' : 'పౌర సేవలు & అనుమతులు', icon: Scale },
    { id: 'elections', label: isEn ? 'Elections & Rules' : 'ఎన్నికలు & అనర్హతలు', icon: Gavel },
  ];

  const filteredSections = PR_ACT_SECTIONS.filter((sec) => {
    const matchesCategory = selectedCategory === 'all' || sec.category === selectedCategory;
    const enSec = PR_ACT_SECTIONS_EN_CONTENT[sec.id];
    const matchesSearch =
      !searchTerm.trim() ||
      sec.titleTe.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sec.titleEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sec.sectionNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sec.summaryTe.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sec.detailsTe.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (enSec?.summary.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
      (enSec?.details.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    return matchesCategory && matchesSearch;
  });

  const activeSecEn = activeSection ? PR_ACT_SECTIONS_EN_CONTENT[activeSection.id] : undefined;

  return (
    <div className="space-y-6">
      {/* Top Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveView('pr_act')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
            activeView === 'pr_act'
              ? 'bg-[#0d3b66] text-white shadow-sm'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Scale size={15} />
          <span>{tx(isEn, '1. Telangana PR Act 2018 Guide', '1. తెలంగాణ పంచాయతీరాజ్ చట్టం 2018 (TS PR Act Guide)')}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView('coding_analytics')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
            activeView === 'coding_analytics'
              ? 'bg-[#0d3b66] text-white shadow-sm'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Terminal size={15} />
          <span>{tx(isEn, '2. Excel, Sheets, Python, NumPy, Pandas & Power BI Hub', '2. Excel, Sheets, Python, NumPy, Pandas & Power BI హబ్')}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView('tutorials')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
            activeView === 'tutorials'
              ? 'bg-[#0d3b66] text-white shadow-sm'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <GraduationCap size={15} />
          <span>{tx(isEn, '3. 11-Point UBD, DSC & IE Mode Tutorials', '3. 11-అంశాల UBD, DSC & IE Mode ట్యుటోరియల్స్')}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView('gp_records')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
            activeView === 'gp_records'
              ? 'bg-[#0d3b66] text-white shadow-sm'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <FileText size={15} />
          <span>{tx(isEn, '4. Gram Panchayat Registers & Digital Docs', '4. గ్రామ పంచాయతీ రిజిస్టర్లు & డిజిటల్ డాక్యుమెంటేషన్')}</span>
        </button>
      </div>

      {activeView === 'coding_analytics' && <LearningCenterTracks />}

      {activeView === 'tutorials' && (
        <div className="space-y-8">
          <PracticalTutorialsHub />
          <LearningCenterTracks />
        </div>
      )}

      {activeView === 'gp_records' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
              Gram Panchayat Digital Documentation &amp; Registers
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
              {tx(isEn, 'Key Gram Panchayat Registers, Audit & Digital Records Guide', 'గ్రామ పంచాయతీ ముఖ్యమైన రిజిస్టర్లు, ఆడిట్ & డిజిటల్ నిర్వహణ మార్గదర్శిని')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium leading-relaxed">
              {tx(
                isEn,
                'Essential offline statutory registers and synchronized online portal records (e-Panchayat, eGramSwaraj, UBD, AuditOnline) to be maintained by Panchayat Secretaries and Operators.',
                'పంచాయతీ కార్యదర్శులు మరియు ఈ-పంచాయతీ కంప్యూటర్ ఆపరేటర్లు గ్రామ పంచాయతీ కార్యాలయంలో భౌతికంగా (Offline Registers) మరియు ఆన్‌లైన్ పోర్టల్స్‌లో (e-Panchayat, eGramSwaraj, UBD, AuditOnline) సమన్వయంతో నిర్వహించాల్సిన కీలక రికార్డుల వివరాలు.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(isEn ? [
              {
                title: '1. Administrative & Meeting Registers',
                items: [
                  'Gram Sabha Minutes Register & Attendance Book — bi-monthly Gram Sabha resolutions and Panchayat Nirnay uploads.',
                  'Gram Panchayat Governing Body Meeting Minutes Book — monthly board resolutions.',
                  'Employee Attendance & Multi-Purpose Workers (MPW) Salary Register.'
                ]
              },
              {
                title: '2. Taxation & Revenue Records',
                items: [
                  'House Tax Assessment & Demand Register (DCB) — 100% reconciled with online e-Panchayat House Tax DCB Live.',
                  'Property Transfer (Mutation) Applications Register & Valuation Records.',
                  'Trade License, Weekly Shandy & Auction Income Register.'
                ]
              },
              {
                title: '3. Financial, Budget & Audit Records',
                items: [
                  'Cash Book & Fund-wise Ledgers (15th FC Tied/Untied, SFC, General Fund).',
                  'eGramSwaraj Day Book Closing, Monthly Reconciliation & PFMS e-Payment Vouchers File.',
                  'AuditOnline (auditonline.gov.in) Annual Audit Reports & Supporting Vouchers.'
                ]
              },
              {
                title: '4. Civic & Technical Registers',
                items: [
                  'Birth & Death Registration Registers (Form-1, Form-2, Form-3) — monthly reconciliation against UBD online certificates.',
                  'Building Permission & Layout Register.',
                  'LED Street Lights Inventory, Sanitation Tractor Log Book & Drinking Water Supply Register.'
                ]
              }
            ] : [
              {
                title: '1. పరిపాలనా & సమావేశ రిజిస్టర్లు (Administrative Registers)',
                items: [
                  'గ్రామ సభ మినిట్స్ పుస్తకం (Gram Sabha Minutes Register) & హాజరు రిజిస్టర్ — ప్రతి 2 నెలలకు ఒకసారి జరిగే గ్రామ సభ తీర్మానాలు మరియు Panchayat Nirnay పోర్టల్ అప్‌లోడ్.',
                  'గ్రామ పంచాయతీ పాలకవర్గ సమావేశ మినిట్స్ పుస్తకం (GP Meeting Minutes Book) — నెలవారీ సమావేశ తీర్మానాల నమోదు.',
                  'ఉద్యోగుల హాజరు & మల్టీ-పర్పస్ వర్కర్స్ (MPW) వేతన రిజిస్టర్.'
                ]
              },
              {
                title: '2. పన్నులు & రెవెన్యూ రిజిస్టర్లు (Taxation & Revenue Records)',
                items: [
                  'ఇంటి పన్ను అసెస్‌మెంట్ & డిమాండ్ రిజిస్టర్ (House Tax Assessment & DCB Register) — ఆన్‌లైన్ e-Panchayat House Tax DCB Live తో 100% సరిపోలిక.',
                  'ఆస్తి బదిలీ (Mutation) దరఖాస్తుల రిజిస్టర్ మరియు వాల్యుయేషన్ సర్టిఫికెట్ల రికార్డు.',
                  'ట్రేడ్ లైసెన్స్, సంతలు మరియు వేలం పాటల ఆదాయ రిజిస్టర్.'
                ]
              },
              {
                title: '3. ఆర్థిక, బడ్జెట్ & ఆడిట్ రికార్డులు (Financial & Audit Records)',
                items: [
                  'క్యాష్ బుక్ (Cash Book) & నిధుల వారీ లెడ్జర్లు (15th FC Tied/Untied, SFC, General Fund).',
                  'eGramSwaraj Day Book Closing, Monthly Reconciliation మరియు PFMS e-Payment ఓచర్ల ఫైల్.',
                  'AuditOnline (auditonline.gov.in) వార్షిక ఆడిట్ నివేదికలు మరియు ఓచర్ల భద్రత.'
                ]
              },
              {
                title: '4. పౌర సేవలు & సాంకేతిక రిజిస్టర్లు (Civic & Technical Registers)',
                items: [
                  'జనన మరియు మరణ నమోదు రిజిస్టర్లు (Form-1, Form-2, Form-3) — UBD ఆన్‌లైన్ సర్టిఫికెట్లతో నెలవారీ సరిపోలిక.',
                  'భవన నిర్మాణ అనుమతులు & లేఅవుట్ రిజిస్టర్ (Building Permission & Layout Register).',
                  'వీధి దీపాలు (LED Street Lights), పారిశుద్ధ్య ట్రాక్టర్ లాగ్ బుక్ మరియు తాగునీటి సరఫరా రిజిస్టర్.'
                ]
              }
            ]).map((box, idx) => (
              <div key={idx} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
                <h3 className="text-sm font-black text-[#0d3b66]">{box.title}</h3>
                <ul className="space-y-2">
                  {box.items.map((it, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-700 font-medium leading-relaxed">
                      <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeView === 'pr_act' && (
        <>
          {/* Hero Header */}
          <div className="bg-gradient-to-r from-indigo-900 via-blue-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10 max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-amber-300">
                <Sparkles size={14} /> {tx(isEn, 'Telangana Panchayat Raj Act, 2018 (Act No. 5 of 2018)', 'తెలంగాణ పంచాయతీ రాజ్ చట్టం - 2018 (Telangana PR Act, 2018)')}
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                {tx(isEn, 'Knowledge Hub & Panchayat Raj Act Guide', 'నాలెడ్జ్ హబ్ & పంచాయతీ రాజ్ చట్టం గైడ్')}
              </h2>
              <p className="text-slate-200 text-xs sm:text-sm leading-relaxed">
                {tx(
                  isEn,
                  'Complete statutory reference covering key sections, powers, duties, and compliance rules under the Telangana Panchayat Raj Act, 2018 for Secretaries, Operators, Sarpanches, and Citizens.',
                  'గ్రామ పంచాయతీ కార్యదర్శులు, ఈ-పంచాయతీ కంప్యూటర్ ఆపరేటర్లు, సర్పంచులు, వార్డు సభ్యులు మరియు గ్రామ పౌరుల కోసం తెలంగాణ పంచాయతీ రాజ్ చట్టం 2018 లోని కీలక సెక్షన్లు, అధికారాలు, విధులు మరియు నిబంధనల సమగ్ర తెలుగు సమాచార కేంద్రం.'
                )}
              </p>
            </div>
          </div>

          <PrActInteractiveAssistant />

          {/* Search & Category Filter */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={isEn ? 'Search section number or topic (e.g., Panchayat Secretary, Gram Sabha, House Tax, Building)...' : 'సెక్షన్ నంబర్ లేదా అంశాన్ని వెతకండి (ఉదా: పంచాయతీ కార్యదర్శి, గ్రామ సభ, ఇంటి పన్ను, భవన అనుమతి)...'}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Icon size={14} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left List */}
            <div className="lg:col-span-5 space-y-3">
              {filteredSections.map((sec) => {
                const isSelected = activeSection?.id === sec.id;
                const secEn = PR_ACT_SECTIONS_EN_CONTENT[sec.id];
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveSection(sec)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/80 border-blue-500 shadow-md ring-2 ring-blue-500/10'
                        : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 bg-blue-100/80 px-2.5 py-0.5 rounded-md">
                        {isEn ? (sec.sectionNumber.match(/\(([^)]+)\)/)?.[1] || sec.sectionNumber) : sec.sectionNumber}
                      </span>
                      <ChevronRight
                        size={16}
                        className={isSelected ? 'text-blue-600 translate-x-0.5 transition-transform' : 'text-slate-400'}
                      />
                    </div>
                    <h3 className="text-sm font-black text-slate-900 mb-1 leading-snug">
                      {isEn ? sec.titleEn : sec.titleTe}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {isEn && secEn ? secEn.summary : sec.summaryTe}
                    </p>
                  </button>
                );
              })}

              {filteredSections.length === 0 && (
                <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-2">
                  <Info className="mx-auto text-slate-400" size={28} />
                  <p className="text-sm font-bold text-slate-700">{tx(isEn, 'No matching section found', 'మీరు వెతికిన అంశం కనుగొనబడలేదు')}</p>
                  <p className="text-xs text-slate-500">{tx(isEn, 'Try another keyword or select All Categories.', 'దయచేసి వేరే కీవర్డ్ లేదా అన్ని విభాగాలను ఎంచుకోండి.')}</p>
                </div>
              )}
            </div>

            {/* Right Detail Panel */}
            <div className="lg:col-span-7">
              {activeSection ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6 sticky top-4">
                  <div className="border-b border-slate-100 pb-4 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-black text-xs border border-indigo-100">
                        {isEn ? (activeSection.sectionNumber.match(/\(([^)]+)\)/)?.[1] || activeSection.sectionNumber) : activeSection.sectionNumber}
                      </span>
                      {!isEn && (
                        <span className="text-xs text-slate-400 font-semibold">
                          • {activeSection.titleEn}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                      {isEn ? activeSection.titleEn : activeSection.titleTe}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <FileText size={14} className="text-blue-600" /> {tx(isEn, 'Detailed Overview', 'చట్టం వివరణ (Detailed Overview)')}
                    </h4>
                    <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      {isEn && activeSecEn ? activeSecEn.details : activeSection.detailsTe}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-emerald-600" /> {tx(isEn, 'Key Provisions', 'ముఖ్యమైన ముఖ్యాంశాలు (Key Provisions)')}
                    </h4>
                    <ul className="space-y-2.5">
                      {(isEn && activeSecEn ? activeSecEn.keyPoints : activeSection.keyPointsTe).map((pt, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm text-slate-700 bg-emerald-50/40 p-3.5 rounded-xl border border-emerald-100/80"
                        >
                          <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span className="leading-relaxed">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {activeSection.importantNoteTe && (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                      <ShieldAlert className="text-amber-600 shrink-0 mt-0.5" size={18} />
                      <div className="space-y-1">
                        <span className="text-xs font-black uppercase tracking-wider text-amber-800 block">
                          {tx(isEn, 'Important Legal Note', 'ముఖ్య గమనిక (Important Legal Note)')}
                        </span>
                        <p className="text-xs text-amber-900 leading-relaxed font-medium">
                          {isEn && activeSecEn?.importantNote ? activeSecEn.importantNote : activeSection.importantNoteTe}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{tx(isEn, 'Source: Telangana Panchayat Raj Act, 2018 (Act No. 5 of 2018)', 'ఆధారం: తెలంగాణ పంచాయతీ రాజ్ చట్టం, 2018 (Act No. 5 of 2018)')}</span>
                    <span className="font-bold text-slate-500">E-Vedhika Knowledge Hub</span>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function PRActHub(_props?: any) {
  return <KnowledgeHubSection />;
}
export default KnowledgeHubSection;
