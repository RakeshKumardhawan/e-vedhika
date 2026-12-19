import React, { useState, useEffect } from 'react';
import { Send } from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../../firebase';
import { authFetch } from '../../utils/authFetch';
import { useSiteLang, tx } from '../../utils/i18n';

interface TelegramConfig {
  hasBotToken: boolean;
  botTokenMasked: string;
  chatId: string;
  autoNotifyOnTelemetry: boolean;
}

interface TelegramNotificationCardProps {
  addToast?: (msg: string, type?: "success" | "error" | "info") => void;
}

async function safeParseJson(resp: Response): Promise<any | null> {
  const ct = (resp.headers.get('content-type') || '').toLowerCase();
  const text = await resp.text();
  const trimmed = text.trim();
  if (!trimmed || trimmed.startsWith('<')) return null;
  if (!ct.includes('application/json') && !trimmed.startsWith('{') && !trimmed.startsWith('[')) {
    return null;
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}

export function TelegramNotificationCard({ addToast }: TelegramNotificationCardProps) {
  const { isEn } = useSiteLang();
  const [config, setConfig] = useState<TelegramConfig>({
    hasBotToken: false,
    botTokenMasked: '',
    chatId: '',
    autoNotifyOnTelemetry: true
  });

  const [inputBotToken, setInputBotToken] = useState('');
  const [inputChatId, setInputChatId] = useState('');
  const [autoNotify, setAutoNotify] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [pcFilters, setPcFilters] = useState<{ blockedPcs: string[]; allPcs: any[] }>({ blockedPcs: [], allPcs: [] });

  const fetchConfigFromFirestore = async () => {
    try {
      const snap = await getDoc(doc(db, 'settings', 'telegram_config'));
      if (snap.exists()) {
        const d = snap.data() || {};
        const token = String(d.botToken || '');
        const masked = token.length > 8 ? `${token.slice(0, 5)}••••${token.slice(-4)}` : (d.botTokenMasked || '');
        setConfig({
          hasBotToken: Boolean(token || d.hasBotToken),
          botTokenMasked: masked,
          chatId: String(d.chatId || ''),
          autoNotifyOnTelemetry: d.autoNotifyOnTelemetry !== false
        });
        setInputChatId(String(d.chatId || ''));
        setAutoNotify(d.autoNotifyOnTelemetry !== false);
        return;
      }
    } catch {
      // Fallback gracefully if Firestore offline or quota limited
    }
    try {
      const cached = localStorage.getItem('evd_telegram_config_v1');
      if (cached) {
        const parsed = JSON.parse(cached);
        setConfig(parsed);
        setInputChatId(parsed.chatId || '');
        setAutoNotify(parsed.autoNotifyOnTelemetry !== false);
      }
    } catch {}
  };

  const fetchConfig = async () => {
    try {
      const resp = await authFetch('/api/telegram-config', { headers: { Accept: 'application/json' } });
      if (resp.ok) {
        const data = await safeParseJson(resp);
        if (data?.success) {
          if (data.hasBotToken && data.chatId) {
            setConfig(data);
            setInputChatId(data.chatId || '');
            setAutoNotify(data.autoNotifyOnTelemetry !== false);
            return;
          }
          // Server has no token yet (e.g. fresh container) — check Firestore and auto-sync to server
          try {
            const snap = await getDoc(doc(db, 'settings', 'telegram_config'));
            if (snap.exists() && snap.data()?.botToken) {
              const fd = snap.data();
              await authFetch('/api/telegram-config', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  botToken: String(fd.botToken),
                  chatId: String(fd.chatId || data.chatId || ''),
                  autoNotifyOnTelemetry: fd.autoNotifyOnTelemetry !== false
                })
              }).catch(() => {});
            }
          } catch {}
        }
      }
    } catch {
      // Static GitHub Pages fallback
    }
    await fetchConfigFromFirestore();
  };

  const fetchPcFilters = async () => {
    try {
      const resp = await authFetch('/api/telegram-pc-filters', { headers: { Accept: 'application/json' } });
      if (resp.ok) {
        const data = await safeParseJson(resp);
        if (data?.success) {
          setPcFilters(data);
          return;
        }
      }
    } catch {}

    // Fallback for static GitHub Pages: Firestore settings + static /admin/pc_consolidated_health.json
    try {
      let blockedPcs: string[] = [];
      try {
        const filterSnap = await getDoc(doc(db, 'settings', 'telegram_pc_filters'));
        if (filterSnap.exists() && Array.isArray(filterSnap.data()?.blockedPcs)) {
          blockedPcs = filterSnap.data().blockedPcs;
        }
      } catch {}

      let allPcs: any[] = [];
      try {
        const staticResp = await fetch('/admin/pc_consolidated_health.json');
        if (staticResp.ok) {
          const raw = await safeParseJson(staticResp);
          const list = Array.isArray(raw) ? raw : (raw && typeof raw === 'object' ? Object.values(raw) : []);
          allPcs = list.map((pc: any) => {
            const key = pc.pcId || pc.pcName;
            return { ...pc, isBlocked: blockedPcs.includes(key) };
          });
        }
      } catch {}

      setPcFilters({ blockedPcs, allPcs });
    } catch {}
  };

  useEffect(() => {
    fetchConfig();
    fetchPcFilters();
  }, []);

  const handleTogglePcBlock = async (pcKey: string, isCurrentlyBlocked: boolean) => {
    const action = isCurrentlyBlocked ? 'allow' : 'block';
    try {
      const resp = await authFetch('/api/telegram-pc-filters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ pcKey, action })
      });
      const data = await safeParseJson(resp);
      if (resp.ok && data?.success) {
        const msg = `✅ PC ${pcKey} successfully ${action === 'block' ? 'blocked / muted' : 'allowed'} for Telegram alerts.`;
        setStatusMsg({ type: 'success', text: msg });
        if (addToast) addToast(msg, "success");
        fetchPcFilters();
        return;
      }
    } catch {}

    // Firebase Firestore fallback on static GitHub Pages
    try {
      const nextBlocked = action === 'block'
        ? Array.from(new Set([...pcFilters.blockedPcs, pcKey]))
        : pcFilters.blockedPcs.filter((k) => k !== pcKey);

      await setDoc(doc(db, 'settings', 'telegram_pc_filters'), {
        blockedPcs: nextBlocked,
        updatedAt: Date.now()
      }, { merge: true });

      setPcFilters((prev) => ({
        blockedPcs: nextBlocked,
        allPcs: prev.allPcs.map((pc: any) =>
          (pc.pcId || pc.pcName) === pcKey ? { ...pc, isBlocked: action === 'block' } : pc
        )
      }));
      const msg = `✅ PC ${pcKey} ${action === 'block' ? 'muted' : 'allowed'} (Firebase Firestore Synced).`;
      setStatusMsg({ type: 'success', text: msg });
      if (addToast) addToast(msg, "success");
    } catch (e: any) {
      const errMsg = e?.message || 'Failed to update PC filter.';
      setStatusMsg({ type: 'error', text: errMsg });
      if (addToast) addToast(errMsg, "error");
    }
  };

  const handleSaveConfig = async () => {
    setIsSaving(true);
    setStatusMsg(null);
    const nextToken = inputBotToken.trim();
    const masked = nextToken.length > 8 ? `${nextToken.slice(0, 5)}••••${nextToken.slice(-4)}` : config.botTokenMasked;
    const firestorePayload: Record<string, any> = {
      chatId: inputChatId.trim(),
      autoNotifyOnTelemetry: autoNotify,
      updatedAt: Date.now()
    };
    if (nextToken) {
      firestorePayload.botToken = nextToken;
      firestorePayload.botTokenMasked = masked;
      firestorePayload.hasBotToken = true;
    }

    try {
      const resp = await authFetch('/api/telegram-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          botToken: nextToken || undefined,
          chatId: inputChatId.trim(),
          autoNotifyOnTelemetry: autoNotify
        })
      });
      const data = await safeParseJson(resp);

      // Always keep Admin-only Firestore settings/telegram_config synced for cloud redeploys/fallbacks
      setDoc(doc(db, 'settings', 'telegram_config'), firestorePayload, { merge: true }).catch(() => {});

      if (resp.ok && data?.success) {
        const nextCfg: TelegramConfig = {
          hasBotToken: Boolean(data.hasBotToken ?? nextToken ?? config.hasBotToken),
          botTokenMasked: data.botTokenMasked || masked || config.botTokenMasked,
          chatId: String(data.chatId ?? inputChatId.trim()),
          autoNotifyOnTelemetry: data.autoNotifyOnTelemetry !== false
        };
        localStorage.setItem('evd_telegram_config_v1', JSON.stringify(nextCfg));
        setConfig(nextCfg);
        const msg = tx(
          isEn,
          '✅ Telegram Bot Token & Config saved! Telemetry, Support, UBD & Two-Way Bot alerts are now updated.',
          '✅ Telegram Bot Token & Config saved! Telemetry, Support, UBD & Two-Way Bot alerts అన్నీ వెంటనే అప్‌డేట్ అయ్యాయి.',
        );
        setStatusMsg({ type: 'success', text: msg });
        if (addToast) addToast(msg, "success");
        setInputBotToken('');
        fetchConfig();
        return;
      }

      if (!resp.ok && data?.error) {
        setStatusMsg({ type: 'error', text: data.error });
        if (addToast) addToast(data.error, "error");
        return;
      }

      // If running statically (GitHub Pages 404/HTML), save to Firebase Firestore
      await setDoc(doc(db, 'settings', 'telegram_config'), firestorePayload, { merge: true });
      const nextCfg: TelegramConfig = {
        hasBotToken: Boolean(nextToken || config.hasBotToken),
        botTokenMasked: masked || config.botTokenMasked,
        chatId: inputChatId.trim(),
        autoNotifyOnTelemetry: autoNotify
      };
      localStorage.setItem('evd_telegram_config_v1', JSON.stringify(nextCfg));
      setConfig(nextCfg);
      setInputBotToken('');
      const msg = '✅ Telegram Bot configuration saved to Firebase Firestore!';
      setStatusMsg({ type: 'success', text: msg });
      if (addToast) addToast(msg, "success");
    } catch (e: any) {
      const errMsg = e?.message || 'Failed to save Telegram configuration.';
      setStatusMsg({ type: 'error', text: errMsg });
      if (addToast) addToast(errMsg, "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendTestAlert = async () => {
    setIsSendingTest(true);
    setStatusMsg(null);
    const messageText = `🛡️ <b>E-VEDHIKA CENTRAL TELEMETRY TEST</b>\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `✅ <b>Status:</b> Telegram Gateway is Live & Connected!\n` +
      `🌐 <b>Portal:</b> www.e-vedhika.in\n`;

    try {
      const resp = await authFetch('/api/telegram-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          message: messageText,
          botToken: inputBotToken.trim() || undefined,
          chatId: inputChatId.trim() || undefined
        })
      });
      const data = await safeParseJson(resp);
      if (resp.ok && data && (data.success || data.ok)) {
        const msg = '🚀 Telegram Test message delivered successfully!';
        setStatusMsg({ type: 'success', text: msg });
        if (addToast) addToast(msg, "success");
        return;
      }

      // Static GitHub Pages fallback: read token from input or Firestore & send via Bot API directly
      let token = inputBotToken.trim();
      let chatId = inputChatId.trim();
      if (!token || !chatId) {
        try {
          const snap = await getDoc(doc(db, 'settings', 'telegram_config'));
          if (snap.exists()) {
            const d = snap.data() || {};
            if (!token && d.botToken) token = String(d.botToken);
            if (!chatId && d.chatId) chatId = String(d.chatId);
          }
        } catch {}
      }

      if (!token || !chatId) {
        const msg = tx(
          isEn,
          '⚠️ Enter your Telegram Bot Token and Chat ID and click "Save Telegram Config" before sending a test alert.',
          '⚠️ స్టాటిక్ హోస్టింగ్ మోడ్‌లో టెస్ట్ పంపడానికి Telegram Bot Token మరియు Chat ID ఎంటర్ చేసి "Save Telegram Config" క్లిక్ చేయండి.',
        );
        setStatusMsg({ type: 'error', text: msg });
        if (addToast) addToast(msg, "error");
        return;
      }

      const tgRes = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: messageText, parse_mode: 'HTML' })
      });
      const tgJson = await safeParseJson(tgRes);
      if (tgRes.ok && tgJson?.ok) {
        const msg = '🚀 Telegram Test message delivered directly via Telegram Bot API!';
        setStatusMsg({ type: 'success', text: msg });
        if (addToast) addToast(msg, "success");
      } else {
        const errMsg = tgJson?.description || 'Failed to dispatch Telegram message. Please verify Bot Token & Chat ID.';
        setStatusMsg({ type: 'error', text: errMsg });
        if (addToast) addToast(errMsg, "error");
      }
    } catch (e: any) {
      const errMsg = e?.message || 'Network error sending message.';
      setStatusMsg({ type: 'error', text: errMsg });
      if (addToast) addToast(errMsg, "error");
    } finally {
      setIsSendingTest(false);
    }
  };

  return (
    <div id="telegram-reports-gateway-card" className="bg-white rounded-[32px] border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 text-left">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="p-2.5 bg-sky-50 text-sky-600 rounded-2xl border border-sky-200 shadow-xs">
              <Send className="w-5 h-5" />
            </div>
            <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              ✈️ Telegram Live Telemetry & Diagnostic Reports Gateway
            </h3>
            <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider border ${
              config.hasBotToken && config.chatId
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}>
              {config.hasBotToken && config.chatId ? '🟢 Telegram Active' : '⚪ Setup Required'}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium pl-13">
            Configure Telegram Bot credentials, automated live telemetry forwarding, and individual PC muting rules.
          </p>
        </div>
      </div>

      {statusMsg && (
        <div className={`p-4 rounded-2xl text-xs font-bold border ${statusMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
          {statusMsg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">Telegram Bot Token</label>
            <input
              type="password"
              value={inputBotToken}
              onChange={(e) => setInputBotToken(e.target.value)}
              placeholder={config.botTokenMasked ? `Configured (${config.botTokenMasked}) - enter new to update` : "e.g. 7123456789:AAHkL1v-XYZ"}
              className="w-full px-4 py-3 text-xs bg-slate-50 border border-slate-200 rounded-2xl font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">Telegram Chat ID</label>
            <input
              type="text"
              value={inputChatId}
              onChange={(e) => setInputChatId(e.target.value)}
              placeholder="e.g. 431228008"
              className="w-full px-4 py-3 text-xs bg-slate-50 border border-slate-200 rounded-2xl font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-black text-slate-900 block uppercase">Auto-Forward Live Telemetry Reports</span>
              <span className="text-[11px] text-slate-500 font-medium block">
                Turn automatic Telegram alerts ON or OFF instantly from this switch.
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={autoNotify}
                onChange={(e) => setAutoNotify(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-600"></div>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={handleSaveConfig}
              disabled={isSaving}
              className="px-6 py-3 bg-sky-600 hover:bg-sky-500 text-white text-xs font-black uppercase tracking-wider rounded-2xl cursor-pointer transition-all shadow-md shadow-sky-600/20"
            >
              <span>{isSaving ? 'Saving...' : 'Save Telegram Config'}</span>
            </button>
            <button
              onClick={handleSendTestAlert}
              disabled={isSendingTest}
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider rounded-2xl cursor-pointer transition-all shadow-md"
            >
              <span>🚀 Send Test Alert</span>
            </button>
          </div>
        </div>
      </div>

      {/* PC Allow / Block (Mute) Manager */}
      <div className="pt-6 border-t border-slate-100 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">🛡️ Telegram PC Allow & Mute Manager</h4>
          <span className="text-xs font-bold text-slate-400">Total Registered PCs: {pcFilters.allPcs.length}</span>
        </div>
        
        {pcFilters.allPcs.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs font-medium bg-slate-50 rounded-2xl border border-slate-200">
            No registered PCs found yet. Once UBD clients ping the server, they will appear here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {pcFilters.allPcs.map((pc: any) => (
              <div key={pc.pcId || pc.pcName} className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all ${pc.isBlocked ? 'bg-rose-50/80 border-rose-200' : 'bg-emerald-50/80 border-emerald-200'}`}>
                <div className="min-w-0">
                  <div className="font-black text-slate-900 text-xs truncate">{pc.pcName}</div>
                  <div className="text-[10px] text-slate-500 font-medium truncate mt-0.5">{pc.officeLocation || pc.district || 'Grama Panchayat'}</div>
                </div>
                <button
                  onClick={() => handleTogglePcBlock(pc.pcId || pc.pcName, pc.isBlocked)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider text-white transition-all shrink-0 cursor-pointer shadow-xs ${pc.isBlocked ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'}`}
                >
                  {pc.isBlocked ? 'Allow' : 'Mute'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
