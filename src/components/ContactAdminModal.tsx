import React, { useState } from 'react';
import { Mail, X, Send } from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import Swal from 'sweetalert2';
import { generateTicketTrackingNumber, notifySupportTicketToTelegram } from '../services/supportTicketService';
import { useSiteLang, tx } from '../utils/i18n';

export function ContactAdminModal({ user, userProfile, onClose }: any) {
  const { isEn } = useSiteLang();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [hpWebsite, setHpWebsite] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (hpWebsite.trim()) {
      onClose();
      return;
    }
    const lastTs = Number(sessionStorage.getItem("ev_contact_admin_ts") || "0");
    if (Date.now() - lastTs < 15000) {
      Swal.fire(tx(isEn, "Please Wait", "Wait"), tx(isEn, "Please wait a few seconds before submitting again.", "దయచేసి కొద్దిసేపటి తర్వాత మళ్ళీ ప్రయత్నించండి."), "info");
      return;
    }
    if (!subject.trim() || !message.trim()) {
      Swal.fire("Error", tx(isEn, "Please fill in all required fields.", "దయచేసి అన్ని వివరాలు పూరించండి"), "warning");
      return;
    }
    if (subject.trim().length > 200 || message.trim().length > 3000) {
      Swal.fire("Error", tx(isEn, "Message exceeds length limit.", "సందేశం పరిమితి మించిపోయింది."), "warning");
      return;
    }

    setIsSubmitting(true);
    try {
      const trackingNumber = generateTicketTrackingNumber();
      const userName = userProfile?.name || userProfile?.username || user?.displayName || "Citizen User";

      const ticketRef = await addDoc(collection(db, "support_tickets"), {
        userId: user?.uid || "guest",
        uid: user?.uid || "guest",
        userEmail: user?.email || "",
        userName: userName,
        trackingNumber: trackingNumber,
        ticketNumber: trackingNumber,
        subject: subject.trim(),
        category: "Direct Admin Inquiry",
        status: "new",
        createdAt: Date.now(),
        updatedAt: Date.now()
      });

      await addDoc(collection(db, "support_tickets", ticketRef.id, "messages"), {
        senderId: user?.uid || "guest",
        senderName: userName,
        text: message.trim(),
        time: Date.now()
      });

      // Instant Telegram Alert with Spot Reply buttons
      notifySupportTicketToTelegram({
        ticketId: ticketRef.id,
        trackingNumber: trackingNumber,
        userName: userName,
        userEmail: user?.email,
        subject: subject.trim(),
        category: "Direct Admin Inquiry",
        message: message.trim()
      }).catch(console.error);

      sessionStorage.setItem("ev_contact_admin_ts", String(Date.now()));
      Swal.fire({
        icon: "success",
        title: tx(isEn, "Message Sent!", "సందేశం పంపబడింది!"),
        text: tx(isEn, `Your support inquiry reached the Admin Team. Tracking ID: #${trackingNumber}`, `మీ సపోర్ట్ విన్నపం అడ్మిన్ టీమ్‌కు చేరింది. ట్రాకింగ్ నెంబర్: #${trackingNumber}`),
        confirmButtonColor: "#005bb5"
      });
      onClose();
    } catch (e: any) {
      console.error(e);
      Swal.fire("Error", tx(isEn, "Failed to send message.", "సందేశం పంపడం విఫలమైంది."), "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
              <Mail size={20} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-800">Message Admin</h2>
              <p className="text-xs text-slate-500 font-medium">Report a problem or request support</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-white rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors shadow-sm">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Invisible honeypot */}
          <input
            type="text"
            name="_hp_website"
            value={hpWebsite}
            onChange={(e) => setHpWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Subject</label>
            <input 
              type="text" 
              placeholder="e.g., Issue with my account" 
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-bold text-slate-700"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Message</label>
            <textarea 
              placeholder="Describe your problem or request..." 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium text-slate-700 min-h-[120px]"
            />
          </div>
          
          <button 
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-black transition-colors disabled:opacity-50 shadow-md shadow-blue-600/20"
          >
            {isSubmitting ? (
              "Sending..."
            ) : (
              <><Send size={18} /> Send Message to Admin</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
