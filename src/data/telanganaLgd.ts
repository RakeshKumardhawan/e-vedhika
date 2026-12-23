// Official Telangana State (36) & 32 Rural Zilla Parishad Districts with exact live LGD codes
// Verified directly against https://egramswaraj.gov.in/getMobileData/getYearBookClosedDistrictWise/2024-2025/36/GP
export interface DistrictMeta {
  code: string;
  name: string;
}

export const DEFAULT_STATE_CODE = "36";
export const DEFAULT_STATE_NAME = "Telangana";

export const TELANGANA_DISTRICTS: DistrictMeta[] = [
  { code: "457", name: "Adilabad" },
  { code: "289874", name: "Bhadradri Kothagudem" },
  { code: "477", name: "Hanumakonda" },
  { code: "289872", name: "Jagitial" },
  { code: "289875", name: "Jangoan" },
  { code: "289876", name: "Jayashankar Bhupalapally" },
  { code: "289877", name: "Jogulamba Gadwal" },
  { code: "289878", name: "Kamareddy" },
  { code: "463", name: "Karimnagar" },
  { code: "464", name: "Khammam" },
  { code: "289870", name: "Kumuram Bheem Asifabad" },
  { code: "289879", name: "Mahabubabad" },
  { code: "467", name: "Mahabubnagar" },
  { code: "289868", name: "Mancherial" },
  { code: "468", name: "Medak" },
  { code: "289880", name: "Medchal Malkajgiri" },
  { code: "289889", name: "Mulugu" },
  { code: "289881", name: "Nagarkurnool" },
  { code: "469", name: "Nalgonda" },
  { code: "289890", name: "Narayanpet" },
  { code: "289869", name: "Nirmal" },
  { code: "471", name: "Nizamabad" },
  { code: "289871", name: "Peddapalli" },
  { code: "289873", name: "Rajanna Sircilla" },
  { code: "473", name: "Rangareddi" },
  { code: "289882", name: "Sangareddy" },
  { code: "289883", name: "Siddipet" },
  { code: "289884", name: "Suryapet" },
  { code: "289885", name: "Vikarabad" },
  { code: "289886", name: "Wanaparthy" },
  { code: "289887", name: "Warangal" },
  { code: "289888", name: "Yadadri Bhuvanagiri" },
];

export const CENTRAL_FIN_YEARS: string[] = [
  "2025-2026",
  "2024-2025",
  "2023-2024",
  "2022-2023",
  "2021-2022",
  "2020-2021",
  "2019-2020",
];

export const CENTRAL_SCHEMES = [
  { id: "3287", label: "XVFC (15th Finance Commission)" },
  { id: "1963", label: "XVIFC (16th Finance Commission)" },
  { id: "2813", label: "FFC (14th Finance Commission)" },
];

export const EPO_FILTER_OPTIONS = [
  { id: "ALL", label: "All ePOs" },
  { id: "MAKER", label: "With Maker (PS) DSC" },
  { id: "CHECKER", label: "With Checker (Sarpanch) DSC" },
  { id: "PFMS", label: "With PFMS / Bank" },
  { id: "PAID", label: "Successfully Paid" },
  { id: "REJECTED", label: "Rejected ePOs" },
] as const;

export type EpoFilterId = (typeof EPO_FILTER_OPTIONS)[number]["id"];
