// ─── Broadcast Notification System ───────────────────────────────────────────
// This page acts as the "Public Announcement" system for the park. 
// Administrators can send instant push alerts to all tourists and drivers.
// Common uses: Congestion alerts, weather warnings, or rare animal sightings.

import React, { useState } from 'react';
import { Bell, Send, AlertTriangle, Info, Clock, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { cn } from '../utils';

export default function Notifications({ initialType }: { initialType?: string }) {
  // ─── BROADCAST STATE ──────────────────────────────────────────────────────
  
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  
  // type: 'info', 'warning', or 'alert' (critical). Controls the icon/color of the push notification.
  const [type, setType] = useState(initialType || 'info');
  
  const [sending, setSending] = useState(false);
  
  // status: user feedback (success/error) after attempting the broadcast
  const [status, setStatus] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Sync state if the component is mounted via a shortcut (e.g. from Dashboard 'Emergency' button)
  React.useEffect(() => {
    if (initialType) {
      setType(initialType);
    }
  }, [initialType]);

  /**
   * handleSend
   * Submits the notification to the broadcast server.
   */
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setSending(true);
    setStatus(null);
    try {
      await api.sendNotification({
        title,
        message,
        targetAudience: 'All'
      });
      setStatus({ type: 'success', text: 'Broadcast packet transmitted successfully!' });
      setTitle(''); // Clear form
      setMessage('');
    } catch (error) {
      setStatus({ type: 'error', text: 'Network failure: Failed to broadcast signal.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* ─── LEFT COLUMN: RECIPIENT & MESSAGE CONFIG ────────────────────────── */}
      <div className="lg:col-span-2 space-y-6">
        <div className="glass-card p-8 bg-safari-dark/5">
          <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
            <Send className="w-5 h-5 text-safari-gold" />
            Global Broadcast Console
          </h2>

          {/* Inline Feedback Banner */}
          {status && (
            <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 font-medium ${
              status.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
            }`}>
              {status.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
              <p className="text-sm">{status.text}</p>
            </div>
          )}
          
          <form onSubmit={handleSend} className="space-y-6">
            {/* 1. Categorization Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Protocol Type</label>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { id: 'info', label: 'Information', icon: Info, color: 'text-blue-600', bg: 'bg-blue-50' },
                  { id: 'warning', label: 'Safety Warning', icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50' },
                  { id: 'alert', label: 'Critical Alert', icon: Bell, color: 'text-rose-600', bg: 'bg-rose-50' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setType(t.id)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-xl border transition-all",
                      type === t.id ? "border-safari-gold bg-white shadow-lg shadow-safari-gold/10" : "border-slate-200 bg-slate-50/50 hover:bg-white"
                    )}
                  >
                    <div className={cn("p-2 rounded-lg", t.bg, t.color)}>
                      <t.icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase text-slate-600 tracking-tight">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Metadata: Broadcast Title */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Broadcast Header</label>
              <input 
                type="text" 
                placeholder="e.g. Block 02 Congestion: Use Alternative Entry" 
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-safari-gold text-slate-900 font-medium"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {/* 3. Payload: The Message Text */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Signal Payload (Message)</label>
              <textarea 
                rows={4}
                placeholder="Compose the announcement. Avoid complex characters..." 
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-safari-gold text-slate-900 resize-none leading-relaxed"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>

            {/* EXECUTION BUTTON */}
            <button 
              type="submit" 
              disabled={sending || !message.trim()}
              className="w-full py-4 bg-safari-gold text-safari-dark rounded-xl font-black text-lg hover:bg-safari-gold/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-xl shadow-safari-gold/20"
            >
              {sending ? (
                <div className="w-5 h-5 border-2 border-safari-dark/30 border-t-safari-dark rounded-full animate-spin"></div>
              ) : (
                <Send className="w-5 h-5" />
              )}
              Initialize Broadcast
            </button>
          </form>
        </div>
      </div>

      {/* ─── RIGHT COLUMN: LOGS & MONITORING ─────────────────────────────────── */}
      <div className="space-y-6">
        {/* RECENT HISTORY: Shows what was previously sent */}
        <div className="glass-card p-6">
          <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            Transmission History
          </h3>
          <div className="space-y-4">
            {[
              { title: 'Block 2 Entry Delay', time: '2 hours ago', type: 'warning' },
              { title: 'New Leopard Spotting', time: '5 hours ago', type: 'info' },
              { title: 'Park Closure: Heavy Rain', time: '1 day ago', type: 'alert' },
            ].map((b, i) => (
              <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex gap-4 hover:border-slate-300 transition-colors">
                <div className={cn(
                  "shrink-0 w-10 h-10 rounded-lg flex items-center justify-center",
                  b.type === 'warning' ? "bg-amber-500/10 text-amber-600" : 
                  b.type === 'alert' ? "bg-rose-500/10 text-rose-600" : "bg-blue-500/10 text-blue-600"
                )}>
                  {b.type === 'warning' ? <AlertTriangle className="w-5 h-5" /> : 
                   b.type === 'alert' ? <Bell className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 truncate max-w-[150px]">{b.title}</h4>
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{b.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SYSTEM HEALTH WIDGET */}
        <div className="glass-card p-6 bg-emerald-50 border-emerald-200 ring-4 ring-emerald-50 shadow-inner">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-slate-900">Broadcast Service</h3>
          </div>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            All satellite and cellular notification hooks are active. Delivery success rate is exceeding the 98% SLA.
          </p>
        </div>
      </div>
    </div>
  );
}
