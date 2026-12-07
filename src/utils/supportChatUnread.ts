export interface DirectChatRecord {
  id: string;
  threadUid: string;
  threadName: string;
  threadDesignation?: string;
  senderUid: string;
  senderName: string;
  isAdminSender: boolean;
  text: string;
  time: number;
  readByAdmin?: boolean;
  readByUser?: boolean;
}

/**
 * Determines whether an incoming Support Chat message should count as unread for Admin.
 * Explicit `readByAdmin === true` is always treated as read; `false` is always unread;
 * legacy messages missing `readByAdmin` are treated as unread only if newer than the
 * latest admin reply in the same thread.
 */
export function isSupportMsgUnreadForAdmin(
  message: DirectChatRecord,
  latestAdminTimeInThread: number = 0
): boolean {
  if (message.isAdminSender || !message.threadUid) return false;
  if (message.readByAdmin === true) return false;
  if (message.readByAdmin === false) return true;
  return Number(message.time || 0) > latestAdminTimeInThread;
}

export function computeSupportChatUnread(messages: DirectChatRecord[]): {
  totalUnread: number;
  unreadByThread: Record<string, number>;
  latestAdminTimeByThread: Record<string, number>;
} {
  const latestAdminTimeByThread: Record<string, number> = {};
  for (const m of messages) {
    if (m.isAdminSender && m.threadUid) {
      const prev = latestAdminTimeByThread[m.threadUid] || 0;
      const t = Number(m.time || 0);
      if (t > prev) latestAdminTimeByThread[m.threadUid] = t;
    }
  }

  const unreadByThread: Record<string, number> = {};
  let totalUnread = 0;

  for (const m of messages) {
    if (isSupportMsgUnreadForAdmin(m, latestAdminTimeByThread[m.threadUid] || 0)) {
      unreadByThread[m.threadUid] = (unreadByThread[m.threadUid] || 0) + 1;
      totalUnread += 1;
    }
  }

  return { totalUnread, unreadByThread, latestAdminTimeByThread };
}
