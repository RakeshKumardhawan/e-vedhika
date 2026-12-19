import React, { useState, useEffect } from 'react';
import { 
  Users, Server, HardDrive, Database, Globe, Activity,
  AlertTriangle, CheckCircle, Clock, Search, Bell, Settings,
  Download, FileText, BarChart2, Shield, Radio, Zap, Box, MessageSquare, 
  MapPin, UserCheck, ShieldAlert, Wifi, Cpu, ActivitySquare,
  HeartPulse, Megaphone, RefreshCw, Sliders, ShieldCheck, Terminal, TrendingUp, DollarSign, LayoutDashboard, Rss, Palette, Bot, Sparkles, Languages, Package, Inbox, CheckSquare, MessageCircle, ArrowRight, Eye, Check, X, Filter, LifeBuoy,
  Edit3, Trash2
} from 'lucide-react';
import Swal from 'sweetalert2';
import { pushPostToSupportSystem } from '../services/supportTicketService';
import { notifyPostUpdate, notifyEmergencyBroadcast } from '../services/telegramService';
import { authFetch } from '../utils/authFetch';
import { useSiteLang, tx } from '../utils/i18n';
import { 
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts';
import { collection, onSnapshot, query, orderBy, limit, setDoc, doc, getDoc, updateDoc, deleteDoc, addDoc } from 'firebase/firestore';
import { db, analyticsDb } from '../../firebase';
import { LiveSystemHealthCenter } from './LiveSystemHealthCenter';
import { SecurityLogsSection } from './SecurityLogsSection';
import { SystemErrorCenter } from './SystemErrorCenter';
import { AdminGlobalSearchModal } from './AdminGlobalSearchModal';
import { AdminInbox } from './admin/AdminInbox';
import { UserChatManagement } from './admin/UserChatManagement';
import { DeploymentTerminal } from './admin/DeploymentTerminal';
import { AIContentCopilot } from './admin/AIContentCopilot';
import { RevenueAnalyticsHub } from './admin/RevenueAnalyticsHub';
import { VisualCMS } from './admin/VisualCMS';
import { DDoSProtection } from './admin/DDoSProtection';
import { CacheControl } from './admin/CacheControl';
import { SitemapSeoGenerator } from './admin/SitemapSeoGenerator';
import { ThemeCssInjector } from './admin/ThemeCssInjector';
import { DatabaseBackupHub } from './admin/DatabaseBackupHub';
import { NewsletterRssDistributor } from './admin/NewsletterRssDistributor';
import { TechCommunityModeration } from './admin/TechCommunityModeration';
import { EmergencyBroadcast } from './admin/EmergencyBroadcast';
import { AiSeoOptimizer } from './admin/AiSeoOptimizer';
import { SslUptimeWatchdog } from './admin/SslUptimeWatchdog';
import { LocalizationManager } from './admin/LocalizationManager';
import { ExeDeploymentManager } from './admin/ExeDeploymentManager';
import { RolesAndPermissionsControl } from './admin/RolesAndPermissionsControl';
import { SupportCenter } from './admin/SupportCenter';
import { PublicVisitorLogs } from './PublicVisitorLogs';
import { CloudStorageManager } from './CloudStorageManager';
import { AdminSoftwareHub } from './admin/AdminSoftwareHub';
import { UBDMonitoringSection } from './admin/UBDMonitoringSection';
import { GoogleAuthDiagnosticsReport } from './admin/GoogleAuthDiagnosticsReport';
import { YouTubeTutorialsAdmin } from './admin/YouTubeTutorialsAdmin';
import { LiveWebsitesManager } from './admin/LiveWebsitesManager';
import { SystemNotificationsManager } from './admin/SystemNotificationsManager';
import { DynamicSiteControlHub } from './admin/DynamicSiteControlHub';
import { Youtube, Star } from 'lucide-react';


interface SuperAdminDashboardProps {
  user?: any;
  stats?: any[];
  setActiveSubTab?: (tab: string) => void;
  addToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
  activeTab?: string;
  onEditPost?: (post: any) => void;
  onBroadcastWelcomeDM?: () => void;
  supportChatUnreadCount?: number;
  onOpenSupportChat?: () => void;
  siteConfig?: any;
  setSiteConfig?: React.Dispatch<React.SetStateAction<any>>;
}

export function SuperAdminDashboard({ 
  user, 
  stats = [], 
  setActiveSubTab, 
  addToast, 
  activeTab: propActiveTab = "overview",
  onEditPost,
  onBroadcastWelcomeDM,
  supportChatUnreadCount = 0,
  onOpenSupportChat,
  siteConfig,
  setSiteConfig
}: SuperAdminDashboardProps) {
  const { isEn } = useSiteLang();
  const currentActiveTab = (propActiveTab === "super_admin" || propActiveTab === "dash" || !propActiveTab) ? "overview" : propActiveTab;
  const [localActiveTab, setLocalActiveTab] = useState<string>(currentActiveTab);

  useEffect(() => {
    setLocalActiveTab((propActiveTab === "super_admin" || propActiveTab === "dash" || !propActiveTab) ? "overview" : propActiveTab);
  }, [propActiveTab]);

  // System & Server Telemetry
  const [currentTime, setCurrentTime] = useState(new Date());
  const [cpuLoad, setCpuLoad] = useState(18);
  const [memoryUsage, setMemoryUsage] = useState(1.8);
  const [networkPing, setNetworkPing] = useState(24);
  const [timeRange, setTimeRange] = useState<'today' | '7days' | '30days'>('today');

  // Emergency Broadcast State
  const [broadcastText, setBroadcastText] = useState("");
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastActive, setBroadcastActive] = useState(false);

  // Welcome Message Delivery Report Modal State
  const [showWelcomeReportModal, setShowWelcomeReportModal] = useState(false);
  const [welcomeReportLoading, setWelcomeReportLoading] = useState(false);
  const [welcomeReportData, setWelcomeReportData] = useState<any>(null);
  const [welcomeFilter, setWelcomeFilter] = useState<'all' | 'delivered' | 'already_received' | 'failed'>('all');
  const [welcomeSearch, setWelcomeSearch] = useState('');

  const handleRunWelcomeBroadcast = async () => {
    setWelcomeReportLoading(true);
    setShowWelcomeReportModal(true);
    try {
      const res = await authFetch('/api/admin/broadcast-welcome-messages');
      const data = await res.json();
      if (data.success) {
        setWelcomeReportData(data);
        if (addToast) addToast(tx(isEn, `Welcome message broadcast complete! (${data.deliveredCount} new, ${data.alreadyHadCount} previously sent)`, `వెల్కమ్ మెసేజ్ విడుదల పూర్తయింది! (${data.deliveredCount} కొత్తవి, ${data.alreadyHadCount} ఇప్పటికే పంపినవి)`), "success");
      } else {
        if (addToast) addToast(tx(isEn, "Broadcast failed: ", "విడుదల విఫలమైంది: ") + (data.error || "Unknown error"), "error");
      }
    } catch (err: any) {
      console.error("Welcome broadcast trigger error:", err);
      if (addToast) addToast(tx(isEn, "Error running welcome message broadcast", "వెల్కమ్ మెసేజ్ విడుదలలో లోపం జరిగింది"), "error");
    } finally {
      setWelcomeReportLoading(false);
    }
  };

  // Global Search Modal
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [adminUserRoleFilter, setAdminUserRoleFilter] = useState<string>("all");
  const [adminStorageProvider, setAdminStorageProvider] = useState<"cloudflare" | "firebase" | "supabase">(() => {
    try {
      return (localStorage.getItem("evedhika_storage_provider") as any) || "cloudflare";
    } catch {
      return "cloudflare";
    }
  });

  const handleStorageChange = (p: "cloudflare" | "firebase" | "supabase") => {
    setAdminStorageProvider(p);
    try {
      localStorage.setItem("evedhika_storage_provider", p);
    } catch {}
    if (addToast) addToast(`Storage provider updated to ${p === 'cloudflare' ? 'Cloudflare R2 (e-vedhika-files)' : p}`, "success");
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Real-time data state
  const [liveUsersCount, setLiveUsersCount] = useState(0);
  const [livePostsCount, setLivePostsCount] = useState(0);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [recentVisitors, setRecentVisitors] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [postsList, setPostsList] = useState<any[]>([]);
  const [postSearchQuery, setPostSearchQuery] = useState("");
  const [supportTickets, setSupportTickets] = useState<any[]>([]);
  const [reportsList, setReportsList] = useState<any[]>([]);
  const [notificationsList, setNotificationsList] = useState<any[]>([]);
  const [inboxMessages, setInboxMessages] = useState<any[]>([]);

  // Real-time listeners
  useEffect(() => {
    const unsubSupport = onSnapshot(collection(db, "support_tickets"), snap => {
      setSupportTickets(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => {});

    const unsubReports = onSnapshot(collection(db, "problems"), snap => {
      setReportsList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => {});

    const unsubNotifications = onSnapshot(collection(db, "admin_notifications"), snap => {
      setNotificationsList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => {});

    const unsubInbox = onSnapshot(collection(db, "admin_inbox"), snap => {
      setInboxMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => {});

    return () => {
      unsubSupport();
      unsubReports();
      unsubNotifications();
      unsubInbox();
    };
  }, []);

  // Real Live Server Health & Telemetry Metrics (Gracefully skips polling on static GitHub Pages)
  const [serverUptime, setServerUptime] = useState<string>("Active");
  const [customizeOpsMode, setCustomizeOpsMode] = useState(false);
  const [pinnedOps, setPinnedOps] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("evedhika_admin_pinned_ops_v1");
      if (saved) {
        const arr = JSON.parse(saved);
        if (Array.isArray(arr) && arr.length > 0) return arr;
      }
    } catch {}
    return [
      "dynamic_control",
      "admin_online_portal",
      "users",
      "cms",
      "live_websites",
      "moderation",
      "broadcast",
      "db_backup",
      "admin_software_hub",
      "security",
    ];
  });

  const togglePinOp = (opId: string) => {
    setPinnedOps((prev) => {
      const next = prev.includes(opId) ? prev.filter((id) => id !== opId) : [...prev, opId];
      const safe = next.length > 0 ? next : [opId];
      try {
        localStorage.setItem("evedhika_admin_pinned_ops_v1", JSON.stringify(safe));
      } catch {}
      return safe;
    });
  };

  useEffect(() => {
    let isMounted = true;
    const isLocalHost =
      typeof window !== "undefined" &&
      (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
    let healthEndpointAvailable = isLocalHost;

    const fetchRealHealth = async () => {
      if (!healthEndpointAvailable) {
        if (isMounted) setServerUptime("Cloud Edge Active");
        return;
      }
      const pingStart = Date.now();
      try {
        const res = await authFetch('/api/admin/system-health');
        if (res.status === 404 || res.status === 405) {
          healthEndpointAvailable = false;
          if (isMounted) setServerUptime("Cloud Edge Active");
          return;
        }
        if (res.ok && isMounted) {
          const data = await res.json();
          const pingDuration = Date.now() - pingStart;
          setNetworkPing(pingDuration);
          if (data.cpu?.loadPercent !== undefined) {
            setCpuLoad(data.cpu.loadPercent);
          }
          if (data.memory?.rssMb) {
            setMemoryUsage(Number((data.memory.rssMb / 1024).toFixed(2)));
          }
          if (data.uptimeFormatted) {
            setServerUptime(data.uptimeFormatted);
          }
        }
      } catch {
        if (isMounted) setNetworkPing(Date.now() - pingStart);
      }
    };

    fetchRealHealth();
    const timer = setInterval(() => {
      if (!isMounted) return;
      setCurrentTime(new Date());
      if (healthEndpointAvailable) fetchRealHealth();
    }, 5000);
    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, []);

  const generateChartData = (visitorsArr: any[]) => {
    const hoursMap: Record<number, number> = {};
    const now = new Date();
    const currentHour = now.getHours();
    
    for (let i = 0; i < 12; i++) {
      let h = (currentHour - i + 24) % 24;
      hoursMap[h] = 0;
    }

    const twelveHoursAgoMs = now.getTime() - (12 * 60 * 60 * 1000);
    
    visitorsArr.forEach(v => {
      const t = v.timestamp || v.time;
      if (t && t >= twelveHoursAgoMs) {
        const h = new Date(t).getHours();
        if (hoursMap[h] !== undefined) {
          hoursMap[h] += 1;
        }
      }
    });

    const data = [];
    for (let i = 11; i >= 0; i--) {
      let h = (currentHour - i + 24) % 24;
      const ampm = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 || 12;
      const recorded = hoursMap[h] || 0;
      data.push({
        time: `${h12} ${ampm}`,
        users: recorded,
        requests: recorded
      });
    }
    setChartData(data);
  };

  useEffect(() => {
    // Users count & list (Fetch all registered users for accurate statistics)
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setLiveUsersCount(snap.size);
      const u: any[] = [];
      snap.forEach(doc => u.push({ id: doc.id, ...doc.data() }));
      setUsersList(u);
    }, (err) => {
      console.warn("Failed to listen to users collection in SuperAdminDashboard:", err);
    });

    // Posts count & list
    const unsubPosts = onSnapshot(query(collection(db, 'posts'), orderBy('time', 'desc')), (snap) => {
      setLivePostsCount(snap.size);
      const p: any[] = [];
      snap.forEach(doc => p.push({ id: doc.id, ...doc.data() }));
      setPostsList(p);
    }, (err) => {
      console.warn("Failed to listen to posts collection in SuperAdminDashboard:", err);
    });

    // Security logs query
    let unsubLogs = () => {};
    try {
      unsubLogs = onSnapshot(query(collection(db, 'security_logs'), orderBy('time', 'desc'), limit(15)), (snap) => {
        const logs: any[] = [];
        snap.forEach(doc => {
          const d = doc.data();
          logs.push({
            id: doc.id,
            action: d.action || d.event || "System Audit Event",
            details: d.details || d.admin || d.userEmail || d.uid || "Automated Check",
            time: d.time || d.timestamp || Date.now(),
            level: d.level || "info",
            ...d
          });
        });
        setRecentLogs(logs);
      }, () => {
        onSnapshot(collection(db, 'security_logs'), (snap) => {
          const logs: any[] = [];
          snap.forEach(doc => {
            const d = doc.data();
            logs.push({
              id: doc.id,
              action: d.action || d.event || "System Audit Event",
              details: d.details || d.admin || d.userEmail || d.uid || "Automated Check",
              time: d.time || d.timestamp || Date.now(),
              level: d.level || "info",
              ...d
            });
          });
          logs.sort((a, b) => (b.time || 0) - (a.time || 0));
          setRecentLogs(logs.slice(0, 15));
        }, () => setRecentLogs([]));
      });
    } catch (e) {
      setRecentLogs([]);
    }

    // Visitors logs
    let unsubVisitors: any = () => {};
    const targetDb = analyticsDb || db;
    try {
      unsubVisitors = onSnapshot(query(collection(targetDb, 'visitor_logs'), orderBy('timestamp', 'desc'), limit(200)), (snap) => {
        const visitors: any[] = [];
        snap.forEach(doc => visitors.push({ id: doc.id, ...doc.data() }));
        setRecentVisitors(visitors);
        generateChartData(visitors);
      }, () => {
        onSnapshot(query(collection(targetDb, 'visitor_logs'), limit(200)), (snap) => {
          const visitors: any[] = [];
          snap.forEach(doc => visitors.push({ id: doc.id, ...doc.data() }));
          visitors.sort((a, b) => (b.timestamp || b.time || 0) - (a.timestamp || a.time || 0));
          setRecentVisitors(visitors);
          generateChartData(visitors);
        }, () => {
          setRecentVisitors([]);
          generateChartData([]);
        });
      });
    } catch (e) {
      setRecentVisitors([]);
    }

    return () => {
      unsubUsers();
      unsubPosts();
      if (unsubLogs) unsubLogs();
      if (unsubVisitors) unsubVisitors();
    };
  }, []);

  const navigateToTab = (id: string, filter: string = "all") => {
    try {
      sessionStorage.setItem("ev_admin_users_filter", filter === "online" ? "Online" : "All");
    } catch {}
    if (setActiveSubTab) {
      setActiveSubTab(id);
    } else {
      setLocalActiveTab(id);
    }
    setAdminUserRoleFilter(filter);
  };

  const handleUpdatePostStatus = async (post: any, newStatus: string) => {
    try {
      if (newStatus === 'private_support') {
        const res = await pushPostToSupportSystem(post, user);
        if (res.success) {
          setPostsList(prev => prev.map(p => p.id === post.id ? { ...p, status: 'private_support', trackingNumber: res.trackingNumber } : p));
          Swal.fire({
            icon: 'success',
            title: 'Pushed to Support System!',
            html: `
              <div class="text-left text-xs text-slate-600 space-y-2">
                <p>Post successfully transferred to Support System & Inquiries.</p>
                <div class="bg-indigo-50 border border-indigo-200 p-3 rounded-xl text-center my-2">
                  <span class="text-[10px] text-indigo-500 font-bold block uppercase tracking-wider">Unique Tracking Number</span>
                  <span class="text-lg font-mono font-black text-indigo-700 select-all block mt-0.5">#${res.trackingNumber}</span>
                </div>
                <p class="text-[11px] text-slate-500">Users can track the live status of their post or inquiry using this number.</p>
              </div>
            `,
            confirmButtonText: 'OK',
            confirmButtonColor: '#4f46e5'
          });
          if (addToast) addToast(`Pushed to Support System! Tracking: #${res.trackingNumber}`, "success");
        } else {
          if (addToast) addToast("Failed to push to Support System: " + res.error, "error");
        }
      } else {
        const isApproving = newStatus === 'published' || newStatus === 'Approved';
        const finalStatus = isApproving ? 'Approved' : newStatus === 'rejected' ? 'Rejected' : newStatus;

        await updateDoc(doc(db, 'posts', post.id), { 
          status: finalStatus, 
          verified: isApproving
        });
        setPostsList(prev => prev.map(p => p.id === post.id ? { 
          ...p, 
          status: finalStatus, 
          verified: isApproving
        } : p));

        if (isApproving) {
          if (addToast) addToast("Post Approved Successfully!", "success");

          const postAuthor = post.userName || post.author || "User";
          const title = post.title || post.content || "New Post";
          await addDoc(collection(db, "notifications"), {
            uid: "all",
            title: "📢 New Post Approved",
            message: `Post submitted by ${postAuthor} approved: ${title.substring(0, 50)}`,
            type: "post",
            read: false,
            readBy: [],
            time: Date.now(),
            postId: post.id,
            senderUid: user?.uid || ""
          }).catch(() => {});

          if (post.uid) {
            await addDoc(collection(db, "notifications"), {
              uid: post.uid,
              title: "🎉 Your Post Has Been Approved!",
              message: `Your submitted post '${title.substring(0, 40)}' has been approved by Admin and is now live.`,
              type: "post_approved",
              read: false,
              time: Date.now(),
              postId: post.id
            }).catch(() => {});
          }
        } else if (newStatus === 'rejected') {
          if (addToast) addToast("Post Rejected", "info");
          if (post.uid) {
            const title = post.title || post.content || "Post";
            await addDoc(collection(db, "notifications"), {
              uid: post.uid,
              title: "Post Rejected",
              message: `Your submitted post '${title.substring(0, 40)}' has been rejected by Admin.`,
              type: "post_rejected",
              read: false,
              time: Date.now(),
              postId: post.id
            }).catch(() => {});
          }
        } else {
          if (addToast) addToast(`Post status updated to ${finalStatus}`, "success");
        }

        notifyPostUpdate({
          action: isApproving ? 'approved' : newStatus === 'rejected' ? 'rejected' : 'updated',
          postTitle: post.title || 'Post Update',
          author: post.userName || post.author || 'User',
          category: post.category || 'General',
          postId: post.id,
          status: finalStatus
        }).catch(() => {});
      }
    } catch (e) {
      console.error(e);
      if (addToast) addToast("Failed to update post status", "error");
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      const res = await Swal.fire({
        title: "Delete Post?",
        text: "Are you sure you want to permanently delete this post? This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        confirmButtonText: "Yes, Delete",
        cancelButtonText: "Cancel"
      });
      if (!res.isConfirmed) return;

      await deleteDoc(doc(db, 'posts', postId));
      setPostsList(prev => prev.filter(p => p.id !== postId));
      if (addToast) addToast("Post Permanently Deleted!", "success");
      notifyPostUpdate({
        action: 'deleted',
        postTitle: 'Deleted Post',
        postId: postId,
        status: 'deleted'
      }).catch(() => {});
    } catch (e) {
      console.error(e);
      if (addToast) addToast("Failed to delete post", "error");
    }
  };

  const triggerBroadcast = async () => {
    if (!broadcastText.trim()) return;
    setIsBroadcasting(true);
    try {
      const now = Date.now();
      const adminDisplayName = user?.fullName || user?.name || 'Admin';

      await setDoc(doc(db, 'system_config', 'emergency_broadcast'), {
        message: broadcastText,
        active: true,
        timestamp: now,
        adminName: adminDisplayName
      });

      // Dispatch real-time notification to all logged in users
      await addDoc(collection(db, "notifications"), {
        uid: "all",
        title: "📢 Official Broadcast Alert",
        message: broadcastText,
        type: "broadcast",
        senderName: adminDisplayName,
        read: false,
        readBy: [],
        time: now
      }).catch(err => console.error("Failed to add broadcast notification document:", err));

      setBroadcastActive(true);
      if (addToast) addToast("Broadcast alert sent to all users!", "success");

      notifyEmergencyBroadcast({
        message: broadcastText,
        adminName: adminDisplayName
      }).catch(() => {});
      setBroadcastText('');
    } catch (e) {
      console.error(e);
      if (addToast) addToast("Failed to broadcast alert", "error");
    } finally {
      setIsBroadcasting(false);
    }
  };

  const exportToCSV = (data: any[], filename: string) => {
    if (!data.length) {
      if (addToast) addToast("No data available to export", "info");
      return;
    }
    const keys = Object.keys(data[0]);
    const csvContent = [
      keys.join(','),
      ...data.map(row => keys.map(k => `"${String(row[k] || '').replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (addToast) addToast(`Exported ${filename}.csv successfully`, "success");
  };

  const exportToJSON = (data: any[], filename: string) => {
    if (!data.length) {
      if (addToast) addToast("No data available to export", "info");
      return;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (addToast) addToast(`Exported ${filename}.json successfully`, "success");
  };

  // Helper to safely parse timestamp from Firestore objects, strings, or numbers
  const parseTimestampMs = (raw: any): number => {
    if (!raw) return 0;
    if (typeof raw === 'number') return raw > 1e12 ? raw : raw * 1000;
    if (typeof raw === 'object' && raw !== null) {
      if (typeof raw.toMillis === 'function') return raw.toMillis();
      if (typeof raw.seconds === 'number') return raw.seconds * 1000;
    }
    const parsed = Date.parse(raw);
    if (!isNaN(parsed)) return parsed;
    return 0;
  };

  // Helper to determine if a user is currently active/online
  const isUserOnline = (u: any) => {
    if (!u) return false;
    if (u.isDeleted || u.banned) return false;
    if (user?.uid && (u.id === user.uid || u.uid === user.uid)) return true;
    
    const now = Date.now();
    // 5-minute window for active session
    const ACTIVE_WINDOW_MS = 5 * 60 * 1000;
    
    const lastActiveMs = parseTimestampMs(u.lastActive || u.lastSeen || u.updatedAt || u.registeredAt || u.createdAt || u.time);

    if (u.isOnline === true || u.status === 'online') {
      // Still verify if the online status is recent (within 15 mins)
      if (lastActiveMs > 0 && (now - lastActiveMs < 15 * 60 * 1000)) return true;
    }
    
    if (lastActiveMs > 0 && (now - lastActiveMs < ACTIVE_WINDOW_MS)) return true;
    if (recentVisitors.some(v => (v.uid === u.id || (u.email && (v.email || '').toLowerCase() === (u.email || '').toLowerCase())) && (now - (v.timestamp || v.time || 0) < ACTIVE_WINDOW_MS))) return true;

    return false;
  };

  // Calculated Metrics: Active Users strictly represents currently active / online users
  const onlineUsersList = usersList.filter(isUserOnline);
  const activeUsersCount = onlineUsersList.length;
  const pendingPostsCount = postsList.filter(p => (p.status || '').toLowerCase() === 'pending').length;
  const publishedPostsCount = postsList.filter(p => !p.status || p.status.toLowerCase() === 'published' || p.status.toLowerCase() === 'approved' || p.status.toLowerCase() === 'active').length;
  const rejectedPostsCount = postsList.filter(p => (p.status || '').toLowerCase() === 'rejected').length;
  const unreadInboxCount = inboxMessages.filter(m => !m.read && !m.isRead).length;
  const openSupportCount = supportTickets.filter(t => t.status !== 'closed' && t.status !== 'resolved').length;
  const reportsCount = reportsList.filter(r => r.status !== 'resolved' && r.status !== 'closed').length;

  // Daily Post Creation Trends by Category for the last 7 days
  const postCategoryTrendData = React.useMemo(() => {
    const today = new Date();
    const daysMap: { [key: string]: { date: string; dateKey: string; total: number; [cat: string]: any } } = {};
    const categoriesFound = new Set<string>();

    const dateKeys: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateKey = `${yyyy}-${mm}-${dd}`;
      const dateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      dateKeys.push(dateKey);
      daysMap[dateKey] = { date: dateLabel, dateKey, total: 0 };
    }

    postsList.forEach((post) => {
      if (!post) return;
      const rawTime = post.time || post.timestamp || post.createdAt;
      if (!rawTime) return;

      const pDate = new Date(typeof rawTime === 'number' ? rawTime : typeof rawTime === 'string' ? rawTime : Date.now());
      if (isNaN(pDate.getTime())) return;

      const yyyy = pDate.getFullYear();
      const mm = String(pDate.getMonth() + 1).padStart(2, '0');
      const dd = String(pDate.getDate()).padStart(2, '0');
      const pDateKey = `${yyyy}-${mm}-${dd}`;

      if (daysMap[pDateKey]) {
        const cat = (post.category || post.type || 'General').trim() || 'General';
        categoriesFound.add(cat);
        daysMap[pDateKey][cat] = (daysMap[pDateKey][cat] || 0) + 1;
        daysMap[pDateKey].total = (daysMap[pDateKey].total || 0) + 1;
      }
    });

    const categories = Array.from(categoriesFound);
    if (categories.length === 0) categories.push('General');

    const data = dateKeys.map((k) => {
      const row = { ...daysMap[k] };
      categories.forEach((c) => {
        if (row[c] === undefined) row[c] = 0;
      });
      return row;
    });

    return { data, categories };
  }, [postsList]);

  const effectiveTab = localActiveTab;

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden text-left">
      {/* Route to specific sub-tool or default to Analytics Hub Overview */}
      {effectiveTab === "cms" ? (
        <VisualCMS />
      ) : effectiveTab === "dynamic_control" ? (
        <DynamicSiteControlHub
          user={user}
          siteConfig={siteConfig}
          setSiteConfig={setSiteConfig}
          addToast={addToast}
        />
      ) : effectiveTab === "live_websites" ? (
        <LiveWebsitesManager user={user} addToast={addToast} />
      ) : effectiveTab === "moderation" ? (
        <TechCommunityModeration />
      ) : effectiveTab === "broadcast" ? (
        <EmergencyBroadcast />
      ) : effectiveTab === "admin_inbox" ? (
        <AdminInbox user={user} />
      ) : effectiveTab === "chat_mgmt" ? (
        <UserChatManagement users={usersList} />
      ) : effectiveTab === "db_backup" ? (
        <DatabaseBackupHub />
      ) : effectiveTab === "ci_cd" ? (
        <DeploymentTerminal />
      ) : effectiveTab === "ai_copilot" ? (
        <AIContentCopilot />
      ) : effectiveTab === "adsense" ? (
        <RevenueAnalyticsHub />
      ) : effectiveTab === "seo" ? (
        <SitemapSeoGenerator />
      ) : effectiveTab === "theme" ? (
        <ThemeCssInjector />
      ) : effectiveTab === "newsletter" ? (
        <NewsletterRssDistributor />
      ) : effectiveTab === "ai_seo" ? (
        <AiSeoOptimizer />
      ) : effectiveTab === "ssl" ? (
        <SslUptimeWatchdog />
      ) : effectiveTab === "localization" ? (
        <LocalizationManager />
      ) : effectiveTab === "exe_release" ? (
        <ExeDeploymentManager />
      ) : effectiveTab === "ubd_monitoring" ? (
        <UBDMonitoringSection addToast={addToast} />
      ) : effectiveTab === "exe_broadcast" ? (
        <EmergencyBroadcast />
      ) : effectiveTab === "health" ? (
        <LiveSystemHealthCenter />
      ) : effectiveTab === "ddos" ? (
        <DDoSProtection />
      ) : effectiveTab === "cdn" ? (
        <CacheControl />
      ) : effectiveTab === "errors" ? (
        <SystemErrorCenter />
      ) : effectiveTab === "visitor_logs" ? (
        <PublicVisitorLogs />
      ) : effectiveTab === "storage" || effectiveTab === "cloud_storage" ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 p-2 bg-white rounded-2xl border border-slate-200/80 w-fit shadow-xs">
            <span className="text-xs font-bold text-slate-500 px-2">Storage Engine:</span>
            {(['cloudflare', 'supabase', 'firebase'] as const).map((p) => (
              <button
                key={p}
                onClick={() => handleStorageChange(p)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  adminStorageProvider === p 
                    ? 'bg-indigo-600 text-white shadow-sm' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {p === 'cloudflare' ? 'Cloudflare R2' : p === 'supabase' ? 'Supabase Storage' : 'Firebase Storage'}
              </button>
            ))}
          </div>
          <CloudStorageManager storageConfig={adminStorageProvider} />
        </div>
      ) : effectiveTab === "google_auth_report" || effectiveTab === "google_auth_diagnostics" ? (
        <GoogleAuthDiagnosticsReport />
      ) : effectiveTab === "youtube_tutorials" || effectiveTab === "tool_tutorials" || effectiveTab === "tutorials" ? (
        <YouTubeTutorialsAdmin />
      ) : effectiveTab === "security" || effectiveTab === "logs" ? (
        <SecurityLogsSection />
      ) : effectiveTab === "support" ? (
        <SupportCenter currentUser={user} addToast={addToast} />
      ) : effectiveTab === "admin_software_hub" ? (
        <AdminSoftwareHub user={user} addToast={addToast as any} />
      ) : effectiveTab === "roles" || effectiveTab === "staff_management" || effectiveTab === "users" ? (
        <RolesAndPermissionsControl currentUser={user} addToast={addToast} initialRoleFilter={adminUserRoleFilter} />
      ) : effectiveTab === "notifications" ? (
        <SystemNotificationsManager currentUser={user} addToast={addToast} />
      ) : (
        /* UNIFIED OVERVIEW & ANALYTICS HUB DASHBOARD */
        <div className="space-y-6 pb-12">
          {/* Telugu Admin Welcome Banner */}
          <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 text-white relative overflow-hidden shadow-xl">
            <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-blue-500/20 rounded-full blur-[50px]"></div>
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 bg-white/10 text-blue-200 rounded-full border border-white/10 mb-2 inline-block">
                  Live Dynamic Control Hub
                </span>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  <ShieldCheck className="text-emerald-400" size={26} /> E-Vedhika Super Admin Dashboard
                </h2>
                <p className="text-xs text-slate-300 font-medium mt-1">
                  Centralized real-time panel for Site Flags, Posts, Live Visitors, Tickets &amp; Portal Control.
                </p>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-xs font-black border border-white/20 transition-all flex items-center gap-2 cursor-pointer"
                  title="Search Admin Modules (Ctrl+K)"
                >
                  <Search size={14} /> Search (Ctrl+K)
                </button>
                <button
                  onClick={() => navigateToTab("dynamic_control")}
                  className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-2xl text-xs font-black shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Sliders size={14} /> Dynamic Site Controls
                </button>
                <button
                  onClick={() => navigateToTab("moderation")}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-black shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Clock size={14} /> Pending Posts ({pendingPostsCount})
                </button>
                <button
                  onClick={() => navigateToTab("support")}
                  className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-xs font-black border border-white/20 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <LifeBuoy size={14} /> Support Tickets ({openSupportCount})
                </button>
                {onOpenSupportChat && (
                  <button
                    onClick={onOpenSupportChat}
                    className={`px-4 py-2.5 rounded-2xl text-xs font-black border transition-all flex items-center gap-2 cursor-pointer ${
                      supportChatUnreadCount > 0
                        ? "bg-rose-600 hover:bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-600/30 animate-pulse"
                        : "bg-white/10 hover:bg-white/20 text-white border-white/20"
                    }`}
                  >
                    <MessageCircle size={14} /> Support Chat ({supportChatUnreadCount})
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 10 High-Precision Live System Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {[
              { label: "Total Users", val: liveUsersCount, trend: "Registered", color: "from-blue-600 to-cyan-500", icon: Users, tab: "users", filter: "all" },
              { 
                label: "Active Users", 
                subLabel: "Currently Online",
                val: activeUsersCount, 
                trend: "Live Online", 
                isOnlineCard: true, 
                color: "from-emerald-600 to-teal-500", 
                icon: UserCheck, 
                tab: "users",
                filter: "online"
              },
              { label: "Total Posts", val: livePostsCount, trend: "Community", color: "from-indigo-600 to-purple-600", icon: FileText, tab: "reports" },
              { label: "Pending Submissions", val: pendingPostsCount, trend: "Action Needed", color: "from-amber-500 to-orange-500", icon: Clock, tab: "moderation" },
              { label: "Published Posts", val: publishedPostsCount, trend: "Live Wall", color: "from-emerald-500 to-teal-600", icon: CheckSquare, tab: "reports" },
              { label: "Rejected Posts", val: rejectedPostsCount, trend: "Filtered", color: "from-rose-500 to-red-600", icon: X, tab: "reports" },
              { label: "Unread Admin Inbox", val: unreadInboxCount, trend: "Inquiries", color: "from-violet-600 to-purple-600", icon: Inbox, tab: "admin_inbox" },
              { label: "Open Support", val: openSupportCount, trend: "Pending Help", color: "from-sky-500 to-blue-600", icon: MessageCircle, tab: "support" },
              { label: "Citizen Reports", val: reportsCount, trend: "Grievances", color: "from-rose-600 to-pink-600", icon: AlertTriangle, tab: "reports" },
              { label: "System Health", val: "100%", trend: "Optimal", color: "from-slate-800 to-slate-900", icon: HeartPulse, tab: "health" },
            ].map((stat: any, i) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={i} 
                  onClick={() => navigateToTab(stat.tab, stat.filter || "all")} 
                  className={`relative overflow-hidden p-4 bg-white rounded-3xl border shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group ${
                    stat.isOnlineCard ? 'border-emerald-200 ring-1 ring-emerald-500/20' : 'border-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`p-2 rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-xs`}>
                      <Icon size={16} />
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                      stat.isOnlineCard 
                        ? 'text-emerald-700 bg-emerald-50 border-emerald-200' 
                        : 'text-slate-500 bg-slate-50 border-slate-100'
                    }`}>
                      {stat.isOnlineCard && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      )}
                      {stat.trend}
                    </span>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-0.5">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 truncate">{stat.label}</p>
                      {stat.subLabel && (
                        <span className="text-[9px] font-bold text-emerald-600">{stat.subLabel}</span>
                      )}
                    </div>
                    <p className="text-2xl font-black text-slate-900 tracking-tight flex items-baseline gap-1.5">
                      {stat.val}
                      {stat.isOnlineCard && (
                        <span className="text-[10px] font-bold text-slate-400">/ {usersList.length}</span>
                      )}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Real-time Analytics Chart & Power Modules */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Interactive Traffic Chart */}
            <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.04)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                  <div>
                    <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                      <Activity size={18} className="text-blue-600" /> Hourly Activity & Engagement
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">Real-time user actions, page loads, and API requests</p>
                  </div>
                  <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/60 text-[10px] font-black uppercase">
                    {(["today", "7days", "30days"] as const).map((r) => (
                      <button
                        key={r}
                        onClick={() => setTimeRange(r)}
                        className={`px-3 py-1 rounded-lg transition-all ${
                          timeRange === r ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {r === 'today' ? 'Today' : r === '7days' ? '7 Days' : '30 Days'}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="h-[240px] w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData.length ? chartData : [{time:'12 AM',users:1,requests:3}]} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorEngagement" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0B3D91" stopOpacity={0.35}/>
                          <stop offset="95%" stopColor="#0B3D91" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748B', fontWeight: 600 }} dy={5} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748B', fontWeight: 600 }} />
                      <RechartsTooltip 
                        contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)' }}
                      />
                      <Area type="monotone" dataKey="users" name="Active Actions" stroke="#0B3D91" strokeWidth={2.5} fillOpacity={1} fill="url(#colorEngagement)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Server Health Status Bar */}
              <div className="grid grid-cols-3 gap-3 pt-4 mt-4 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Cpu size={14} className="text-blue-500" />
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block">Live CPU Load</span>
                    <span className="text-xs font-black text-slate-800">{cpuLoad}% Live</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <HardDrive size={14} className="text-indigo-500" />
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block">Server Memory (RSS)</span>
                    <span className="text-xs font-black text-slate-800">{memoryUsage} GB Used</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Wifi size={14} className="text-emerald-500" />
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block">Uptime / Ping</span>
                    <span className="text-xs font-black text-emerald-700">{serverUptime} ({networkPing}ms)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Access Power Modules (Customizable Pins) */}
            <div className="bg-slate-900 rounded-3xl p-6 text-white relative overflow-hidden shadow-xl shadow-slate-900/10 flex flex-col justify-between">
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/20 rounded-full blur-[35px]"></div>
              
              <div>
                <div className="mb-4 flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-black flex items-center gap-2 mb-0.5">
                      <Zap size={18} className="text-amber-400" /> Quick Operations
                    </h3>
                    <p className="text-xs text-slate-400 font-medium">Pin or customize your top shortcuts</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCustomizeOpsMode((v) => !v)}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-black border cursor-pointer transition-all ${
                      customizeOpsMode
                        ? "bg-amber-400 text-slate-950 border-amber-300"
                        : "bg-white/10 text-slate-200 border-white/15 hover:bg-white/20"
                    }`}
                  >
                    {customizeOpsMode ? "Done Pinning" : "Customize Pins"}
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-2.5 mb-4">
                  {[
                    { l: "Dynamic Controls", i: "dynamic_control", icon: Sliders, color: "text-cyan-400", bg: "bg-cyan-400/10" },
                    { l: "Online Portal", i: "admin_online_portal", icon: Globe, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                    { l: "User Directory", i: "users", icon: Users, color: "text-blue-400", bg: "bg-blue-400/10" },
                    { l: "Content CMS", i: "cms", icon: LayoutDashboard, color: "text-purple-400", bg: "bg-purple-400/10" },
                    { l: tx(isEn, "Live Websites", "లైవ్ వెబ్సైట్లు"), i: "live_websites", icon: Globe, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                    { l: "Moderation Queue", i: "moderation", icon: Bot, color: "text-amber-400", bg: "bg-amber-400/10" },
                    { l: "Emergency Broadcast", i: "broadcast", icon: Megaphone, color: "text-emerald-400", bg: "bg-emerald-400/10" },
                    { l: "Database Backups", i: "db_backup", icon: Database, color: "text-cyan-400", bg: "bg-cyan-400/10" },
                    { l: "Software Hub & Files", i: "admin_software_hub", icon: HardDrive, color: "text-indigo-400", bg: "bg-indigo-400/10" },
                    { l: tx(isEn, "YouTube Tutorials", "యూట్యూబ్ ట్యుటోరియల్స్"), i: "youtube_tutorials", icon: Youtube, color: "text-red-400", bg: "bg-red-400/10" },
                    { l: "Security & Audit", i: "security", icon: ShieldAlert, color: "text-pink-400", bg: "bg-pink-400/10" },
                    { l: "Broadcast Welcome DM", i: "broadcast_dm", icon: MessageCircle, color: "text-rose-400", bg: "bg-rose-400/10", action: () => { if (onBroadcastWelcomeDM) onBroadcastWelcomeDM(); handleRunWelcomeBroadcast(); } },
                  ]
                    .filter((btn) => customizeOpsMode || pinnedOps.includes(btn.i))
                    .map((btn) => {
                      const isPinned = pinnedOps.includes(btn.i);
                      return (
                        <div key={btn.i} className="relative">
                          <button 
                            type="button"
                            onClick={() => customizeOpsMode ? togglePinOp(btn.i) : (btn.action ? btn.action() : navigateToTab(btn.i))}
                            className={`w-full p-3 border rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all text-left group cursor-pointer active:scale-95 ${
                              customizeOpsMode && isPinned
                                ? "bg-amber-400/15 border-amber-400/60"
                                : "bg-white/5 hover:bg-white/10 border-white/10"
                            }`}
                          >
                            <div className={`p-1.5 rounded-xl ${btn.bg} ${btn.color} group-hover:scale-105 transition-transform`}>
                              <btn.icon size={16} />
                            </div>
                            <span className="text-[10px] font-bold text-slate-300 text-center leading-tight">{btn.l}</span>
                          </button>
                          {customizeOpsMode && (
                            <span className={`absolute top-1.5 right-1.5 p-0.5 rounded-md ${isPinned ? "text-amber-300" : "text-slate-500"}`}>
                              <Star size={11} fill={isPinned ? "currentColor" : "none"} />
                            </span>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
              
              <button 
                onClick={() => navigateToTab("settings")} 
                className="w-full py-2.5 bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 backdrop-blur-md"
              >
                <Settings size={14} /> Open System Settings
              </button>
            </div>
          </div>

          {/* Daily Post Creation Trends by Category (Last 7 Days) */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                  <BarChart2 size={20} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    Daily Post Creation Trends by Category
                    <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                      Last 7 Days
                    </span>
                  </h3>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">
                    Breakdown of newly created community posts, news, GOs & updates by category
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-1.5 rounded-2xl border border-slate-200/80 text-xs font-bold text-slate-700">
                <FileText size={14} className="text-indigo-600" />
                <span>
                  Total 7-Day Posts:{" "}
                  <strong className="text-indigo-700 font-mono text-sm">
                    {postCategoryTrendData.data.reduce((acc, curr) => acc + (curr.total || 0), 0)}
                  </strong>
                </span>
              </div>
            </div>

            <div className="h-[280px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={postCategoryTrendData.data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fill: '#64748B', fontWeight: 700 }} 
                    dy={5} 
                  />
                  <YAxis 
                    allowDecimals={false} 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fill: '#64748B', fontWeight: 600 }} 
                  />
                  <RechartsTooltip 
                    contentStyle={{ 
                      borderRadius: '16px', 
                      border: '1px solid #e2e8f0', 
                      fontSize: '12px', 
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                      backgroundColor: '#ffffff'
                    }}
                    cursor={{ fill: 'rgba(241, 245, 249, 0.6)' }}
                  />
                  <Legend 
                    wrapperStyle={{ paddingTop: '10px', fontSize: '11px', fontWeight: 700 }} 
                  />
                  {postCategoryTrendData.categories.map((cat, idx) => {
                    const colors = [
                      "#4f46e5", // Indigo
                      "#06b6d4", // Cyan
                      "#10b981", // Emerald
                      "#f59e0b", // Amber
                      "#8b5cf6", // Purple
                      "#ec4899", // Pink
                      "#3b82f6", // Blue
                      "#64748b", // Slate
                    ];
                    return (
                      <Bar 
                        key={cat} 
                        dataKey={cat} 
                        name={cat} 
                        fill={colors[idx % colors.length]} 
                        radius={[6, 6, 0, 0]} 
                        maxBarSize={36} 
                      />
                    );
                  })}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Live Action Queue: 1-Click Pending Posts & Open Support Tickets */}
          {(pendingPostsCount > 0 || openSupportCount > 0) && (
            <div className="bg-white rounded-3xl border border-amber-200/80 overflow-hidden shadow-xs">
              <div className="p-5 border-b border-amber-100 bg-amber-50/50 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-amber-100 text-amber-700 border border-amber-200">
                    <Clock size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">
                      ⏳ Live Pending Action Queue ({pendingPostsCount} Posts • {openSupportCount} Tickets)
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      {tx(isEn, "Take instant action on pending posts and open support tickets without leaving this dashboard.", "వేరే పేజీలోకి వెళ్ళకుండానే పెండింగ్ పోస్ట్‌లు / టికెట్లపై తక్షణ చర్య తీసుకోండి")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigateToTab("reports")}
                    className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    All Posts Queue
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToTab("support")}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black cursor-pointer"
                  >
                    Open Support Desk
                  </button>
                </div>
              </div>
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                {postsList
                  .filter((p) => (p.status || "").toLowerCase() === "pending")
                  .slice(0, 4)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-black uppercase">
                          Pending Post
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">
                          {p.title || p.subject || "Untitled Submission"}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {p.userName || p.author || "User"} • {p.category || "General"}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleUpdatePostStatus(p.id, "published")}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black flex items-center gap-1 cursor-pointer"
                        >
                          <Check size={12} /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdatePostStatus(p.id, "rejected")}
                          className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-black flex items-center gap-1 cursor-pointer"
                        >
                          <X size={12} /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                {supportTickets
                  .filter((t) => t.status !== "closed" && t.status !== "resolved")
                  .slice(0, 4)
                  .map((t) => (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-2xl border border-sky-200 bg-sky-50/40 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 text-[9px] font-black uppercase">
                          Open Support Ticket
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">
                          {t.subject || t.title || t.message || "Support Inquiry"}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {t.userName || t.email || "User"}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateToTab("support")}
                        className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-black shrink-0 cursor-pointer"
                      >
                        Reply &rarr;
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Live Active & Online Users Panel */}
          <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                  <UserCheck size={20} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    Currently Active Users
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-200">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      {activeUsersCount} Online
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">Live list of active users currently online in the portal</p>
                </div>
              </div>
              <button 
                onClick={() => navigateToTab("users", "online")}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 w-fit cursor-pointer"
              >
                Online Users Panel <ArrowRight size={13} />
              </button>
            </div>

            <div className="p-5">
              {onlineUsersList.length === 0 ? (
                <div className="py-8 text-center text-slate-400">
                  <UserCheck size={36} className="mx-auto text-slate-300 mb-2" />
                  <p className="text-xs font-semibold text-slate-600">No users currently online.</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Members will appear here in real-time when they enter the portal.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {onlineUsersList.map((u: any) => {
                    const fullName = u.fullName || u.name || u.displayName || u.username || (u.email ? u.email.split('@')[0] : "User");
                    const role = (u.role || "Citizen").toLowerCase();
                    const isDev = (u.email || "").toLowerCase() === "rakeshkumardhawan123@gmail.com";
                    const displayRole = isDev ? "Super Admin" : role === "admin" ? "Admin" : role === "editor" ? "Editor" : role === "moderator" ? "Moderator" : "Citizen";
                    const isSelf = user?.uid && (u.id === user.uid || u.uid === user.uid);

                    return (
                      <div 
                        key={u.id}
                        className="p-3.5 rounded-2xl bg-slate-50/80 hover:bg-emerald-50/40 border border-slate-200/80 hover:border-emerald-200 transition-all flex items-center justify-between gap-3 group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 border border-emerald-200 text-emerald-800 font-black text-xs flex items-center justify-center shrink-0">
                            {u.photoURL || u.avatar ? (
                              <img src={u.photoURL || u.avatar} alt={fullName} className="w-full h-full object-cover rounded-xl" />
                            ) : (
                              (fullName[0] || "U").toUpperCase()
                            )}
                            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="text-xs font-black text-slate-900 truncate">{fullName}</p>
                              {isSelf && (
                                <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-100">
                                  You
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-500 truncate">{u.email || u.mobile || "No Contact"}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-white text-slate-600 border border-slate-200">
                                {displayRole}
                              </span>
                              {u.district && (
                                <span className="text-[9px] text-slate-400 truncate">
                                  • {u.district}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 flex flex-col items-end gap-1">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            Online
                          </span>
                          <span className="text-[9px] font-semibold text-slate-400">
                            {isSelf ? "Live" : u.lastActive ? `${Math.max(1, Math.round((Date.now() - Number(u.lastActive)) / 1000))}s ago` : "Live"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Pending Submissions & Moderation Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <FileText size={18} className="text-blue-600" /> Recent Submissions & Posts Queue
                </h3>
                <p className="text-xs text-slate-500 font-medium">Review community posts, pending submissions, and recent citizen publications</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Filter posts..."
                  value={postSearchQuery}
                  onChange={(e) => setPostSearchQuery(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button 
                  onClick={() => navigateToTab("reports")}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1"
                >
                  View All <ArrowRight size={12} />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto w-full">
              <table className="w-full min-w-[640px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-black uppercase tracking-wider text-slate-500">
                    <th className="p-3.5">Post Content / Subject</th>
                    <th className="p-3.5">Author</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Moderation Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {postsList.filter(p => (p.title || p.content || "").toLowerCase().includes(postSearchQuery.toLowerCase())).slice(0, 50).length > 0 ? (
                    postsList.filter(p => (p.title || p.content || "").toLowerCase().includes(postSearchQuery.toLowerCase())).slice(0, 50).map((p: any, i: number) => (
                      <tr key={p.id || i} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3.5 font-bold text-slate-900 max-w-xs">
                          <p className="truncate font-black">{p.title || p.subject || "Untitled Post"}</p>
                          <p className="text-[10px] text-slate-500 truncate font-normal">{p.content || p.description || ""}</p>
                        </td>
                        <td className="p-3.5 text-slate-600 font-medium">{p.authorName || p.author || 'Citizen'}</td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md text-[10px] font-black uppercase">
                            {p.category || 'General'}
                          </span>
                        </td>
                        <td className="p-3.5">
                          {p.status === 'private_support' ? (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-purple-50 text-purple-700 border border-purple-200">
                              Support: #{p.trackingNumber || 'Active'}
                            </span>
                          ) : (
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                              p.status === 'published' || p.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                              p.status === 'rejected' || p.status === 'Rejected' ? 'bg-amber-50 text-amber-700' :
                              'bg-slate-100 text-slate-700'
                            }`}>
                              {p.status || 'pending'}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                          {p.status === 'pending' && (
                            <>
                              {/* Only allow Approve/Reject for non-admin posts and non-complaints */}
                              {!p.isAdminPost && p.submissionType !== 'complaint' && (
                                <>
                                  <button
                                    onClick={() => handleUpdatePostStatus(p, 'Approved')}
                                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-black transition-colors cursor-pointer"
                                    title="Approve and Publish Post"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => handleUpdatePostStatus(p, 'rejected')}
                                    className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-[10px] font-black transition-colors cursor-pointer"
                                    title="Reject Post"
                                  >
                                    Reject
                                  </button>
                                </>
                              )}
                              
                              {/* For Complaints, ALWAYS show push to support and NO approve/reject */}
                              {p.submissionType === 'complaint' && (
                                <button
                                  onClick={() => handleUpdatePostStatus(p, 'private_support')}
                                  className="px-2.5 py-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg text-[10px] font-black transition-all inline-flex items-center gap-1 shadow-xs cursor-pointer"
                                  title="Push to Support System"
                                >
                                  <LifeBuoy size={11} /> Push to Support
                                </button>
                              )}
                              
                              {/* For Admin posts that are somehow pending, just allow publishing or editing */}
                              {p.isAdminPost && (
                                <button
                                  onClick={() => handleUpdatePostStatus(p, 'Approved')}
                                  className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[10px] font-black transition-colors cursor-pointer"
                                  title="Auto-Approve Admin Post"
                                >
                                  Publish Now
                                </button>
                              )}
                            </>
                          )}
                          {p.status === 'private_support' && (
                            <>
                              <button
                                onClick={() => handleUpdatePostStatus(p, 'Approved')}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-black transition-colors cursor-pointer"
                                title="Publish Back to Feed"
                              >
                                Publish
                              </button>
                              <button
                                onClick={() => navigateToTab('support')}
                                className="px-2.5 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-[10px] font-black transition-colors inline-flex items-center gap-1 cursor-pointer"
                              >
                                <LifeBuoy size={11} /> Support Center
                              </button>
                            </>
                          )}
                          {onEditPost && (
                            <button
                              onClick={() => onEditPost(p)}
                              className="px-2.5 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-[10px] font-black transition-colors inline-flex items-center gap-1 cursor-pointer"
                              title="Edit Post"
                            >
                              <Edit3 size={11} /> Edit
                            </button>
                          )}
                          <button
                            onClick={() => handleDeletePost(p.id)}
                            className="px-2.5 py-1 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg text-[10px] font-black transition-colors cursor-pointer"
                            title="Delete Post"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400">
                        No submissions currently awaiting moderation.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Data Export & Backup Center */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Download size={18} className="text-indigo-600" /> Data Export Center (CSV / JSON)
            </h3>
            <p className="text-xs text-slate-500 font-medium">Export current portal datasets for reporting, compliance, and auditing</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div className="p-4 bg-slate-50 border border-slate-200/70 rounded-2xl flex flex-col justify-between">
                <div>
                  <p className="text-xs font-black text-slate-800 mb-0.5">Users & Accounts Archive</p>
                  <p className="text-[10px] text-slate-500 mb-3">Export all registered citizen & official accounts.</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => exportToCSV(usersList, "users_backup")} className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black transition-all">CSV</button>
                  <button onClick={() => exportToJSON(usersList, "users_backup")} className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-black transition-all">JSON</button>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200/70 rounded-2xl flex flex-col justify-between">
                <div>
                  <p className="text-xs font-black text-slate-800 mb-0.5">Posts & Grievances Archive</p>
                  <p className="text-[10px] text-slate-500 mb-3">Export community posts, updates and reports.</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => exportToCSV(postsList, "posts_backup")} className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black transition-all">CSV</button>
                  <button onClick={() => exportToJSON(postsList, "posts_backup")} className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-black transition-all">JSON</button>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200/70 rounded-2xl flex flex-col justify-between">
                <div>
                  <p className="text-xs font-black text-slate-800 mb-0.5">Visitor Analytics & Logs</p>
                  <p className="text-[10px] text-slate-500 mb-3">Export system telemetry and security audit logs.</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => exportToCSV(recentVisitors, "visitors_backup")} className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black transition-all">CSV</button>
                  <button onClick={() => exportToJSON(recentVisitors, "visitors_backup")} className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-black transition-all">JSON</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Welcome Message Delivery Report Modal */}
      {showWelcomeReportModal && (
        <div className="fixed inset-0 z-[10000] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-5 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-white/10 text-emerald-400 border border-white/10">
                  <MessageCircle size={22} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-2">
                    {tx(isEn, "Welcome Message Delivery Report", "💬 వెల్కమ్ మెసేజ్ డెలివరీ రిపోర్ట్ (Welcome Message Delivery Report)")}
                  </h3>
                  <p className="text-xs text-blue-200 font-medium">
                    {tx(isEn, "Broadcast delivery results & status across all registered users", "నమోదిత యూజర్లందరికీ స్వాగత సందేశం విడుదల ఫలితాలు & డెలివరీ స్టేటస్")}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowWelcomeReportModal(false)}
                className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto custom-scrollbar flex-1 space-y-5">
              {welcomeReportLoading ? (
                <div className="py-16 text-center space-y-3">
                  <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-sm font-bold text-slate-800">{tx(isEn, "Processing welcome messages for all users...", "యూజర్లందరికీ వెల్కమ్ మెసేజ్ ప్రాసెస్ చేయబడుతోంది...")}</p>
                  <p className="text-xs text-slate-500">{tx(isEn, "Checking Firestore chat threads and dispatching notifications.", "Firestore చాట్ డొక్యుమెంట్స్ & నోటిఫికేషన్లు తనిఖీ చేసి పంపబడుతున్నాయి.")}</p>
                </div>
              ) : welcomeReportData ? (
                <>
                  {/* Summary Metric Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-center">
                      <p className="text-[10px] font-black uppercase text-slate-500 tracking-wider">{tx(isEn, "Total Users", "మొత్తం యూజర్లు")}</p>
                      <p className="text-2xl font-black text-slate-900 mt-1">{welcomeReportData.totalUsers || 0}</p>
                    </div>
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-center">
                      <p className="text-[10px] font-black uppercase text-emerald-700 tracking-wider">{tx(isEn, "Newly Delivered", "ఇప్పుడే పంపినవి")}</p>
                      <p className="text-2xl font-black text-emerald-800 mt-1">+{welcomeReportData.deliveredCount || 0}</p>
                    </div>
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl text-center">
                      <p className="text-[10px] font-black uppercase text-blue-700 tracking-wider">{tx(isEn, "Previously Sent", "గతంలో పంపినవి")}</p>
                      <p className="text-2xl font-black text-blue-800 mt-1">{welcomeReportData.alreadyHadCount || 0}</p>
                    </div>
                    <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-center">
                      <p className="text-[10px] font-black uppercase text-rose-700 tracking-wider">{tx(isEn, "Failed", "విఫలమైనవి")}</p>
                      <p className="text-2xl font-black text-rose-800 mt-1">{welcomeReportData.failedCount || 0}</p>
                    </div>
                  </div>

                  {/* Filter & Search Bar */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
                    <div className="flex bg-white p-1 rounded-xl border border-slate-200 text-[10px] font-black uppercase w-full sm:w-auto">
                      {(['all', 'delivered', 'already_received', 'failed'] as const).map(f => (
                        <button
                          key={f}
                          onClick={() => setWelcomeFilter(f)}
                          className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                            welcomeFilter === f ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {f === 'all' ? tx(isEn, 'All', 'అన్నీ (All)') : f === 'delivered' ? tx(isEn, 'Delivered', 'కొత్తవి (Delivered)') : f === 'already_received' ? tx(isEn, 'Previously Sent', 'గతంలో పంపినవి') : tx(isEn, 'Failed', 'విఫలమైనవి')}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search by name, district..."
                        value={welcomeSearch}
                        onChange={e => setWelcomeSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Detailed Log Table */}
                  <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                    <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-slate-100 sticky top-0 font-black uppercase text-[10px] text-slate-600 border-b border-slate-200">
                          <tr>
                            <th className="p-3">#</th>
                            <th className="p-3">{tx(isEn, "Name", "యూజర్ పేరు (Name)")}</th>
                            <th className="p-3">{tx(isEn, "Username / Email", "యూజర్‌నేమ్ / ఈమెయిల్")}</th>
                            <th className="p-3">{tx(isEn, "District", "జిల్లా (District)")}</th>
                            <th className="p-3">{tx(isEn, "Delivery Status", "డెలివరీ స్టేటస్")}</th>
                            <th className="p-3 text-right">{tx(isEn, "Time", "సమయం")}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {(welcomeReportData.deliveryLog || [])
                            .filter((log: any) => {
                              if (welcomeFilter !== 'all' && log.status !== welcomeFilter) return false;
                              if (!welcomeSearch) return true;
                              const q = welcomeSearch.toLowerCase();
                              return (
                                (log.name || '').toLowerCase().includes(q) ||
                                (log.username || '').toLowerCase().includes(q) ||
                                (log.email || '').toLowerCase().includes(q) ||
                                (log.district || '').toLowerCase().includes(q)
                              );
                            })
                            .map((log: any, idx: number) => (
                              <tr key={log.uid || idx} className="hover:bg-slate-50 transition-colors">
                                <td className="p-3 text-slate-400 font-mono text-[10px]">{idx + 1}</td>
                                <td className="p-3 font-bold text-slate-800">{log.name || 'User'}</td>
                                <td className="p-3 text-slate-500 font-mono text-[11px]">{log.email || log.username || log.uid}</td>
                                <td className="p-3 text-slate-600">{log.district || 'Telangana'}</td>
                                <td className="p-3">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                                    log.status === 'delivered' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                    log.status === 'already_received' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                    'bg-rose-50 text-rose-700 border-rose-200'
                                  }`}>
                                    {log.status === 'delivered' ? '✅ Delivered' : log.status === 'already_received' ? 'ℹ️ Previously Delivered' : '❌ Failed'}
                                  </span>
                                </td>
                                <td className="p-3 text-right text-slate-400 font-mono text-[10px]">{log.deliveredAt || 'Just Now'}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-12 text-center text-slate-400">
                  <MessageCircle size={40} className="mx-auto text-slate-300 mb-2" />
                  <p className="text-sm font-semibold text-slate-600">{tx(isEn, "Click the button below to run the welcome message delivery report.", "వెల్కమ్ మెసేజ్ రిపోర్ట్ ప్రారంభించడానికి క్రింది బటన్ నొక్కండి.")}</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex gap-2">
                <button
                  onClick={() => exportToCSV(welcomeReportData?.deliveryLog || [], "welcome_messages_report")}
                  disabled={!welcomeReportData?.deliveryLog?.length}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Download size={14} /> Export CSV
                </button>
                <button
                  onClick={() => exportToJSON(welcomeReportData?.deliveryLog || [], "welcome_messages_report")}
                  disabled={!welcomeReportData?.deliveryLog?.length}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <FileText size={14} /> Export JSON
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleRunWelcomeBroadcast}
                  disabled={welcomeReportLoading}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer"
                >
                  <RefreshCw size={14} className={welcomeReportLoading ? "animate-spin" : ""} /> {tx(isEn, "Re-Run Broadcast", "మళ్లీ విడుదల చేయి (Re-Run)")}
                </button>
                <button
                  onClick={() => setShowWelcomeReportModal(false)}
                  className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-black transition-all cursor-pointer"
                >
                  {tx(isEn, "Close", "ముగించు (Close)")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Search Modal */}
      <AdminGlobalSearchModal 
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={(tabKey) => {
          navigateToTab(tabKey);
        }}
      />
    </div>
  );
}

export default SuperAdminDashboard;
