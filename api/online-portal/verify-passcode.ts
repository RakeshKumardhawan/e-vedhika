import crypto from "crypto";
import admin from "firebase-admin";

const DEFAULT_MASTER_SEED = process.env.ONLINE_PORTAL_MASTER_PASSCODE || "ev2026secure";
const DEFAULT_MASTER_HASH = crypto.createHash("sha256").update(DEFAULT_MASTER_SEED).digest("hex");
const TOKEN_SECRET = process.env.ONLINE_PORTAL_TOKEN_SECRET || process.env.SESSION_SECRET || "evedhika-portal-token-secret-v1";

function ensureFirebaseAdmin(): boolean {
  if (admin.apps.length > 0) return true;
  try {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY || process.env.FIREBASE_SERVICE_ACCOUNT || "";
    if (raw) {
      const parsed = JSON.parse(raw);
      admin.initializeApp({
        credential: admin.credential.cert(parsed),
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

interface StoredSecret {
  enabled: boolean;
  passcodeHash: string;
  userPasscodes: { id: string; label: string; passcodeHash: string; active: boolean }[];
}

async function loadPortalSecret(): Promise<StoredSecret> {
  const fallback: StoredSecret = {
    enabled: true,
    passcodeHash: DEFAULT_MASTER_HASH,
    userPasscodes: [],
  };
  if (!ensureFirebaseAdmin()) return fallback;
  try {
    const snap = await admin.firestore().collection("settings").doc("online_portal_secret").get();
    if (!snap.exists) return fallback;
    const d = snap.data() || {};
    return {
      enabled: d.enabled !== false,
      passcodeHash: typeof d.passcodeHash === "string" && d.passcodeHash.length === 64 ? d.passcodeHash : DEFAULT_MASTER_HASH,
      userPasscodes: Array.isArray(d.userPasscodes) ? d.userPasscodes : [],
    };
  } catch {
    return fallback;
  }
}

function getHashForScope(store: StoredSecret, scope: string): string | null {
  if (scope === "master") {
    return store.enabled && store.passcodeHash ? store.passcodeHash : null;
  }
  const entry = store.userPasscodes.find((u) => u.id === scope && u.active);
  return entry ? entry.passcodeHash : null;
}

function signToken(store: StoredSecret, scope: string): string {
  const exp = Date.now() + 12 * 60 * 60 * 1000;
  const targetHash = getHashForScope(store, scope) || "";
  const payload = `${exp}.${scope}`;
  const sig = crypto.createHmac("sha256", `${TOKEN_SECRET}:${targetHash}`).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(store: StoredSecret, token: unknown): boolean {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, scope, providedSig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const targetHash = getHashForScope(store, scope);
  if (!targetHash) return false;
  const expectedSig = crypto.createHmac("sha256", `${TOKEN_SECRET}:${targetHash}`).update(`${expStr}.${scope}`).digest("hex");
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Vercel Serverless Function for verifying /online_portal Master & Test User Passcodes
 * against Firestore `settings/online_portal_secret` on the live static site (www.e-vedhika.in).
 */
export default async function handler(req: any, res: any) {
  const origin = String(req.headers?.origin || "");
  const allowedOrigins = new Set([
    "https://www.e-vedhika.in",
    "https://e-vedhika.in",
    "https://e-vedhika-258f2.web.app",
    "https://e-vedhika-258f2.firebaseapp.com",
    "https://e-vedhika.vercel.app",
  ]);
  if (allowedOrigins.has(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ valid: false, error: "Method Not Allowed" });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const store = await loadPortalSecret();
    const hasAnyActiveAccess =
      Boolean(store.enabled && store.passcodeHash) || store.userPasscodes.some((u) => u.active);

    if (body.unlockToken) {
      return res.status(200).json({
        valid: verifyToken(store, body.unlockToken),
        testAccessEnabled: hasAnyActiveAccess,
      });
    }

    const candidate = String(body.passcode || "").trim();
    if (!hasAnyActiveAccess) {
      return res.status(403).json({
        valid: false,
        testAccessEnabled: false,
        error: "Test User Password access is currently turned off by Admin.",
      });
    }
    if (!candidate) {
      return res.status(400).json({ valid: false, error: "Please enter the passcode." });
    }

    const candHash = crypto.createHash("sha256").update(candidate).digest("hex");
    const candBuf = Buffer.from(candHash, "utf8");

    if (store.enabled && store.passcodeHash) {
      const masterBuf = Buffer.from(store.passcodeHash, "utf8");
      if (candBuf.length === masterBuf.length && crypto.timingSafeEqual(candBuf, masterBuf)) {
        return res.status(200).json({
          valid: true,
          grantedTo: "Master Access",
          unlockToken: signToken(store, "master"),
        });
      }
    }

    for (const entry of store.userPasscodes) {
      if (!entry.active || !entry.passcodeHash) continue;
      const entryBuf = Buffer.from(entry.passcodeHash, "utf8");
      if (candBuf.length === entryBuf.length && crypto.timingSafeEqual(candBuf, entryBuf)) {
        return res.status(200).json({
          valid: true,
          grantedTo: entry.label,
          unlockToken: signToken(store, entry.id),
        });
      }
    }

    return res.status(401).json({
      valid: false,
      error: "Incorrect passcode — please enter a valid test password.",
    });
  } catch (err: any) {
    return res.status(500).json({
      valid: false,
      error: "Passcode verification failed: " + (err?.message || "Unknown error"),
    });
  }
}
