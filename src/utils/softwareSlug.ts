// Generates clean, branded E-Vedhika software download URLs:
// e.g. https://www.e-vedhika.in/download/mantra-mfs100-rd-service

export function slugifySoftwareName(name: string): string {
  const cleaned = (name || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || "software";
}

export function getBrandedDownloadPath(nameOrId: string): string {
  return `/download/${slugifySoftwareName(nameOrId)}`;
}

export function getBrandedDownloadUrl(nameOrId: string, baseUrl?: string): string {
  const origin =
    baseUrl ||
    (typeof window !== "undefined" ? window.location.origin : "https://www.e-vedhika.in");
  return `${origin.replace(/\/+$/, "")}${getBrandedDownloadPath(nameOrId)}`;
}

export function extractDownloadSlugFromPath(pathname: string): string | null {
  const match = (pathname || "").match(/^\/download\/([^/?#]+)/i);
  if (!match || !match[1]) return null;
  try {
    return decodeURIComponent(match[1]).trim().toLowerCase();
  } catch {
    return match[1].trim().toLowerCase();
  }
}

export function matchesSoftwareSlug(
  item: { id?: string; name?: string; downloadUrl?: string },
  rawSlug: string,
): boolean {
  const target = (rawSlug || "").trim().toLowerCase();
  if (!target) return false;
  const itemSlug = slugifySoftwareName(item.name || "");
  const normalizedTarget = slugifySoftwareName(target);
  return (
    (item.id && item.id.toLowerCase() === target) ||
    itemSlug === target ||
    itemSlug === normalizedTarget
  );
}

export function isDirectFileLink(item: {
  itemType?: string;
  downloadUrl?: string;
  fileFormat?: string;
}): boolean {
  if (item.itemType === "file") return true;
  if (item.itemType === "link") return false;
  const url = (item.downloadUrl || "").toLowerCase();
  return (
    url.includes(".exe") ||
    url.includes(".zip") ||
    url.includes(".msi") ||
    url.includes(".rar") ||
    url.includes(".pdf") ||
    url.includes(".dll") ||
    url.includes(".ttf") ||
    url.includes(".apk") ||
    url.startsWith("/uploads/") ||
    url.startsWith("/downloads/") ||
    url.includes("firebasestorage.googleapis.com") ||
    url.includes("r2.dev")
  );
}
