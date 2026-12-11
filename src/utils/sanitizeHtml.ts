import DOMPurify from "dompurify";

/**
 * Escapes raw plain text before inserting into HTML contexts to prevent XSS.
 */
export function escapeHtmlText(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Sanitizes rich HTML markup using DOMPurify, stripping dangerous tags and event handlers.
 */
export function sanitizeRichHtml(dirty: unknown): string {
  const raw = String(dirty ?? "");
  if (!raw) return "";
  return DOMPurify.sanitize(raw, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: [
      "script",
      "iframe",
      "object",
      "embed",
      "base",
      "meta",
      "link",
      "form",
      "input",
      "button",
      "textarea",
      "select"
    ],
    FORBID_ATTR: [
      "onerror",
      "onload",
      "onclick",
      "onmouseover",
      "onmouseenter",
      "onfocus",
      "onblur",
      "onchange",
      "onsubmit",
      "formaction"
    ],
    ALLOW_DATA_ATTR: false
  });
}

/**
 * Sanitizes user/admin custom CSS before inline style injection.
 */
export function sanitizeCssText(css: unknown): string {
  return String(css ?? "")
    .replace(/<\s*\/?\s*style[^>]*>/gi, "")
    .replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, "")
    .replace(/expression\s*\(/gi, "")
    .replace(/javascript\s*:/gi, "")
    .replace(/@import\b/gi, "");
}
