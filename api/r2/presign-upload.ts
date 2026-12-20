import crypto from "crypto";
import admin from "firebase-admin";

const ALLOWED_ORIGINS = new Set([
  "https://www.e-vedhika.in",
  "https://e-vedhika.in",
  "https://e-vedhika.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

function setCors(req: any, res: any) {
  const origin = String(req.headers?.origin || "");
  if (ALLOWED_ORIGINS.has(origin) || origin.endsWith(".e-vedhika.in")) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "https://www.e-vedhika.in");
  }
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

function ensureFirebaseAdmin(): boolean {
  if (admin.apps.length > 0) return true;
  try {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY || process.env.FIREBASE_SERVICE_ACCOUNT || "";
    if (raw) {
      admin.initializeApp({
        credential: admin.credential.cert(JSON.parse(raw)),
      });
      return true;
    }
    if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

function hmac(key: Buffer | string, value: string): Buffer {
  return crypto.createHmac("sha256", key).update(value, "utf8").digest();
}

function encodeS3Key(key: string): string {
  return key
    .split("/")
    .map((segment) => encodeURIComponent(segment).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`))
    .join("/");
}

/**
 * Generates an AWS Signature Version 4 presigned PUT URL for Cloudflare R2
 * using only Node built-in `crypto` (zero extra dependencies).
 */
function createR2PresignedPutUrl(params: {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  key: string;
  expiresInSeconds?: number;
}): string {
  const { accountId, accessKeyId, secretAccessKey, bucketName, key } = params;
  const expires = Math.min(Math.max(params.expiresInSeconds || 900, 60), 3600);
  const region = "auto";
  const service = "s3";
  const host = `${accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${encodeURIComponent(bucketName)}/${encodeS3Key(key)}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

  const queryParams: Array<[string, string]> = [
    ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
    ["X-Amz-Credential", `${accessKeyId}/${credentialScope}`],
    ["X-Amz-Date", amzDate],
    ["X-Amz-Expires", String(expires)],
    ["X-Amz-SignedHeaders", "host"],
  ];

  const canonicalQueryString = queryParams
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");

  const canonicalHeaders = `host:${host}\n`;
  const canonicalRequest = [
    "PUT",
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    "host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, "aws4_request");
  const signature = crypto.createHmac("sha256", kSigning).update(stringToSign, "utf8").digest("hex");

  return `https://${host}${canonicalUri}?${canonicalQueryString}&X-Amz-Signature=${signature}`;
}

export default async function handler(req: any, res: any) {
  setCors(req, res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Verify admin Firebase ID token if Firebase Admin is configured
  const authHeader = String(req.headers?.authorization || "");
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing admin Authorization token." });
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return res.status(401).json({ error: "Empty Authorization token." });
  }

  if (!ensureFirebaseAdmin()) {
    return res.status(500).json({
      error: "FIREBASE_SERVICE_ACCOUNT_KEY is missing on Vercel. Please add it in Vercel Environment Variables.",
    });
  }

  let decoded: admin.auth.DecodedIdToken;
  try {
    decoded = await admin.auth().verifyIdToken(idToken);
  } catch {
    return res.status(401).json({ error: "Invalid or expired admin login token." });
  }

  // Check admin email allowlist (matching server.ts), custom claims, or Firestore role
  const ADMIN_EMAILS = new Set([
    "admin@e-vedhika.in",
    "rakeshkumardhawan@gmail.com",
    "rakeshkumardhawan123@gmail.com",
  ]);
  const ADMIN_ROLES = new Set([
    "admin",
    "superadmin",
    "super_admin",
    "system admin",
    "administrator",
    "developer",
  ]);

  const email = String(decoded.email || "").toLowerCase().trim();
  const claimRole = String(decoded.role || "").toLowerCase().trim();
  let isAdmin =
    Boolean(email && ADMIN_EMAILS.has(email) && decoded.email_verified !== false) ||
    Boolean(decoded.admin === true || decoded.superadmin === true || ADMIN_ROLES.has(claimRole));

  if (!isAdmin) {
    try {
      const userSnap = await admin.firestore().collection("users").doc(decoded.uid).get();
      const role = String(userSnap.data()?.role || "").toLowerCase().trim();
      if (ADMIN_ROLES.has(role)) {
        isAdmin = true;
      }
    } catch {
      // ignore
    }
  }
  if (!isAdmin) {
    return res.status(403).json({ error: "Admin access required to upload to Cloudflare R2." });
  }

  const accountId = (process.env.CLOUDFLARE_R2_ACCOUNT_ID || "8ace4e3f2324eda23d28f8e8ddd1ffb4").trim();
  const accessKeyId = (process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || "").trim();
  const secretAccessKey = (process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || "").trim();
  const bucketName = (process.env.CLOUDFLARE_R2_BUCKET_NAME || "e-vedhika-files").trim();
  const rawPublicUrl = (process.env.CLOUDFLARE_R2_PUBLIC_URL || "https://pub-2d32ebfde6944c47b68f97cd3ffdeb39.r2.dev").trim();
  const publicBase = (rawPublicUrl.match(/https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0] || "https://pub-2d32ebfde6944c47b68f97cd3ffdeb39.r2.dev").replace(/\/+$/, "");

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) {
    return res.status(500).json({
      error: "Cloudflare R2 credentials missing on Vercel (set CLOUDFLARE_R2_ACCESS_KEY_ID and CLOUDFLARE_R2_SECRET_ACCESS_KEY).",
    });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const rawFileName = String(body.fileName || "file.bin");
  const safeName = rawFileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 140) || "file.bin";
  const contentType = String(body.contentType || "application/octet-stream").slice(0, 120);
  const key = `uploads/${Date.now()}-${safeName}`;

  const uploadUrl = createR2PresignedPutUrl({
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    key,
    expiresInSeconds: 900,
  });

  return res.status(200).json({
    uploadUrl,
    publicUrl: `${publicBase}/${key}`,
    key,
    contentType,
  });
}
