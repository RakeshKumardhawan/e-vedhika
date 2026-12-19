import React, { useEffect, useMemo, useRef, useState } from "react";
import { addDoc, collection, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { MessageSquare, ShieldCheck, Send, User, CheckCheck } from "lucide-react";
import {
  computeSupportChatUnread,
  DirectChatRecord,
  isSupportMsgUnreadForAdmin,
} from "../utils/supportChatUnread";
import { useSiteLang, tx } from "../utils/i18n";

interface SupportChatSimpleProps {
  user: any;
  userProfile: any;
  isAdmin: boolean;
  addToast: (msg: string, type?: "success" | "error" | "info") => void;
}

type DirectChatMessage = DirectChatRecord;

const QUICK_PROMPTS = [
  "Ask about a report",
  "Report an issue",
  "Request access",
];

export function SupportChatSimple({
  user,
  userProfile,
  isAdmin,
  addToast,
}: SupportChatSimpleProps) {
  const { isEn } = useSiteLang();
  const [messages, setMessages] = useState<DirectChatMessage[]>([]);
  const [selectedThreadUid, setSelectedThreadUid] = useState<string>("");
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const markedReadIdsRef = useRef<Set<string>>(new Set());
  const initialSnapshotLoadedRef = useRef(false);
  const activeThreadRef = useRef<string>("");

  const myUid = user?.uid || "guest";
  const myName =
    userProfile?.name || userProfile?.username || user?.displayName || "Officer";
  const myDesignation = userProfile?.designation || (isAdmin ? "Admin" : "Officer");

  useEffect(() => {
    activeThreadRef.current = isAdmin ? selectedThreadUid : myUid;
  }, [isAdmin, selectedThreadUid, myUid]);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "support_direct_chats"),
      (snap) => {
        const list: DirectChatMessage[] = [];
        snap.forEach((d) => {
          const data = d.data() as any;
          list.push({
            id: d.id,
            threadUid: String(data.threadUid || ""),
            threadName: String(data.threadName || "User"),
            threadDesignation: String(data.threadDesignation || ""),
            senderUid: String(data.senderUid || ""),
            senderName: String(data.senderName || "User"),
            isAdminSender: Boolean(data.isAdminSender),
            text: String(data.text || ""),
            time: Number(data.time || 0),
            readByAdmin: data.readByAdmin,
            readByUser: data.readByUser,
          });
        });
        list.sort((a, b) => a.time - b.time);
        setMessages(list);

        if (!initialSnapshotLoadedRef.current) {
          initialSnapshotLoadedRef.current = true;
        } else if (isAdmin) {
          snap.docChanges().forEach((change) => {
            if (change.type === "added") {
              const data = change.doc.data() as any;
              if (!data.isAdminSender && data.threadUid && data.threadUid !== activeThreadRef.current) {
                addToast(
                  tx(
                    isEn,
                    `💬 New message (${data.senderName || data.threadName || "User"}): ${String(data.text || "").slice(0, 60)}`,
                    `💬 కొత్త మెసేజ్ (${data.senderName || data.threadName || "User"}): ${String(data.text || "").slice(0, 60)}`,
                  ),
                  "info"
                );
              }
            }
          });
        }
      },
      () => {}
    );
    return () => unsub();
  }, [isAdmin]);

  const { totalUnread, unreadByThread, latestAdminTimeByThread } = useMemo(
    () => computeSupportChatUnread(messages),
    [messages]
  );

  // Thread list for Admin (unread conversations pinned cleanly at top)
  const adminThreads = useMemo(() => {
    const map = new Map<
      string,
      {
        threadUid: string;
        threadName: string;
        threadDesignation: string;
        lastMsg: string;
        lastTime: number;
        lastIsAdmin: boolean;
      }
    >();
    messages.forEach((m) => {
      if (!m.threadUid) return;
      const prev = map.get(m.threadUid);
      if (!prev || m.time >= prev.lastTime) {
        map.set(m.threadUid, {
          threadUid: m.threadUid,
          threadName: (!m.isAdminSender && m.senderName) || m.threadName || prev?.threadName || "User",
          threadDesignation: m.threadDesignation || prev?.threadDesignation || "",
          lastMsg: m.text,
          lastTime: m.time,
          lastIsAdmin: m.isAdminSender,
        });
      }
    });
    return Array.from(map.values())
      .map((t) => ({
        ...t,
        unreadCount: unreadByThread[t.threadUid] || 0,
      }))
      .sort((a, b) => {
        if ((b.unreadCount > 0) !== (a.unreadCount > 0)) {
          return b.unreadCount > 0 ? 1 : -1;
        }
        return b.lastTime - a.lastTime;
      });
  }, [messages, unreadByThread]);

  useEffect(() => {
    if (isAdmin && !selectedThreadUid && adminThreads.length > 0) {
      setSelectedThreadUid(adminThreads[0].threadUid);
    }
  }, [isAdmin, selectedThreadUid, adminThreads]);

  const activeThreadUid = isAdmin ? selectedThreadUid : myUid;

  const activeMessages = useMemo(
    () => messages.filter((m) => m.threadUid === activeThreadUid),
    [messages, activeThreadUid]
  );

  const markThreadAsReadByAdmin = async (threadUid: string, msgs: DirectChatMessage[]) => {
    if (!isAdmin || !threadUid) return;
    const latestAdminTime = latestAdminTimeByThread[threadUid] || 0;
    const toMark = msgs.filter(
      (m) =>
        m.threadUid === threadUid &&
        !markedReadIdsRef.current.has(m.id) &&
        isSupportMsgUnreadForAdmin(m, latestAdminTime)
    );
    if (toMark.length === 0) return;

    toMark.forEach((m) => markedReadIdsRef.current.add(m.id));
    await Promise.all(
      toMark.map((m) =>
        updateDoc(doc(db, "support_direct_chats", m.id), { readByAdmin: true }).catch(() => {
          markedReadIdsRef.current.delete(m.id);
        })
      )
    );
  };

  // Mark messages in the currently viewed thread as read once Admin keeps it open briefly
  useEffect(() => {
    if (!isAdmin || !activeThreadUid) return;
    const timer = window.setTimeout(() => {
      if (document.visibilityState !== "hidden") {
        markThreadAsReadByAdmin(activeThreadUid, activeMessages);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [isAdmin, activeThreadUid, activeMessages, latestAdminTimeByThread]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length]);

  const handleSend = async (customText?: string) => {
    const txt = (customText !== undefined ? customText : inputText).trim();
    if (!txt) return;
    if (!user || user.isAnonymous) {
      addToast(tx(isEn, "Please sign in first to send chat messages.", "చాట్ పంపడానికి దయచేసి ముందుగా Sign In అవ్వండి."), "info");
      window.dispatchEvent(new Event("open-login-modal"));
      return;
    }
    const targetThreadUid = isAdmin ? selectedThreadUid : myUid;
    if (!targetThreadUid) {
      addToast(tx(isEn, "Please select a user conversation.", "దయచేసి యూజర్ సంభాషణను ఎంచుకోండి."), "info");
      return;
    }
    const targetThreadMeta = adminThreads.find((t) => t.threadUid === targetThreadUid);

    setIsSending(true);
    if (customText === undefined) setInputText("");
    const now = Date.now();
    try {
      await addDoc(collection(db, "support_direct_chats"), {
        threadUid: targetThreadUid,
        threadName: isAdmin ? (targetThreadMeta?.threadName || "User") : myName,
        threadDesignation: isAdmin ? (targetThreadMeta?.threadDesignation || "") : myDesignation,
        senderUid: myUid,
        senderName: isAdmin ? "Administrator" : myName,
        isAdminSender: isAdmin,
        text: txt,
        time: now,
        readByAdmin: isAdmin,
        readByUser: !isAdmin,
      });

      if (!isAdmin) {
        // 1. Write in-app notification so Admin Bell, Sound Alert & Desktop Notification fire live
        addDoc(collection(db, "notifications"), {
          uid: "admin_only",
          senderUid: myUid,
          senderName: myName,
          title: `💬 New Support Chat: ${myName}`,
          message: txt.slice(0, 140),
          type: "support_chat",
          link: "/chat",
          threadUid: targetThreadUid,
          read: false,
          time: now,
        }).catch(() => {});

        // 2. Send instant Telegram bot notification so Admin gets alerted even offline/away
        fetch("/api/telegram/notify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: `New Support Chat from ${myName}`,
            message:
              `💬 <b>New Support Chat Message (E-Vedhika)</b>\n\n` +
              `👤 <b>User:</b> ${myName}\n` +
              `🏷️ <b>Designation:</b> ${myDesignation}\n` +
              `📝 <b>Message:</b> ${txt.slice(0, 300)}\n\n` +
              `🔗 <a href="https://www.e-vedhika.in/chat">Open & Reply (/chat)</a>`,
          }),
        }).catch(() => {});
      } else {
        // Mark incoming user messages in this thread read & notify user of admin reply
        markThreadAsReadByAdmin(targetThreadUid, activeMessages);
        addDoc(collection(db, "notifications"), {
          uid: targetThreadUid,
          senderUid: myUid,
          senderName: "Administrator",
          title: "🛡️ Support Chat Reply from Administrator",
          message: txt.slice(0, 140),
          type: "support_chat_reply",
          link: "/chat",
          read: false,
          time: now,
        }).catch(() => {});
      }
    } catch (err: any) {
      addToast(tx(isEn, `Failed to send message: ${err?.message || "Error"}`, `మెసేజ్ పంపడం విఫలమైంది: ${err?.message || "Error"}`), "error");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4 pb-20 text-left">
      {/* Page Title matching reference */}
      <div className="flex items-center justify-between gap-3 px-1 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
            <MessageSquare size={18} className="text-indigo-600" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-tight flex items-center gap-2">
              Support Chat
              {isAdmin && totalUnread > 0 && (
                <span className="px-2 py-0.5 text-[11px] font-black bg-rose-600 text-white rounded-full animate-pulse">
                  {totalUnread} New
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-500">
              Message the administrator directly · questions, issues and requests
            </p>
          </div>
        </div>

        {isAdmin && totalUnread > 0 && (
          <button
            type="button"
            onClick={() => {
              const firstUnread = adminThreads.find((t) => t.unreadCount > 0);
              if (firstUnread) setSelectedThreadUid(firstUnread.threadUid);
            }}
            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <CheckCheck size={14} /> {tx(isEn, `Unread Messages: ${totalUnread} (View Next)`, `చదవని మెసేజ్‌లు: ${totalUnread} (View Next)`)}
          </button>
        )}
      </div>

      {/* Main Chat Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[520px]">
        {/* Admin Thread List Sidebar */}
        {isAdmin && (
          <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50/60 flex flex-col">
            <div className="px-4 py-3 border-b border-slate-200 text-xs font-black text-slate-700 flex items-center justify-between">
              <span>User Conversations ({adminThreads.length})</span>
              {totalUnread > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">
                  {totalUnread} Unread
                </span>
              )}
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-48 md:max-h-[470px]">
              {adminThreads.length === 0 ? (
                <div className="p-4 text-xs text-slate-400 text-center">
                  {tx(isEn, "No user messages yet.", "ఇంకా యూజర్ మెసేజ్‌లు లేవు.")}
                </div>
              ) : (
                adminThreads.map((t) => {
                  const hasUnread = t.unreadCount > 0;
                  const isSelected = selectedThreadUid === t.threadUid;
                  return (
                    <button
                      key={t.threadUid}
                      type="button"
                      onClick={() => setSelectedThreadUid(t.threadUid)}
                      className={`w-full px-3.5 py-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-indigo-50 border-l-4 border-indigo-600"
                          : hasUnread
                          ? "bg-rose-50/75 hover:bg-rose-100/70 border-l-4 border-rose-500"
                          : "hover:bg-slate-100/70"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-black text-slate-900 truncate flex items-center gap-1.5">
                          {hasUnread && (
                            <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0 animate-pulse" />
                          )}
                          {t.threadName}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          {hasUnread && (
                            <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-black leading-none">
                              {t.unreadCount}
                            </span>
                          )}
                          {t.threadDesignation && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-white uppercase shrink-0">
                              {t.threadDesignation}
                            </span>
                          )}
                        </div>
                      </div>
                      <div
                        className={`text-[11px] truncate mt-0.5 ${
                          hasUnread ? "text-slate-800 font-bold" : "text-slate-500"
                        }`}
                      >
                        {t.lastIsAdmin ? "You: " : ""}
                        {t.lastMsg}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Active Conversation Pane */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-3 bg-white">
            <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
              {isAdmin ? (
                <User size={16} className="text-blue-600" />
              ) : (
                <ShieldCheck size={16} className="text-blue-600" />
              )}
            </div>
            <div>
              <div className="text-xs sm:text-sm font-black text-slate-900">
                {isAdmin
                  ? adminThreads.find((t) => t.threadUid === selectedThreadUid)?.threadName ||
                    "Select a User"
                  : "Administrator"}
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />
                <span>Replies usually within a working day</span>
              </div>
            </div>
          </div>

          {/* Messages / Empty State */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto bg-slate-50/30 flex flex-col justify-between max-h-[380px]">
            {activeMessages.length === 0 ? (
              <div className="my-auto text-center max-w-md mx-auto space-y-4 py-6">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mx-auto">
                  <MessageSquare size={22} className="text-indigo-500" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm sm:text-base font-black text-slate-900">
                    Start a conversation with the administrator
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Ask a question, report a problem with a report or portal, or request help. Your conversation is private between you and the administrator.
                  </p>
                </div>
                {!isAdmin && (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleSend(q)}
                        className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 text-xs font-bold text-slate-700 shadow-2xs transition-all cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {activeMessages.map((m) => {
                  const isMine = isAdmin ? m.isAdminSender : !m.isAdminSender;
                  return (
                    <div
                      key={m.id}
                      className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm shadow-2xs ${
                          isMine
                            ? "bg-blue-600 text-white rounded-br-sm"
                            : "bg-white border border-slate-200 text-slate-800 rounded-bl-sm"
                        }`}
                      >
                        <div className="text-[10px] font-bold opacity-75 mb-0.5">
                          {m.isAdminSender ? "🛡️ Administrator" : m.senderName}
                        </div>
                        <div className="whitespace-pre-wrap leading-relaxed">{m.text}</div>
                        <div className="text-[9px] opacity-65 mt-1 text-right">
                          {m.time
                            ? new Date(m.time).toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : ""}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          {/* Input Bar matching reference */}
          <div className="p-3 sm:p-4 border-t border-slate-200 bg-white space-y-1.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-end gap-2"
            >
              <textarea
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Type your message..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-800 outline-none focus:border-blue-600 resize-none"
              />
              <button
                type="submit"
                disabled={isSending || !inputText.trim()}
                className="w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                title="Send Message"
              >
                <Send size={16} />
              </button>
            </form>
            <div className="text-[10px] text-slate-400 pl-1">
              Enter to send · Shift + Enter for a new line
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
