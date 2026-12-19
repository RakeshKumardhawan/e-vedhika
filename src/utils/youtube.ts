export interface ToolTutorial {
  id: string; // tool key e.g. 'dsr_analyzer', 'multi_dsr', 'excel_merger', etc.
  toolName: string; // Telugu / English tool title
  category: string;
  youtubeUrl: string;
  embedUrl: string;
  description?: string;
  steps?: string[];
  updatedAt?: string;
}

/**
 * Transforms various YouTube URL formats (standard, watch, share, shorts, embed)
 * into a clean iframe embed URL with optional parameters.
 */
export function parseYouTubeEmbedUrl(url: string): string {
  if (!url || typeof url !== 'string') return '';
  
  const trimmed = url.trim();

  // Guard against dummy placeholder video
  if (trimmed.includes('dQw4w9WgXcQ') || trimmed === '') {
    return '';
  }

  // Already embed format
  if (trimmed.includes('youtube.com/embed/')) {
    const cleanUrl = trimmed.split('?')[0];
    const videoId = cleanUrl.split('youtube.com/embed/')[1];
    if (videoId) return `https://www.youtube.com/embed/${videoId}`;
    return trimmed;
  }

  // Shorts format: https://www.youtube.com/shorts/VIDEO_ID
  if (trimmed.includes('youtube.com/shorts/')) {
    const videoId = trimmed.split('youtube.com/shorts/')[1]?.split('?')[0]?.split('/')[0];
    if (videoId) return `https://www.youtube.com/embed/${videoId}`;
  }

  // standard watch format: https://www.youtube.com/watch?v=VIDEO_ID
  if (trimmed.includes('youtube.com/watch')) {
    try {
      const parsedUrl = new URL(trimmed);
      const videoId = parsedUrl.searchParams.get('v');
      if (videoId) return `https://www.youtube.com/embed/${videoId}`;
    } catch {
      // fallback regex search
      const match = trimmed.match(/[?&]v=([^&]+)/);
      if (match && match[1]) return `https://www.youtube.com/embed/${match[1]}`;
    }
  }

  // Shortened format: https://youtu.be/VIDEO_ID
  if (trimmed.includes('youtu.be/')) {
    const videoId = trimmed.split('youtu.be/')[1]?.split('?')[0]?.split('/')[0];
    if (videoId) return `https://www.youtube.com/embed/${videoId}`;
  }

  // Direct video ID (11 chars)
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return `https://www.youtube.com/embed/${trimmed}`;
  }

  return trimmed;
}

/**
 * Extracts YouTube Video ID for thumbnail generation
 */
export function getYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  const embed = parseYouTubeEmbedUrl(url);
  if (embed.includes('/embed/')) {
    return embed.split('/embed/')[1]?.split('?')[0] || null;
  }
  return null;
}

/**
 * Returns HD thumbnail URL for a given YouTube URL
 */
export function getYouTubeThumbnailUrl(url: string): string {
  const id = getYouTubeVideoId(url);
  if (id) {
    return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
  }
  return 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&q=80&w=600';
}

/**
 * Initial Default Tool Tutorials list across all tools on E-Vedhika platform
 */
export const DEFAULT_TOOL_TUTORIALS: ToolTutorial[] = [
  {
    id: 'dsr_analyzer',
    toolName: 'Daily DSR Analyzer',
    category: 'Report Tools',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Complete workflow for uploading daily DSR spreadsheets, analyzing attendance stats, and resolving common errors.',
    steps: [
      'Upload the DSR Excel or HTML file into the analyzer.',
      'Review the automatically parsed Mandal and GP metrics.',
      'Download the consolidated PDF or Excel summary report.'
    ]
  },
  {
    id: 'multi_dsr',
    toolName: 'Multi-Day DSR Analyzer',
    category: 'Report Tools',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Guide for combining multi-day DSR files together into a single comparative summary report.',
    steps: [
      'Select DSR Excel files across multiple dates.',
      'Click Analyze to inspect combined trends and GP summaries.'
    ]
  },
  {
    id: 'excel_merger',
    toolName: 'Excel File Merge Tool',
    category: 'Data Processing',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Combine multiple Excel workbooks or sheets into a single master Excel workbook.',
    steps: [
      'Drag and drop multiple Excel files at once.',
      'Verify sheet order and click "Merge Excel Files".'
    ]
  },
  {
    id: 'pdf_compressor',
    toolName: 'PDF Compressor & Studio',
    category: 'Document Tools',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Compress large PDF files down to portal size limits without losing readability.',
    steps: [
      'Choose a PDF file and select your target size/compression level.',
      'Click Compress and download the optimized PDF.'
    ]
  },
  {
    id: 'farmer_registry',
    toolName: 'Farmer Registry Tool',
    category: 'Rural & Agriculture Tools',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Collect, verify, and reconcile farmer records and Pattadar passbook details.',
    steps: [
      'Upload your Bucket ID and Passbook Excel sheets.',
      'Verify farmer records and export the matched output.'
    ]
  },
  {
    id: 'gpdp',
    toolName: 'GPDP Planning Tool',
    category: 'Panchayat Administration',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Prepare Gram Panchayat Development Plan (GPDP) budget estimates and grant allocations online.',
    steps: [
      'Enter Gram Panchayat details and 15th Finance grant amounts.',
      'Download the draft and final development plan report.'
    ]
  },
  {
    id: 'monthly_activity',
    toolName: 'Monthly Activity (MAS) Formatter',
    category: 'Report Tools',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Format monthly e-Panchayat MAS activity spreadsheets into clean, print-ready government tables.',
    steps: [
      'Upload your Monthly Activity Excel export.',
      'Use auto-format to generate the ready-to-print matrix.'
    ]
  },
  {
    id: 'cloud_storage',
    toolName: 'Excel File Manager & Cloud Storage',
    category: 'Data Security & Backup',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Organize important official spreadsheets and download templates anytime from cloud storage.',
    steps: [
      'Open the File Manager and upload files.',
      'Organize folders cleanly for quick team retrieval.'
    ]
  },
  {
    id: 'software_hub',
    toolName: 'Software Hub (Drivers & Utilities)',
    category: 'Software & Drivers',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Download official DSC token drivers, Java 32-bit installers, and workstation setup utilities.',
    steps: [
      'Select the required driver or setup utility.',
      'Follow the installation notes for Windows & Edge IE Mode.'
    ]
  },
  {
    id: 'gos_formats',
    toolName: 'Application Formats & GOs',
    category: 'Government Orders',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Browse the latest Government Orders (GOs), official proformas, and application formats.',
    steps: [
      'Search by keyword or filter by category.',
      'Open any document to preview or print.'
    ]
  },
  {
    id: 'useful_links',
    toolName: 'Useful Web Links',
    category: 'Portals & Directory',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Quick-access directory of official department websites and government web portals.',
    steps: [
      'Select any department card.',
      'Launch the official external portal directly.'
    ]
  },
  {
    id: 'excel_a4_print',
    toolName: 'Excel → A4 Print Formatter',
    category: 'Printing Tools',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Format wide Excel spreadsheets so columns fit cleanly onto A4 print pages without cutoff.',
    steps: [
      'Choose your Excel workbook.',
      'Auto-fit page orientation, columns, and print headers.'
    ]
  },
  {
    id: 'knowledge_hub',
    toolName: 'Digital Training & Knowledge Hub',
    category: 'Training & Knowledge',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Access official training guides, user manuals, and interactive walkthrough modules.',
    steps: [
      'Browse the table of contents.',
      'Select any training topic or reference manual.'
    ]
  },
  {
    id: 'ubd_monitoring',
    toolName: 'UBD Live Monitoring Center',
    category: 'System Monitoring',
    youtubeUrl: '',
    embedUrl: '',
    description: 'Monitor workstation live telemetry, DSC token health, and Mandal PC diagnostics.',
    steps: [
      'Open the UBD Monitoring tab.',
      'Review workstation health, DSC token status, and activity logs.'
    ]
  }
];
