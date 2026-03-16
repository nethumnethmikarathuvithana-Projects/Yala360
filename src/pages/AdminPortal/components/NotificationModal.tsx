// ─── Broadcast & Targeted Notifications ──────────────────────────────────────
// This comprehensive module handles sending push-style notifications to 
// different groups (Drivers, Tourists, Staff). It features a real-time mobile 
// preview and granular targeting options (by user ID or date range).

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Users, Smartphone, Search, Calendar, User, BellRing } from 'lucide-react';
import { api } from '../services/api';
import { cn } from '../utils';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export default function NotificationModal({ isOpen, onClose, onSuccess }: NotificationModalProps) {
  // ─── COMPONENT STATE ──────────────────────────────────────────────────────
  
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetAudience, setTargetAudience] = useState('All Users');
  
  // targetingOptions: Defines exactly who should receive the broadcast
  const [targetingOptions, setTargetingOptions] = useState({
    allTourists: true,
    specificTourist: false,
    dateRange: false,
    touristId: '',
    startDate: '',
    endDate: ''
  });

  const [tourists, setTourists] = useState<any[]>([]);
  const [touristSearch, setTouristSearch] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * EFFECT: Dynamic Tourist Lookup
   * If focused on a 'Specific Tourist', we query the directory as the admin types.
   */
  useEffect(() => {
    if (targetingOptions.specificTourist && isOpen) {
      const fetchTourists = async () => {
        try {
          const data = await api.getTourists(touristSearch);
          setTourists(data.tourists);
        } catch (err) {
          console.error('Directory lookup failed:', err);
        }
      };
      // Delay fetch to avoid hammering the API (debouncing simulation)
      const t = setTimeout(fetchTourists, 300);
      return () => clearTimeout(t);
    }
  }, [targetingOptions.specificTourist, touristSearch, isOpen]);

  /**
   * handleSend
   * Submits the notification payload to the backend pusher service.
   */
  const handleSend = async () => {
    if (!title || !message) return;
    setLoading(true);
    try {
      await api.sendNotification({
        title,
        message,
        targetAudience,
        targetingOptions: targetAudience === 'Tourists' ? targetingOptions : undefined
      });
      onSuccess('Notification broadcasted successfully!');
      onClose();
    } catch (err) {
      alert('Network error: Unable to reach the broadcast relay.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-safari-dark/70 backdrop-blur-xl">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 30 }}
        className="bg-white rounded-[2rem] shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col md:flex-row h-[85vh] border-2 border-white ring-8 ring-white/5"
      >
        {/* ─── LEFT: FORM CONFIGURATION ──────────────────────────────────────── */}
        <div className="flex-1 p-10 overflow-y-auto border-r border-slate-100 bg-white">
          <div className="flex justify-between items-center mb-10">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shadow-inner-blue">
                <BellRing className="w-6 h-6" />
              </div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">Broadcast Console</h2>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X className="w-6 h-6 text-slate-400" />
            </button>
          </div>

          <div className="space-y-8">
            {/* INPUT: PUBLIC TITLE */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Headline</label>
              <input 
                type="text" 
                placeholder="Alert headline..."
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-safari-gold focus:bg-white transition-all text-slate-900 font-bold outline-none shadow-inner"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* INPUT: NOTIFICATION TEXT */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Full Message Content</label>
              <textarea 
                rows={5}
                placeholder="Compose your message..."
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-safari-gold focus:bg-white transition-all text-slate-900 font-medium resize-none leading-relaxed outline-none shadow-inner"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            {/* SEGMENTATION: Who gets the alert? */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Target Personnel / Guests</label>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                {['All Users', 'Drivers', 'Guides', 'Management', 'Tourists'].map((audience) => (
                  <button
                    key={audience}
                    onClick={() => setTargetAudience(audience)}
                    className={cn(
                      "px-4 py-4 rounded-2xl text-xs font-black uppercase tracking-widest border transition-all text-left flex items-center justify-between group",
                      targetAudience === audience 
                        ? "bg-safari-gold text-safari-dark border-safari-gold shadow-lg shadow-safari-gold/20" 
                        : "bg-white border-slate-200 text-slate-500 hover:border-slate-300 shadow-sm"
                    )}
                  >
                    {audience}
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      targetAudience === audience ? "bg-safari-dark animate-pulse" : "bg-slate-200"
                    )} />
                  </button>
                ))}
              </div>
            </div>

            {/* CONDITIONAL TARGETING: Deep filters for Tourists */}
            <AnimatePresence>
              {targetAudience === 'Tourists' && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4 pt-6 mt-6 border-t border-slate-100"
                >
                  <div className="flex flex-col gap-3">
                    <label className={cn(
                       "flex items-center gap-4 p-5 rounded-2xl border transition-all cursor-pointer",
                       targetingOptions.allTourists ? "bg-safari-gold/5 border-safari-gold/30" : "bg-slate-50 border-slate-100"
                    )}>
                      <input 
                        type="radio" 
                        checked={targetingOptions.allTourists} 
                        onChange={() => setTargetingOptions({ ...targetingOptions, allTourists: true, specificTourist: false, dateRange: false })}
                        className="w-5 h-5 accent-safari-gold"
                      />
                      <div className="flex-1">
                        <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Global Broadcast</p>
                        <p className="text-[10px] text-slate-500 font-medium">Delivered to every tourist with an active app session.</p>
                      </div>
                    </label>

                    <label className={cn(
                       "flex items-center gap-4 p-5 rounded-2xl border transition-all cursor-pointer",
                       targetingOptions.specificTourist ? "bg-safari-gold/5 border-safari-gold/30" : "bg-slate-50 border-slate-100"
                    )}>
                      <input 
                        type="radio" 
                        checked={targetingOptions.specificTourist} 
                        onChange={() => setTargetingOptions({ ...targetingOptions, allTourists: false, specificTourist: true, dateRange: false })}
                        className="w-5 h-5 accent-safari-gold"
                      />
                      <div className="flex-1">
                        <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Direct Identification</p>
                        <p className="text-[10px] text-slate-500 font-medium">Target a single tourist by name or booking ID.</p>
                      </div>
                    </label>

                    {targetingOptions.specificTourist && (
                      <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="pl-9 space-y-3">
                        <div className="relative">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input 
                            type="text" 
                            placeholder="Enter Name..."
                            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold shadow-sm"
                            value={touristSearch}
                            onChange={(e) => setTouristSearch(e.target.value)}
                          />
                        </div>
                        <select 
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest appearance-none cursor-pointer shadow-sm"
                          value={targetingOptions.touristId}
                          onChange={(e) => setTargetingOptions({ ...targetingOptions, touristId: e.target.value })}
                        >
                          <option value="">Select Target Match</option>
                          {tourists.map(t => <option key={t.id} value={t.id}>{t.name} ({t.id})</option>)}
                        </select>
                      </motion.div>
                    )}

                    <label className={cn(
                       "flex items-center gap-4 p-5 rounded-2xl border transition-all cursor-pointer",
                       targetingOptions.dateRange ? "bg-safari-gold/5 border-safari-gold/30" : "bg-slate-50 border-slate-100"
                    )}>
                      <input 
                        type="radio" 
                        checked={targetingOptions.dateRange} 
                        onChange={() => setTargetingOptions({ ...targetingOptions, allTourists: false, specificTourist: false, dateRange: true })}
                        className="w-5 h-5 accent-safari-gold"
                      />
                      <div className="flex-1">
                        <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Time-Bound Segment</p>
                        <p className="text-[10px] text-slate-500 font-medium">Target tourists visiting during a specific window.</p>
                      </div>
                    </label>

                    {targetingOptions.dateRange && (
                      <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="pl-9 grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest pl-1">Window Start</label>
                          <input 
                            type="date" 
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                            value={targetingOptions.startDate}
                            onChange={(e) => setTargetingOptions({ ...targetingOptions, startDate: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest pl-1">Window End</label>
                          <input 
                            type="date" 
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                            value={targetingOptions.endDate}
                            onChange={(e) => setTargetingOptions({ ...targetingOptions, endDate: e.target.value })}
                          />
                        </div>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-12 flex gap-4">
             <button onClick={onClose} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-all">Cancel</button>
             <button 
                onClick={handleSend}
                disabled={loading || !title || !message}
                className="flex-[2] py-4 bg-safari-gold text-safari-dark rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-safari-gold/20 hover:bg-safari-gold/90 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-safari-dark/30 border-t-safari-dark rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Transmit Broadcast
                  </>
                )}
             </button>
          </div>
        </div>

        {/* ─── RIGHT: LIVE MOBILE PREVIEW ────────────────────────────────────── */}
        <div className="w-full md:w-[360px] bg-slate-900 p-10 flex flex-col items-center justify-center relative overflow-hidden">
          {/* Decorative background patterns */}
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-safari-gold/10 rounded-full blur-[100px] -mr-32 -mt-32"></div>
          
          <div className="text-center mb-10 relative z-10">
            <h3 className="font-black text-white text-lg tracking-tight">OS Preview</h3>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Real-time visualization</p>
          </div>

          {/* Interactive Phone Frame */}
          <div className="relative w-[260px] h-[520px] bg-slate-950 rounded-[50px] border-[8px] border-slate-800 shadow-[0_0_80px_rgba(0,0,0,0.5)] overflow-hidden ring-1 ring-white/5">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-7 bg-slate-800 rounded-b-3xl z-30" />
            
            <div className="h-full w-full bg-cover bg-center p-5 pt-16 relative" style={{ backgroundImage: 'url(https://picsum.photos/seed/yala/600/1200)' }}>
              <div className="absolute inset-0 bg-black/40 backdrop-blur-[4px] z-10" />
              
              {/* Push Notification Card */}
              <motion.div 
                initial={{ y: -150, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                key={title + message}
                className="relative z-30 bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/50"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-lg bg-safari-gold flex items-center justify-center shadow-lg shadow-safari-gold/20">
                    <BellRing className="w-4 h-4 text-safari-dark" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter leading-none">YALA360 OFFICIAL</p>
                    <p className="text-[8px] text-slate-400 uppercase font-black">Urgent Broadcast • Just Now</p>
                  </div>
                </div>
                <h4 className="text-sm font-black text-slate-900 truncate leading-tight">{title || 'Sample Headline'}</h4>
                <p className="text-[11px] text-slate-600 line-clamp-4 mt-2 font-medium leading-relaxed">{message || 'Start typing in the console to see a live preview of your notification payload...'}</p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center">
                   <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Swipe for details</span>
                   <Users className="w-3 h-3 text-slate-200" />
                </div>
              </motion.div>
            </div>
          </div>
          
          <div className="mt-10 flex items-center gap-3 text-slate-500 relative z-10">
            <Smartphone className="w-5 h-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Hardware Emulation</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
