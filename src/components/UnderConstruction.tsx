/**
 * UnderConstruction.tsx
 * Shows "Under Construction" page for /online_portal unless verified Admin,
 * approved logged-in Officer, or Test User with Admin's live configurable Passcode.
 */

import React, { useState, useEffect } from "react";
import { Construction, Lock, ArrowRight, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { DEFAULT_PORTAL_ROLE_CONFIG, subscribePortalRoleConfig } from "../utils/portalRoleConfig";
import { useSiteLang, tx } from "../utils/i18n";

const PORTAL_UNLOCK_STORAGE_KEY = "ev_portal_unlock_token";
const VERCEL_PASSCODE_API = "https://e-vedhika.vercel.app/api/online-portal/verify-passcode";

async function callVerifyPasscodeApi(payload: Record<string, unknown>): Promise<{ ok: boolean; data: any }> {
  const host = typeof window !== "undefined" ? window.location.hostname.toLowerCase() : "";
  const isLocal = host === "localhost" || host === "127.0.0.1";
  const endpoints = isLocal
    ? ["/api/online-portal/verify-passcode"]
    : [VERCEL_PASSCODE_API, "/api/online-portal/verify-passcode"];

  let lastData: any = {};
  for (const url of endpoints) {
    try {
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!(resp.headers.get("content-type") || "").includes("application/json")) {
        continue;
      }
      const data = await resp.json().catch(() => ({}));
      lastData = data;
      if (resp.ok || data?.error) {
        return { ok: resp.ok, data };
      }
    } catch {
      // Try next endpoint
    }
  }
  return { ok: false, data: lastData };
}

export function checkAdminAccess(): boolean {
  return false;
}

interface GuardProps {
  children: React.ReactNode;
  isSuperAdmin?: boolean;
  isAuthenticatedOfficer?: boolean;
}

export function OnlinePortalGuard({
  children,
  isSuperAdmin = false,
  isAuthenticatedOfficer = false,
}: GuardProps) {
  const [unlockedByPasscode, setUnlockedByPasscode] = useState(false);
  const [publicOfficerAccess, setPublicOfficerAccess] = useState(
    DEFAULT_PORTAL_ROLE_CONFIG.publicOfficerAccess
  );

  useEffect(() => {
    const unsub = subscribePortalRoleConfig((cfg) => {
      setPublicOfficerAccess(Boolean(cfg.publicOfficerAccess));
    });
    return () => unsub();
  }, []);

  // Support optional ?admin=<passcode> / ?key=<passcode> (strips param cleanly & verifies on server) OR stored token
  useEffect(() => {
    if (isSuperAdmin || (publicOfficerAccess && isAuthenticatedOfficer)) return;

    const params = new URLSearchParams(window.location.search);
    const keyParam = (params.get("admin") || params.get("key") || "").trim();
    if (keyParam) {
      window.history.replaceState({}, "", window.location.pathname);
      callVerifyPasscodeApi({ passcode: keyParam })
        .then(({ data }) => {
          if (data?.valid && data?.unlockToken) {
            sessionStorage.setItem(PORTAL_UNLOCK_STORAGE_KEY, data.unlockToken);
            setUnlockedByPasscode(true);
          }
        })
        .catch(() => {});
      return;
    }

    const savedToken = sessionStorage.getItem(PORTAL_UNLOCK_STORAGE_KEY);
    if (!savedToken) return;
    callVerifyPasscodeApi({ unlockToken: savedToken })
      .then(({ data }) => {
        if (data?.valid) {
          setUnlockedByPasscode(true);
        } else {
          sessionStorage.removeItem(PORTAL_UNLOCK_STORAGE_KEY);
          setUnlockedByPasscode(false);
        }
      })
      .catch(() => {});
  }, [isSuperAdmin, publicOfficerAccess, isAuthenticatedOfficer]);

  if (isSuperAdmin || unlockedByPasscode || (publicOfficerAccess && isAuthenticatedOfficer)) {
    return <>{children}</>;
  }
  return <UnderConstruction onUnlockSuccess={() => setUnlockedByPasscode(true)} />;
}

interface UnderConstructionProps {
  onUnlockSuccess?: () => void;
}

export function UnderConstruction({ onUnlockSuccess }: UnderConstructionProps) {
  const { isEn } = useSiteLang();
  const [inputKey, setInputKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [checking, setChecking] = useState(false);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const prev = meta?.getAttribute("content") || "index, follow";
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "noindex, nofollow");
    return () => {
      meta?.setAttribute("content", prev);
    };
  }, []);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    const clean = inputKey.trim();
    if (!clean) {
      setErrorMsg(tx(isEn, "Please enter the access passcode.", "దయచేసి యాక్సెస్ పాస్‌వర్డ్ ఎంటర్ చేయండి."));
      return;
    }

    setChecking(true);
    setErrorMsg("");
    try {
      const { ok, data } = await callVerifyPasscodeApi({ passcode: clean });
      if (ok && data?.valid && data?.unlockToken) {
        sessionStorage.setItem(PORTAL_UNLOCK_STORAGE_KEY, data.unlockToken);
        setInputKey("");
        if (onUnlockSuccess) onUnlockSuccess();
      } else {
        setErrorMsg(data?.error || tx(isEn, "Incorrect passcode — please enter a valid test password.", "తప్పు పాస్‌వర్డ్ — సరైన Test Password ఎంటర్ చేయండి."));
        setShake(true);
        setTimeout(() => setShake(false), 600);
      }
    } catch {
      setErrorMsg(tx(isEn, "Server connection error. Please try again.", "సర్వర్ కనెక్షన్ లోపం. దయచేసి మళ్ళీ ప్రయత్నించండి."));
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-4">
      <div className="max-w-md w-full text-center space-y-8">

        {/* Icon */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-28 h-28 rounded-full bg-orange-500/20 border-2 border-orange-500/40 flex items-center justify-center animate-pulse">
              <Construction className="w-14 h-14 text-orange-400" />
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-blue-500/30 border border-blue-400/40 flex items-center justify-center">
              <Lock className="w-5 h-5 text-blue-300" />
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs font-semibold tracking-widest text-orange-400 uppercase">E-Vedhika</span>
          </div>
          <h1 className="text-3xl font-bold text-white">
            Under Construction
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            {tx(
              isEn,
              "The Online Reporting Module is launching soon — currently open for Admin & Test User preview.",
              "ఆన్‌లైన్ రిపోర్టింగ్ మాడ్యూల్ త్వరలో అందుబాటులోకి వస్తుంది.",
            )}
          </p>
        </div>

        {/* Progress bar decoration */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-500">
            <span>Development Progress</span>
            <span>85%</span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full w-[85%] bg-gradient-to-r from-orange-500 to-blue-500 rounded-full animate-pulse" />
          </div>
        </div>

        {/* Test User / Admin Preview Password Form */}
        <div className={`bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 space-y-4 backdrop-blur-sm transition-all duration-300 ${shake ? "animate-bounce" : ""}`}>
          <div className="flex items-center justify-between gap-2 text-slate-300 text-xs font-semibold">
            <span className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span>Test Users &amp; Admin Access</span>
            </span>
            <span className="text-[10px] text-slate-400">Password Protected</span>
          </div>

          <form onSubmit={handleUnlock} className="space-y-3">
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                placeholder="Enter Test Access Password"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                className={`w-full px-4 py-3 pr-11 rounded-xl bg-slate-700/50 border text-white placeholder-slate-400 text-sm outline-none focus:ring-2 transition-all ${
                  errorMsg
                    ? "border-red-500/60 focus:ring-red-500/30"
                    : "border-slate-600/50 focus:ring-blue-500/30 focus:border-blue-500/50"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errorMsg && (
              <p className="text-red-400 text-xs text-left">
                ❌ {errorMsg}
              </p>
            )}
            <button
              type="submit"
              disabled={checking}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <span>{checking ? "Verifying..." : "Unlock Portal for Testing"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-slate-600 text-xs">
          © 2026 E-Vedhika — All Rights Reserved
        </p>
      </div>
    </div>
  );
}
