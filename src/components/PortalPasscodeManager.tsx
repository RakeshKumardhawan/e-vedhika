import React, { useEffect, useState } from "react";
import { KeyRound, Eye, EyeOff, Save, Users, Plus, Trash2, X } from "lucide-react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { authFetch } from "../utils/authFetch";
import { useSiteLang, tx } from "../utils/i18n";

const DEFAULT_MASTER_HASH = "e2b770745d8b1b5e9c78307978f8c7b881363d4f3d58972b1f3b8935cf37c519";

async function sha256Hex(value: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function isLocalHost(): boolean {
  if (typeof window === "undefined") return false;
  const h = window.location.hostname.toLowerCase();
  return h === "localhost" || h === "127.0.0.1";
}

export interface PortalUserPasscodeEntry {
  id: string;
  label: string;
  active: boolean;
  updatedAt: number;
}

interface PortalPasscodeManagerProps {
  addToast?: (message: string, type?: "success" | "error" | "info") => void;
}

export function PortalPasscodeManager({ addToast }: PortalPasscodeManagerProps) {
  const { isEn } = useSiteLang();
  const [testPassEnabled, setTestPassEnabled] = useState(true);
  const [hasTestPasscode, setHasTestPasscode] = useState(true);
  const [isDefaultPasscode, setIsDefaultPasscode] = useState(true);
  const [newTestPasscode, setNewTestPasscode] = useState("");
  const [showTestPasscode, setShowTestPasscode] = useState(false);
  const [isSavingPasscode, setIsSavingPasscode] = useState(false);
  const [passcodeNotice, setPasscodeNotice] = useState("");
  const [userPasscodes, setUserPasscodes] = useState<PortalUserPasscodeEntry[]>([]);
  const [newPersonLabel, setNewPersonLabel] = useState("");
  const [newPersonPassword, setNewPersonPassword] = useState("");

  // Inline password edit state for individual user rows (avoids browser prompt dialogs)
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingUserPass, setEditingUserPass] = useState("");

  const applyPasscodeResponse = (data: any) => {
    setTestPassEnabled(Boolean(data.enabled));
    setHasTestPasscode(Boolean(data.hasPasscode ?? data.passcodeHash));
    if (typeof data.isDefaultPasscode === "boolean") {
      setIsDefaultPasscode(data.isDefaultPasscode);
    } else if (typeof data.passcodeHash === "string") {
      setIsDefaultPasscode(data.passcodeHash === DEFAULT_MASTER_HASH);
    }
    if (Array.isArray(data.userPasscodes)) setUserPasscodes(data.userPasscodes);
  };

  const loadFromFirestore = async () => {
    const snap = await getDoc(doc(db, "settings", "online_portal_secret"));
    if (snap.exists()) {
      const d = snap.data() || {};
      applyPasscodeResponse({
        enabled: d.enabled !== false,
        passcodeHash: d.passcodeHash || DEFAULT_MASTER_HASH,
        userPasscodes: Array.isArray(d.userPasscodes) ? d.userPasscodes : [],
      });
    }
  };

  const readFirestoreRaw = async () => {
    const snap = await getDoc(doc(db, "settings", "online_portal_secret"));
    const d = snap.exists() ? snap.data() || {} : {};
    return {
      enabled: d.enabled !== false,
      passcodeHash: typeof d.passcodeHash === "string" && d.passcodeHash.length === 64 ? d.passcodeHash : DEFAULT_MASTER_HASH,
      userPasscodes: Array.isArray(d.userPasscodes) ? d.userPasscodes : [],
      updatedAt: Number(d.updatedAt || 0),
    };
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      if (isLocalHost()) {
        try {
          const r = await authFetch("/api/admin/online-portal-passcode");
          if (r.ok && (r.headers.get("content-type") || "").includes("application/json")) {
            const data = await r.json();
            if (active && data?.success) {
              applyPasscodeResponse(data);
              return;
            }
          }
        } catch {}
      }
      try {
        if (active) await loadFromFirestore();
      } catch {}
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveTestPasscode = async (nextEnabledOverride?: boolean) => {
    setIsSavingPasscode(true);
    setPasscodeNotice("");
    const targetEnabled = nextEnabledOverride !== undefined ? nextEnabledOverride : testPassEnabled;
    const cleanPass = newTestPasscode.trim();
    try {
      if (cleanPass && (cleanPass.length < 4 || cleanPass.length > 40)) {
        const err = tx(isEn, "Password must be between 4 and 40 characters.", "పాస్‌వర్డ్ 4 నుండి 40 అక్షరాల మధ్య ఉండాలి.");
        setPasscodeNotice(err);
        if (addToast) addToast(err, "error");
        return;
      }

      if (isLocalHost()) {
        try {
          const resp = await authFetch("/api/admin/online-portal-passcode", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              passcode: cleanPass || undefined,
              enabled: targetEnabled,
            }),
          });
          if (resp.ok && (resp.headers.get("content-type") || "").includes("application/json")) {
            const data = await resp.json().catch(() => ({}));
            if (data?.success) {
              applyPasscodeResponse(data);
              setNewTestPasscode("");
              const msg = tx(isEn, "Master Test Password updated!", "Master Test Password అప్‌డేట్ చేయబడింది!");
              setPasscodeNotice(msg);
              if (addToast) addToast(msg, "success");
              return;
            }
          }
        } catch {}
      }

      // Direct Firestore sync for live static hosting (www.e-vedhika.in)
      const current = await readFirestoreRaw();
      const nextHash = cleanPass ? await sha256Hex(cleanPass) : current.passcodeHash;
      const nextDoc = {
        enabled: targetEnabled,
        passcodeHash: nextHash,
        userPasscodes: current.userPasscodes,
        updatedAt: Date.now(),
      };
      await setDoc(doc(db, "settings", "online_portal_secret"), nextDoc, { merge: true });
      applyPasscodeResponse(nextDoc);
      setNewTestPasscode("");
      const msg = tx(isEn, "Master Test Password updated in cloud!", "Master Test Password అప్‌డేట్ చేయబడింది!");
      setPasscodeNotice(msg);
      if (addToast) addToast(msg, "success");
    } catch {
      const msg = tx(isEn, "Failed to save password. Check Admin login permissions.", "పాస్‌వర్డ్ సేవ్ విఫలమైంది. దయచేసి Admin లాగిన్ చెక్ చేయండి.");
      setPasscodeNotice(msg);
      if (addToast) addToast(msg, "error");
    } finally {
      setIsSavingPasscode(false);
    }
  };

  const handleUserPasscodeAction = async (payload: {
    userPasscodeAction: "add" | "update" | "toggle" | "delete";
    userId?: string;
    label?: string;
    userPasscode?: string;
    active?: boolean;
  }) => {
    setIsSavingPasscode(true);
    setPasscodeNotice("");
    try {
      if (isLocalHost()) {
        try {
          const resp = await authFetch("/api/admin/online-portal-passcode", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (resp.ok && (resp.headers.get("content-type") || "").includes("application/json")) {
            const data = await resp.json().catch(() => ({}));
            if (data?.success) {
              applyPasscodeResponse(data);
              if (payload.userPasscodeAction === "add") {
                setNewPersonLabel("");
                setNewPersonPassword("");
              } else if (payload.userPasscodeAction === "update") {
                setEditingUserId(null);
                setEditingUserPass("");
              }
              const msg = tx(isEn, "Test user password list updated!", "టెస్ట్ యూజర్ పాస్‌వర్డ్ జాబితా అప్‌డేట్ చేయబడింది!");
              setPasscodeNotice(msg);
              if (addToast) addToast(msg, "success");
              return;
            }
          }
        } catch {}
      }

      // Direct Firestore CRUD for live static hosting (www.e-vedhika.in)
      const current = await readFirestoreRaw();
      let nextList = [...current.userPasscodes];
      if (payload.userPasscodeAction === "add") {
        const cleanLabel = String(payload.label || "").trim().slice(0, 80);
        const cleanPass = String(payload.userPasscode || "").trim();
        if (!cleanLabel || cleanPass.length < 4 || cleanPass.length > 40) {
          const err = tx(isEn, "Name and password (4–40 chars) are required.", "పేరు మరియు పాస్‌వర్డ్ (4–40 అక్షరాలు) తప్పనిసరి.");
          setPasscodeNotice(err);
          if (addToast) addToast(err, "error");
          return;
        }
        nextList.unshift({
          id: `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
          label: cleanLabel,
          passcodeHash: await sha256Hex(cleanPass),
          active: true,
          updatedAt: Date.now(),
        });
      } else if (payload.userPasscodeAction === "update") {
        const idx = nextList.findIndex((u: any) => u.id === payload.userId);
        if (idx !== -1) {
          const cleanPass = String(payload.userPasscode || "").trim();
          if (cleanPass && (cleanPass.length < 4 || cleanPass.length > 40)) {
            const err = tx(isEn, "Password must be between 4 and 40 characters.", "పాస్‌వర్డ్ 4 నుండి 40 అక్షరాల మధ్య ఉండాలి.");
            setPasscodeNotice(err);
            if (addToast) addToast(err, "error");
            return;
          }
          nextList[idx] = {
            ...nextList[idx],
            passcodeHash: cleanPass ? await sha256Hex(cleanPass) : nextList[idx].passcodeHash,
            active: payload.active !== undefined ? Boolean(payload.active) : nextList[idx].active,
            updatedAt: Date.now(),
          };
        }
      } else if (payload.userPasscodeAction === "toggle") {
        const idx = nextList.findIndex((u: any) => u.id === payload.userId);
        if (idx !== -1) {
          nextList[idx] = {
            ...nextList[idx],
            active: payload.active !== undefined ? Boolean(payload.active) : !nextList[idx].active,
            updatedAt: Date.now(),
          };
        }
      } else if (payload.userPasscodeAction === "delete") {
        nextList = nextList.filter((u: any) => u.id !== payload.userId);
      }

      const nextDoc = {
        enabled: current.enabled,
        passcodeHash: current.passcodeHash,
        userPasscodes: nextList,
        updatedAt: Date.now(),
      };
      await setDoc(doc(db, "settings", "online_portal_secret"), nextDoc, { merge: true });
      applyPasscodeResponse(nextDoc);
      if (payload.userPasscodeAction === "add") {
        setNewPersonLabel("");
        setNewPersonPassword("");
      } else if (payload.userPasscodeAction === "update") {
        setEditingUserId(null);
        setEditingUserPass("");
      }
      const msg = tx(isEn, "Test user password list updated!", "టెస్ట్ యూజర్ పాస్‌వర్డ్ జాబితా అప్‌డేట్ చేయబడింది!");
      setPasscodeNotice(msg);
      if (addToast) addToast(msg, "success");
    } catch {
      const msg = tx(isEn, "Failed to update user password. Check Admin login permissions.", "యూజర్ పాస్‌వర్డ్ మార్పు విఫలమైంది.");
      setPasscodeNotice(msg);
      if (addToast) addToast(msg, "error");
    } finally {
      setIsSavingPasscode(false);
    }
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-4 text-slate-900">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h4 className="text-xs sm:text-sm font-black text-amber-950 flex items-center gap-2">
            <KeyRound size={16} className="text-amber-700" />
            <span>Test Users &amp; Admin Unlock Passwords (`/online_portal` Under Construction)</span>
          </h4>
          <p className="text-[11px] text-amber-800/85 mt-0.5">
            {tx(
              isEn,
              "Change or toggle the default Master Passcode (ev2026secure) and individual test user passwords online here.",
              "డిఫాల్ట్ Master పాస్‌వర్డ్‌ను (`ev2026secure`) మరియు ఎవరిదైనా వ్యక్తిగత Test User పాస్‌వర్డ్‌ను ఇక్కడే ఆన్‌లైన్‌లో మార్చుకోవచ్చు లేదా ఆఫ్ చేయవచ్చు.",
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {isDefaultPasscode && testPassEnabled && (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-200 text-amber-950">
              Default Active (Change Now)
            </span>
          )}
          <span
            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
              testPassEnabled && hasTestPasscode
                ? "bg-emerald-600 text-white"
                : "bg-slate-200 text-slate-700"
            }`}
          >
            {testPassEnabled && hasTestPasscode ? "🟢 Master Active" : "⚪ Master Off"}
          </span>
        </div>
      </div>

      {/* Master Password Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-6 relative">
          <input
            type={showTestPasscode ? "text" : "password"}
            value={newTestPasscode}
            onChange={(e) => setNewTestPasscode(e.target.value)}
            placeholder={
              isDefaultPasscode
                ? tx(isEn, "Set a new Master Password to replace default", "కొత్త Master పాస్‌వర్డ్ సెట్ చేసి డిఫాల్ట్ మార్చండి")
                : tx(isEn, "New Master Password (type to change)", "కొత్త Master పాస్‌వర్డ్ (మార్చాలంటే టైప్ చేయండి)")
            }
            className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white border border-amber-300 text-xs font-bold text-slate-900 outline-none focus:border-amber-600"
          />
          <button
            type="button"
            onClick={() => setShowTestPasscode((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 cursor-pointer"
            aria-label="Toggle passcode visibility"
          >
            {showTestPasscode ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>

        <label className="md:col-span-3 flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer bg-white px-3 py-2.5 rounded-xl border border-amber-200">
          <input
            type="checkbox"
            checked={testPassEnabled}
            onChange={(e) => {
              const next = e.target.checked;
              setTestPassEnabled(next);
              if (!next || hasTestPasscode || newTestPasscode.trim()) {
                handleSaveTestPasscode(next);
              }
            }}
            className="w-4 h-4 accent-amber-600 cursor-pointer"
          />
          <span>Master Gate On</span>
        </label>

        <button
          type="button"
          onClick={() => handleSaveTestPasscode(newTestPasscode.trim() ? true : testPassEnabled)}
          disabled={isSavingPasscode}
          className="md:col-span-3 py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-black text-xs cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
        >
          <Save size={14} />
          <span>{isSavingPasscode ? "Updating..." : "Update Master Password"}</span>
        </button>
      </div>

      {/* Per-User Individual Test Passwords */}
      <div className="pt-3 border-t border-amber-200/80 space-y-3">
        <div className="text-[11px] font-black text-amber-950 flex items-center gap-1.5">
          <Users size={14} className="text-amber-700" />
          <span>{tx(isEn, "Individual Test User Passwords (Assign or update per-user access codes)", "వ్యక్తిగత Test Users పాస్‌వర్డ్‌లు (ఎవరి కోసం అయినా వేర్వేరు పాస్‌వర్డ్ ఇవ్వండి/మార్చండి)")}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <input
            type="text"
            value={newPersonLabel}
            onChange={(e) => setNewPersonLabel(e.target.value)}
            placeholder={tx(isEn, "Name / Designation (e.g., Raju MPO, Test User 1)", "పేరు / హోదా (ఉదా: Raju MPO, Test User 1)")}
            className="md:col-span-5 px-3 py-2 rounded-xl bg-white border border-amber-300 text-xs font-bold text-slate-900 outline-none focus:border-amber-600"
          />
          <input
            type="text"
            value={newPersonPassword}
            onChange={(e) => setNewPersonPassword(e.target.value)}
            placeholder={tx(isEn, "Password for user (min 4 chars)", "వారి కోసం పాస్‌వర్డ్ (min 4 chars)")}
            className="md:col-span-4 px-3 py-2 rounded-xl bg-white border border-amber-300 text-xs font-bold text-slate-900 outline-none focus:border-amber-600"
          />
          <button
            type="button"
            disabled={isSavingPasscode || !newPersonLabel.trim() || newPersonPassword.trim().length < 4}
            onClick={() =>
              handleUserPasscodeAction({
                userPasscodeAction: "add",
                label: newPersonLabel.trim(),
                userPasscode: newPersonPassword.trim(),
              })
            }
            className="md:col-span-3 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Plus size={14} />
            <span>Add User Password</span>
          </button>
        </div>

        {userPasscodes.length > 0 && (
          <div className="space-y-2">
            {userPasscodes.map((up) => {
              const isEditingThis = editingUserId === up.id;
              return (
                <div
                  key={up.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-amber-200"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full ${up.active ? "bg-emerald-500" : "bg-slate-300"}`} />
                    <span className="text-xs font-black text-slate-900 truncate">{up.label}</span>
                    <span className="text-[10px] font-bold text-slate-400">
                      {up.active ? "(Active)" : "(Paused)"}
                    </span>
                  </div>

                  {isEditingThis ? (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <input
                        type="text"
                        value={editingUserPass}
                        onChange={(e) => setEditingUserPass(e.target.value)}
                        placeholder={tx(isEn, "New password (min 4 chars)", "కొత్త పాస్‌వర్డ్ (min 4)")}
                        className="px-2.5 py-1 rounded-lg border border-indigo-300 text-xs font-bold text-slate-900 outline-none focus:border-indigo-600"
                      />
                      <button
                        type="button"
                        disabled={isSavingPasscode || editingUserPass.trim().length < 4}
                        onClick={() =>
                          handleUserPasscodeAction({
                            userPasscodeAction: "update",
                            userId: up.id,
                            userPasscode: editingUserPass.trim(),
                            active: true,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black cursor-pointer disabled:opacity-50"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUserId(null);
                          setEditingUserPass("");
                        }}
                        className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUserId(up.id);
                          setEditingUserPass("");
                        }}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-black cursor-pointer"
                      >
                        Change Password
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUserPasscodeAction({
                            userPasscodeAction: "toggle",
                            userId: up.id,
                            active: !up.active,
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                          up.active
                            ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                            : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        }`}
                      >
                        {up.active ? "Pause" : "Enable"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUserPasscodeAction({
                            userPasscodeAction: "delete",
                            userId: up.id,
                          })
                        }
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                        aria-label="Delete user passcode"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {passcodeNotice && (
        <div className="text-xs font-bold text-amber-900 bg-white px-3 py-2 rounded-xl border border-amber-200">
          {passcodeNotice}
        </div>
      )}
    </div>
  );
}

interface PortalPasscodeManagerModalProps {
  onClose: () => void;
  addToast?: (message: string, type?: "success" | "error" | "info") => void;
}

export function PortalPasscodeManagerModal({ onClose, addToast }: PortalPasscodeManagerModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-sm">
            <KeyRound size={18} className="text-amber-400" />
            <span>/online_portal Passwords Manager (Master &amp; Test Users)</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-4 sm:p-5 overflow-y-auto">
          <PortalPasscodeManager addToast={addToast} />
        </div>
      </div>
    </div>
  );
}
