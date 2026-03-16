// ─── Animal Sighting Moderation ──────────────────────────────────────────────
// This module handles real-time wildlife reports submitted by drivers and 
// guides in the park. Administrators can review, approve, or verify these 
// sightings which then appear on the live map for all tourists. Sightings 
// are transient and automatically expire after 24 hours.

import React, { useState, useEffect } from 'react';
import { 
  Eye, 
  CheckCircle2, 
  Trash2, 
  Clock, 
  User, 
  ShieldCheck, 
  ShieldAlert,
  MapPin,
  X,
  Search,
  Filter,
  Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from '../../services/api';
import { cn } from '../../utils';
import type { ToastType } from '../../components/Toast';
import ConfirmationModal from '../../components/ConfirmationModal';

interface Sighting {
  id: string;
  animalType: string;
  location: string;
  reportedTime: string;
  source: 'Driver' | 'Guide' | 'Admin';
  verified: boolean;
  status: 'Pending' | 'Approved' | 'Rejected';
  lat: number;
  lng: number;
}

export default function AnimalSightingsManager({ showToast }: { showToast: (msg: string, type?: ToastType) => void }) {
  // ─── COMPONENT STATE ──────────────────────────────────────────────────────
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // UI Controls for Modals and Previews
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewSighting, setPreviewSighting] = useState<Sighting | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  /**
   * fetchSightings
   * Pulls active sightings from the server. The backend is responsible for 
   * filtering out items older than 24 hours.
   */
  const fetchSightings = async () => {
    setLoading(true);
    try {
      const data = await api.getAnimalSightings();
      setSightings(data.sightings);
    } catch (error) {
      showToast('Failed to fetch sightings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSightings();
  }, []);

  /**
   * handleAction
   * Processes administrative updates to a sighting report.
   * - approve: Makes the sighting visible to the public.
   * - verify: Adds a 'Verified' badge (usually done by senior park staff).
   * - delete: Removes the report from the system.
   */
   const handleAction = async (id: string, action: 'approve' | 'verify' | 'delete') => {
    try {
      if (action === 'delete') {
        await api.deleteAnimalSighting(id);
        showToast('Sighting report removed from database.');
      } else if (action === 'approve') {
        await api.updateAnimalSighting(id, { status: 'Approved' });
        showToast('Sighting approved for public view.');
      } else if (action === 'verify') {
        await api.updateAnimalSighting(id, { verified: true });
        showToast('Sighting authenticity verified.');
      }
      fetchSightings(); // Refresh the list after mutation
    } catch (error) {
      showToast('Administrative action failed.', 'error');
    }
  };

  // ─── SEARCH LOGIC ─────────────────────────────────────────────────────────
  const filteredSightings = sightings.filter(s => 
    s.animalType.toLowerCase().includes(search.toLowerCase()) ||
    s.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* ─── PAGE HEADER ──────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Wildlife Live Feed</h1>
          <p className="text-slate-500 text-sm">Review and moderate active animal sightings submitted by field teams.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-600 rounded-lg border border-amber-100 shadow-sm">
          <Clock className="w-4 h-4" />
          <span className="text-xs font-black uppercase tracking-widest">Auto-TTL: 24 Hours</span>
        </div>
      </div>

      {/* ─── SEARCH & FILTER ──────────────────────────────────────────────── */}
      <div className="glass-card p-4 flex flex-col md:flex-row gap-4 items-center bg-white">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by species or coordinates..." 
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-safari-gold/50 text-slate-900 font-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* ─── SIGHTINGS TABLE ──────────────────────────────────────────────── */}
      <div className="glass-card overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Animal Type</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Detection Time</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Source</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                // LOADING STATE
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-safari-gold"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredSightings.length === 0 ? (
                // EMPTY STATE
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-medium italic">
                    The jungle is quiet. No active sightings reported.
                  </td>
                </tr>
              ) : (
                filteredSightings.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 group-hover:text-safari-gold transition-colors">{s.animalType}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <MapPin className="w-4 h-4 text-safari-gold" />
                        <span className="text-sm font-medium">{s.location}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      {new Date(s.reportedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="w-3 h-3 text-slate-400" />
                        <span className="text-xs font-bold text-slate-600 uppercase tracking-tight">{s.source}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {/* Cascading badges for Status and Verification */}
                      <div className="flex flex-col gap-1">
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest w-fit border",
                          s.status === 'Approved' ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                          s.status === 'Pending' ? "bg-amber-50 text-amber-600 border-amber-100" : "bg-rose-50 text-rose-600 border-rose-100"
                        )}>
                          {s.status}
                        </span>
                        {s.verified && (
                          <span className="bg-blue-50 text-blue-600 border border-blue-100 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest w-fit">Verified Asset</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Action: Map Preview Overlay */}
                        <button 
                          onClick={() => { setPreviewSighting(s); setIsPreviewOpen(true); }}
                          className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-safari-gold hover:bg-white transition-all shadow-sm"
                          title="Zoom to Marker"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        
                        {/* Action: Approve (Conditional) */}
                        {s.status === 'Pending' && (
                          <button 
                            onClick={() => handleAction(s.id, 'approve')}
                            className="p-2 rounded-lg bg-emerald-50 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
                            title="Confirm & Publish"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        
                        {/* Action: Mark as Official Verification */}
                        {!s.verified && (
                          <button 
                            onClick={() => handleAction(s.id, 'verify')}
                            className="p-2 rounded-lg bg-blue-50 text-blue-500 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                            title="Official Verification"
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </button>
                        )}
                        
                        {/* Action: Purge Record */}
                        <button 
                          onClick={() => setConfirmDeleteId(s.id)}
                          className="p-2 rounded-lg bg-rose-50 text-slate-400 hover:text-rose-600 hover:bg-rose-100 transition-all shadow-sm"
                          title="Discard Report"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── MAP PREVIEW COMPONENT ────────────────────────────────────────── */}
      <AnimatePresence>
        {isPreviewOpen && previewSighting && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-safari-dark/70 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-2xl overflow-hidden shadow-2xl bg-white border-2 border-white"
            >
              {/* Mock Cartography Visualization */}
              <div className="aspect-video relative bg-slate-900 overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-repeat"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div 
                    initial={{ y: -50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: 'spring', damping: 10 }}
                    className="relative"
                  >
                    <MapPin className="w-16 h-16 text-rose-500 drop-shadow-[0_0_15px_rgba(244,63,94,0.5)]" />
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-rose-500 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap shadow-xl">
                      {previewSighting.animalType} Detected
                    </div>
                  </motion.div>
                </div>
                <button 
                  onClick={() => setIsPreviewOpen(false)}
                  className="absolute top-6 right-6 p-2 bg-white/10 backdrop-blur-xl text-white rounded-full hover:bg-white/30 transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Detail Breakdown */}
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h3 className="text-2xl font-black text-slate-900">{previewSighting.animalType} Profile</h3>
                  <span className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-black text-slate-500 font-mono tracking-tighter">
                    COORDS: {previewSighting.lat}, {previewSighting.lng}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Geolocation Area</p>
                    <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                       <MapPin className="w-4 h-4 text-safari-gold" />
                       {previewSighting.location}
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Reporting Unit</p>
                    <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                       <User className="w-4 h-4 text-safari-gold" />
                       {previewSighting.source} Field Team
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                    onClick={() => setIsPreviewOpen(false)}
                    className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-all"
                  >
                    Return to Feed
                  </button>
                  {previewSighting.status === 'Pending' && (
                    <button 
                      onClick={() => { handleAction(previewSighting.id, 'approve'); setIsPreviewOpen(false); }}
                      className="flex-1 py-4 bg-emerald-500 text-white rounded-xl font-black uppercase tracking-widest text-xs hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20"
                    >
                      Authorize Publication
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODALS ────────────────────────────────────────────────────────── */}
      <ConfirmationModal
        isOpen={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={() => confirmDeleteId && handleAction(confirmDeleteId, 'delete')}
        title="Purge Sighting Payload"
        message="Are you sure you want to permanently erase this sighting record? This will revoke access from all mobile clients."
        confirmLabel="Purge Record"
        variant="danger"
      />
    </div>
  );
}
