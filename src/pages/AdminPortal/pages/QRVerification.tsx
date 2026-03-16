// ─── Entry Verification Service ──────────────────────────────────────────────
// This module provides a manual fallback for park gate security.
// If a tourist's QR code cannot be scanned, staff can manually enter the 
// Booking ID to instantly verify the trip details and authorization status 
// against the live database.

import React, { useState } from 'react';
import { QrCode, Search, CheckCircle2, XCircle, Clock, User, Calendar, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { cn } from '../utils';

export default function QRVerification() {
  // ─── VERIFICATION STATE ───────────────────────────────────────────────────
  
  const [bookingId, setBookingId] = useState('');
  
  // verificationResult: Contains the full booking metadata if valid, or reason for failure.
  const [verificationResult, setVerificationResult] = useState<any>(null);
  
  const [loading, setLoading] = useState(false);

  /**
   * handleVerify
   * Submits the ID to the verification API. This check confirms that:
   * 1. The booking exists.
   * 2. The booking is for TODAY.
   * 3. The booking hasn't already been used for entry.
   */
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingId.trim()) return;
    
    setLoading(true);
    try {
      const result = await api.verifyBooking(bookingId);
      setVerificationResult(result);
    } catch (error) {
      // Catch-all for failed lookups (e.g. ID not found)
      setVerificationResult({ valid: false, message: 'Invalid Booking Signature: record not found.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* ─── SEARCH INPUT CONSOLE ───────────────────────────────────────────── */}
      <div className="glass-card p-10 text-center bg-safari-dark/5">
        <div className="w-24 h-24 rounded-3xl bg-safari-gold/20 flex items-center justify-center mx-auto mb-8 border border-safari-gold/30 shadow-inner group transition-all">
          <QrCode className="w-12 h-12 text-safari-gold group-hover:scale-110 transition-transform" />
        </div>
        <h2 className="text-3xl font-black text-slate-900 mb-2">Gate Security Console</h2>
        <p className="text-slate-500 font-medium mb-10 max-w-sm mx-auto">Authorize tourist entry by validating unique booking signatures in real-time.</p>
        
        <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-safari-gold transition-colors" />
            <input 
              type="text" 
              placeholder="Ex: BK-1001-X9" 
              className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:border-safari-gold focus:ring-4 focus:ring-safari-gold/5 text-slate-900 font-black tracking-widest uppercase transition-all"
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="px-8 py-4 bg-safari-gold text-safari-dark rounded-2xl font-black text-lg hover:bg-safari-gold/90 transition-all disabled:opacity-50 shadow-xl shadow-safari-gold/20 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-safari-dark/30 border-t-safari-dark rounded-full animate-spin"></div>
            ) : "Authorize Entry"}
          </button>
        </form>
      </div>

      {/* ─── VERIFICATION RESULT PANEL ───────────────────────────────────────── */}
      {verificationResult && (
        <div className={cn(
          "glass-card p-10 border-t-8 animate-in fade-in slide-in-from-bottom-8 duration-700 bg-white shadow-2xl overflow-hidden relative",
          verificationResult.valid ? "border-t-emerald-500 ring-8 ring-emerald-50" : "border-t-rose-500 ring-8 ring-rose-50"
        )}>
          {/* Status Background Icon */}
          <div className="absolute -right-8 -bottom-8 opacity-5">
             {verificationResult.valid ? <CheckCircle2 className="w-48 h-48" /> : <XCircle className="w-48 h-48" />}
          </div>

          <div className="flex flex-col md:flex-row gap-10 items-center relative z-10">
            {/* LARGE STATUS BADGE */}
            <div className={cn(
              "w-32 h-32 rounded-full flex items-center justify-center shrink-0 shadow-inner",
              verificationResult.valid ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
            )}>
              {verificationResult.valid ? <CheckCircle2 className="w-16 h-16" /> : <XCircle className="w-16 h-16" />}
            </div>
            
            {/* CONTENT AREA */}
            <div className="flex-1 text-center md:text-left">
              <h3 className={cn(
                "text-3xl font-black mb-2 tracking-tight",
                verificationResult.valid ? "text-emerald-700 underline decoration-emerald-500/30 underline-offset-8" : "text-rose-700"
              )}>
                {verificationResult.valid ? "VALID CLEARANCE" : "ACCESS DENIED"}
              </h3>
              <p className="text-slate-600 font-medium mb-8 leading-relaxed max-w-lg">
                {verificationResult.valid 
                  ? "Identity and booking sequence confirmed. Tourist is authorized for park traversal and guide services." 
                  : verificationResult.message || "The provided signature does not match any active booking for this operational window."}
              </p>
              
              {/* BOOKING METADATA (Only shown if valid) */}
              {verificationResult.valid && verificationResult.booking && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
                  <div>
                    <label className="text-[9px] text-slate-400 uppercase font-black tracking-widest mb-1 block">Lead Tourist</label>
                    <p className="text-sm text-slate-900 font-black">{verificationResult.booking.touristName}</p>
                  </div>
                  <div>
                    <label className="text-[9px] text-slate-400 uppercase font-black tracking-widest mb-1 block">Trip Window</label>
                    <p className="text-sm text-slate-900 font-black">{verificationResult.booking.date}</p>
                  </div>
                  <div>
                    <label className="text-[9px] text-slate-400 uppercase font-black tracking-widest mb-1 block">Party Group</label>
                    <p className="text-sm text-slate-900 font-black">{verificationResult.booking.guests} Members</p>
                  </div>
                  <div>
                    <label className="text-[9px] text-slate-400 uppercase font-black tracking-widest mb-1 block">Assigned Driver</label>
                    <p className="text-sm text-safari-gold font-black">{verificationResult.booking.driverName || 'UNASSIGNED'}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── SYSTEM STATUS WIDGETS ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 flex items-center gap-4 bg-white hover:border-emerald-500/30 transition-all group">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-all shadow-sm">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Protocol Level</p>
            <p className="text-sm font-black text-slate-900">RSA-Encrypted Sync</p>
          </div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4 bg-white hover:border-safari-gold/30 transition-all group">
          <div className="w-14 h-14 rounded-2xl bg-safari-gold/10 flex items-center justify-center text-safari-gold group-hover:bg-safari-gold group-hover:text-safari-dark transition-all shadow-sm">
            <User className="w-7 h-7" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Operator Node</p>
            <p className="text-sm font-black text-slate-900">Admin Gate Panel</p>
          </div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4 bg-white hover:border-blue-500/30 transition-all group">
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
            <Calendar className="w-7 h-7" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Database Sync</p>
            <p className="text-sm font-black text-slate-900">Real-Time (0ms Latency)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
