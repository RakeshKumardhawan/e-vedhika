import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, addDoc, deleteDoc, doc, getDoc } from 'firebase/firestore';
import { ref, deleteObject, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { motion, AnimatePresence } from 'motion/react';
import { db, storage } from '../firebase';
import { Download, Upload, Trash2, FileBadge, Share2, Copy } from 'lucide-react';
import { requireLoginAlert, getFriendlyError, handleForceDownload } from './App';

export function GosAndFormatsPublic({
  user,
  addToast,
  isAdmin,
  initialSubTab,
  onSubTabChange,
}: {
  user: any;
  addToast: (s: string) => void;
  isAdmin?: boolean;
  initialSubTab?: 'Application' | 'GO';
  onSubTabChange?: (tab: 'Application' | 'GO') => void;
}) {
  const [items, setItems] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'Application' | 'GO'>(initialSubTab || 'Application');
  const [showUpload, setShowUpload] = useState(false);

  useEffect(() => {
    if (initialSubTab && initialSubTab !== activeTab) {
      setActiveTab(initialSubTab);
    }
  }, [initialSubTab]);

  const handleTabChange = (t: 'Application' | 'GO') => {
    setActiveTab(t);
    setShowUpload(false);
    if (onSubTabChange) onSubTabChange(t);
  };
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [whatIsIt, setWhatIsIt] = useState('');
  const [whoUses, setWhoUses] = useState('');
  const [fileNameDisplay, setFileNameDisplay] = useState('');
  
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const q = query(collection(db, 'gos_formats'), orderBy('time', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const arr: any[] = [];
      snap.forEach(d => arr.push({ id: d.id, ...d.data() }));
      setItems(arr);
    });
    return () => unsub();
  }, []);

  const displayedItems = items.filter(item => {
     if (activeTab === 'Application') return item.category === 'Application';
     return item.category !== 'Application'; // 'GO' or 'Format'
  });

  const handleUpload = async () => {
    if (!user) {
       requireLoginAlert();
       return;
    }
    if (!title) return addToast("Title is required");
    if (!file) return addToast("Please select a valid PDF/Doc file");
    if (activeTab === 'Application' && (!whatIsIt || !whoUses)) {
       return addToast("Please explain what this application is and who uses it.");
    }
    
    setUploading(true);
    setProgress(0);

    try {
      // ALWAYS USE BACKEND / CLOUDFLARE R2
      // No more Firebase Storage -> fixes billing disabled 402 errors.
      const formData = new FormData();
      formData.append('file', file);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/upload', true);

      // Add auth token if available (though this component isn't explicitly passing one before, let's keep it safe)
      if (user && user.getIdToken) {
        try {
          const token = await user.getIdToken();
          xhr.setRequestHeader("Authorization", `Bearer ${token}`);
        } catch(e) {
          console.warn("Failed to get token for upload", e);
        }
      }

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const p = (event.loaded / event.total) * 100;
          setProgress(p);
        }
      };

      xhr.onload = async () => {
        if (xhr.status === 200) {
          try {
            const response = JSON.parse(xhr.responseText);
            if (response.url) {
              setProgress(100);
              const downloadURL = response.url;
              
              await addDoc(collection(db, 'gos_formats'), {
                title,
                description,
                category: activeTab,
                whatIsIt: activeTab === 'Application' ? whatIsIt : '',
                whoUses: activeTab === 'Application' ? whoUses : '',
                url: downloadURL,
                storagePath: downloadURL,
                fileName: file.name,
                fileNameDisplay: fileNameDisplay || file.name,
                size: file.size,
                time: Date.now(),
                uploadedBy: user.uid
              });

              addToast("Document Uploaded Successfully!");
              setUploading(false);
              setShowUpload(false);
              setTitle('');
              setDescription('');
              setWhatIsIt('');
              setWhoUses('');
              setFileNameDisplay('');
              setFile(null);
              setProgress(0);
            } else {
              throw new Error("URL not returned from server");
            }
          } catch (e: any) {
             addToast("Invalid response from server: " + e.message);
             setUploading(false);
          }
        } else {
          try {
            const errResp = JSON.parse(xhr.responseText);
            addToast("Upload failed: " + (errResp.error || xhr.statusText));
          } catch (e) {
            addToast("Upload failed with status " + xhr.status);
          }
          setUploading(false);
        }
      };

      xhr.onerror = () => {
        addToast("Network error occurred during upload");
        setUploading(false);
      };

      xhr.send(formData);
    } catch (err: any) {
      addToast(getFriendlyError(err));
      setUploading(false);
    }
  };

  const handleDelete = async (item: any) => {
    if (!confirm("Are you sure you want to delete this document?")) return;
    try {
      if (item.storagePath && !item.storagePath.startsWith('http')) {
        const fileRef = ref(storage, item.storagePath);
        await deleteObject(fileRef).catch(e => console.warn("Storage warning:", e));
      }
      await deleteDoc(doc(db, 'gos_formats', item.id));
      addToast("Document Deleted");
    } catch (err: any) {
      addToast(getFriendlyError(err));
    }
  };

  return (
    <div className="bg-white p-4 sm:p-8 rounded-3xl shadow-sm border border-slate-200 min-h-[60vh]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-slate-100 pb-4">
         <div>
           <h2 className="text-xl sm:text-2xl font-black text-indigo-600 flex flex-row items-center flex-wrap gap-2">
              <FileBadge className="text-indigo-500 shrink-0" />
              <span>Applications, Formats & GOs</span>
           </h2>
           <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Essential Applications & Government Orders</p>
         </div>
         <button onClick={() => {
             if(!user) return requireLoginAlert();
             setShowUpload(!showUpload);
           }} className="px-5 py-2.5 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-600 hover:text-white transition-all">
            <Upload size={16} /> Upload File
         </button>
      </div>

      <div className="flex gap-2 mb-6 bg-slate-50 p-1.5 rounded-2xl w-full max-w-sm">
        <button 
           onClick={() => handleTabChange('Application')}
           className={`flex-1 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'Application' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}>
           1. Applications & Formats
        </button>
        <button 
           onClick={() => handleTabChange('GO')}
           className={`flex-1 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'GO' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}>
           2. GOs
        </button>
      </div>

      <AnimatePresence>
        {showUpload && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 mb-6 space-y-4">
               <div>
                 <label className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1 block">Document Title *</label>
                 <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Pension Form / GO 42" className="w-full bg-white border border-slate-200 p-3 rounded-xl outline-none focus:border-indigo-400" />
               </div>
               
               {activeTab === 'Application' && (
                 <>
                   <div>
                     <label className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1 block">What is this file? *</label>
                     <textarea value={whatIsIt} onChange={e => setWhatIsIt(e.target.value)} rows={2} placeholder="Explain what the original purpose..." className="w-full bg-white border border-slate-200 p-3 rounded-xl outline-none focus:border-indigo-400 custom-scrollbar" />
                   </div>
                   <div>
                     <label className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1 block">Who is this for? *</label>
                     <textarea value={whoUses} onChange={e => setWhoUses(e.target.value)} rows={2} placeholder="e.g. Farmers, Students, Teachers..." className="w-full bg-white border border-slate-200 p-3 rounded-xl outline-none focus:border-indigo-400 custom-scrollbar" />
                   </div>
                 </>
               )}

               {activeTab === 'GO' && (
                 <div>
                   <label className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1 block">Brief Description (Optional)</label>
                   <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} className="w-full bg-white border border-slate-200 p-3 rounded-xl outline-none focus:border-indigo-400 custom-scrollbar" />
                 </div>
               )}

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                   <label className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1 block">PDF/Word File Upload *</label>
                   <input type="file" accept="application/pdf,.doc,.docx" onChange={e => setFile(e.target.files?.[0] || null)} className="w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-white file:border file:border-slate-200 file:text-indigo-700 hover:file:bg-indigo-50 cursor-pointer" />
                 </div>
                 <div>
                   <label className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1 block">Change File Name Display (Optional)</label>
                   <input type="text" value={fileNameDisplay} onChange={e => setFileNameDisplay(e.target.value)} placeholder="e.g. valid_certificate" className="w-full bg-white border border-slate-200 p-3 rounded-xl outline-none focus:border-indigo-400" />
                 </div>
               </div>

               {uploading && (
                 <div className="w-full bg-slate-200 rounded-full h-2 mt-4 overflow-hidden">
                    <div className="bg-indigo-500 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                 </div>
               )}

               <div className="flex justify-end pt-4 border-t border-indigo-100/50">
                  <button disabled={uploading} onClick={handleUpload} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-black uppercase tracking-widest text-xs hover:shadow-lg hover:bg-indigo-700 disabled:opacity-50 transition-all">
                     {uploading ? `Uploading ${Math.round(progress)}%` : 'Push to ' + activeTab}
                  </button>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-4 mt-2">
        {displayedItems.length === 0 ? (
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-left">
            <h3 className="text-base font-black text-slate-800">
              {activeTab === 'Application'
                ? 'Official Panchayat & Citizen Application Reference Directory'
                : 'Latest Panchayat Raj Government Orders & Circular Reference'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {activeTab === 'Application'
                ? 'New user-uploaded application templates appear here after verification. Meanwhile, refer to the standard statutory application checklists and required enclosures below for Telangana & Andhra Pradesh Gram Panchayats.'
                : 'Published Government Orders (GOs) and departmental circulars appear here as they are archived. Below is a reference overview of core Gram Panchayat statutory registers, GOs, and compliance rules.'}
            </p>
          </div>
        ) : (
          displayedItems.map(item => (
            <div key={item.id} className="p-4 sm:p-6 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-indigo-200 hover:shadow-md transition-all group relative overflow-hidden">
              {item.uploadedBy === 'admin' && (
                 <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-bl-lg shadow-sm">Admin Access Verified</div>
              )}
              <div className="flex gap-4 items-start w-full md:w-3/4">
                 <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center text-indigo-500 font-black text-xs uppercase shrink-0 group-hover:scale-110 transition-transform">
                    {item.category === 'GO' ? 'GO' : 'APP'}
                 </div>
                 <div className="w-full">
                    <h3 className="font-bold text-slate-800 text-lg leading-tight mb-2">{item.title}</h3>
                    
                    {item.category === 'Application' ? (
                       <div className="space-y-2 mb-3 bg-white p-3 rounded-xl border border-slate-100 outline-none w-full">
                          {item.whatIsIt && (
                            <div>
                              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-0.5">What is this?</span>
                              <p className="text-xs text-slate-600">{item.whatIsIt}</p>
                            </div>
                          )}
                          {item.whoUses && (
                            <div>
                              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-0.5">Who is it for?</span>
                              <p className="text-xs text-slate-600">{item.whoUses}</p>
                            </div>
                          )}
                       </div>
                    ) : (
                       item.description && <p className="text-sm text-slate-500 mb-3">{item.description}</p>
                    )}
                    
                    <div className="flex flex-wrap gap-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
                       <span>{new Date(item.time).toLocaleDateString()}</span>
                       {item.size && <span>• {(item.size / 1024 / 1024).toFixed(2)} MB</span>}
                       {item.fileNameDisplay && <span className="max-w-[150px] truncate text-indigo-400/80" title={item.fileNameDisplay}>• {item.fileNameDisplay}</span>}
                    </div>
                 </div>
              </div>
              <div className="flex w-full md:w-auto items-center gap-2">
                 {(isAdmin || (user && item.uploadedBy === user.uid && item.uploadedBy !== 'admin')) && (
                    <button onClick={() => handleDelete(item)} className="p-3 bg-white text-rose-500 rounded-xl hover:bg-rose-50 border border-slate-100 transition-colors shadow-sm shrink-0">
                       <Trash2 size={18} />
                    </button>
                 )}
                 <button onClick={(e) => {
                    e.preventDefault();
                    if (!item.url) { addToast("File link not found"); return; }
                    navigator.clipboard.writeText(item.url);
                    addToast("Link Copied!");
                 }} className="p-3 bg-white text-indigo-500 rounded-xl hover:bg-indigo-50 border border-slate-100 transition-colors shadow-sm shrink-0" title="Copy Link">
                    <Copy size={18} />
                 </button>
                 <button onClick={(e) => {
                   if (requireLoginAlert(user)) { e.preventDefault(); return; }
                   window.open(item.url, '_blank', 'noreferrer');
                 }} className="flex-1 md:w-auto px-4 py-3 bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-indigo-600 transition-colors shadow-lg shadow-indigo-500/20">
                    <Download size={16} /> Download/View Link
                 </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Editorial Compliance Guide & Reference Table for GOs and Citizen Formats */}
      <section className="mt-8 pt-6 border-t border-slate-200 space-y-5 text-left">
        <div className="space-y-1.5">
          <h3 className="text-lg font-black text-slate-900">
            Gram Panchayat Official Applications &amp; GO Verification Guide
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Whether submitting a citizen service application at a Gram Panchayat / MeeSeva counter or verifying Government Orders for 15th Finance Commission works and outsourcing staff continuations, ensuring complete supporting enclosures prevents portal rejection.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-200">
                <th className="p-3">Form / Order Category</th>
                <th className="p-3">Issuing / Processing Authority</th>
                <th className="p-3">Mandatory Supporting Documents</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr className="bg-white">
                <td className="p-3 font-bold text-slate-900">Birth &amp; Death Delayed Registration (Form 1 / 2)</td>
                <td className="p-3">Registrar (Panchayat Secretary) / RDO &amp; Tahsildar (&gt;1 yr)</td>
                <td className="p-3">Hospital Discharge Slip / ASHA Register, Non-Availability Certificate (NAC), Notarized Affidavit, Parents Aadhaar Copy</td>
              </tr>
              <tr className="bg-slate-50/50">
                <td className="p-3 font-bold text-slate-900">House Tax Assessment &amp; Property Mutation</td>
                <td className="p-3">Gram Panchayat Secretary &amp; Gram Sabha Resolution</td>
                <td className="p-3">Registered Sale Deed / Gift Deed, Encumbrance Certificate (EC), Building Permission Plan, Previous Tax Receipt</td>
              </tr>
              <tr className="bg-white">
                <td className="p-3 font-bold text-slate-900">Drinking Water Tap &amp; Electricity Meter NOC</td>
                <td className="p-3">Gram Panchayat Office (e-Panchayat Assessment)</td>
                <td className="p-3">Up-to-date House Tax Clearance Receipt, Property Assessment Number, Owner ID Proof, Site Sketch</td>
              </tr>
              <tr className="bg-slate-50/50">
                <td className="p-3 font-bold text-slate-900">Service Continuation GOs &amp; GPDP Action Plans</td>
                <td className="p-3">PR&amp;RD Commissionerate / MPDO / District Collectorate</td>
                <td className="p-3">GO Reference Number &amp; Date, Attendance Extract, Tied (60%) &amp; Untied (40%) Plan Split, Digital Signature Approval</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export const GosAndFormatsAdmin = GosAndFormatsPublic;
