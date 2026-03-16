// ─── System Operational Settings ──────────────────────────────────────────────
// This module provides a high-level configuration panel for the YALA360 
// platform. Administrators can adjust park entry limits, financial parameters 
// (platform fees), and operational hours which directly affect the public 
// booking engine.

import React, { useEffect, useState } from 'react';
import { Settings, Sliders, Save, RefreshCw, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import type { ToastType } from '../components/Toast';
import ConfirmationModal from '../components/ConfirmationModal';

export default function SystemSettings({ showToast }: { showToast: (msg: string, type?: ToastType) => void }) {
  // ─── COMPONENT STATE ──────────────────────────────────────────────────────
  
  // settings: local buffer for system configuration values
  const [settings, setSettings] = useState<any>(null);
  
  const [loading, setLoading] = useState(true);
  
  // UX State: tracks asynchronous network operations
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);
  
  // Modal visibility
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  
  // message: inline success/error feedback for the user
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  /**
   * INITIAL LOAD: Pulls the persistent config from the cloud database.
   */
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await api.getSettings();
        setSettings(data.settings);
      } catch (error) {
        console.error("Failed to fetch settings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  /**
   * handleSave
   * Commits the buffered changes back to the server. 
   * Updates take effect immediately for new bookings.
   */
  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await api.updateSettings(settings);
      showToast('Global configuration updated successfully!');
    } catch (error) {
      showToast('Commit failure: Failed to update cloud settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  /**
   * handleClearCache
   * Purges pre-rendered data and image caches. 
   * Useful when updating map markers or gallery images to force a client refresh.
   */
  const handleClearCache = async () => {
    setClearing(true);
    try {
      const res = await api.clearCache();
      showToast(res.message);
    } catch (error) {
      showToast('Cache purge failed: System busy or unauthorized.', 'error');
    } finally {
      setClearing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-safari-gold"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* ─── UI FEEDBACK BANNER ─────────────────────────────────────────────── */}
      {message && (
        <div className={`p-4 rounded-xl flex items-center gap-3 shadow-sm ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
        }`}>
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm font-bold">{message.text}</p>
        </div>
      )}

      {/* ─── SETTINGS LAYOUT ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Sidebar: Sub-category selection */}
        <div className="space-y-2">
          {[
            { label: 'Safari Operational Rules', icon: Sliders, active: true },
          ].map((item) => (
            <button
              key={item.label}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all shadow-sm ${
                item.active ? 'bg-safari-gold text-safari-dark font-black' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </div>

        {/* Main Panel: Interactive Configuration Forms */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass-card p-8">
            <h2 className="text-xl font-black text-slate-900 mb-8 border-b border-slate-100 pb-4">Operational Rule Engine</h2>
            
            <div className="space-y-8">
              {/* Parameter 1: Entry Quota */}
              <div className="space-y-4">
                <div className="flex justify-between items-center group">
                  <div>
                    <h4 className="font-black text-slate-900 group-hover:text-safari-gold transition-colors">Max Jeeps per Slot</h4>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Hard limit for simultaneous park occupancy</p>
                  </div>
                  <input 
                    type="number" 
                    className="w-20 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-center text-safari-gold font-black focus:border-safari-gold outline-none"
                    value={settings.maxJeepsPerSlot}
                    onChange={(e) => setSettings({ ...settings, maxJeepsPerSlot: parseInt(e.target.value) })}
                  />
                </div>
                <div className="h-px bg-slate-100"></div>
                
                {/* Parameter 2: Commission Calculation */}
                <div className="flex justify-between items-center group">
                  <div>
                    <h4 className="font-black text-slate-900 group-hover:text-safari-gold transition-colors">Platform Fee (%)</h4>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Automatic deduction from total booking price</p>
                  </div>
                  <input 
                    type="number" 
                    className="w-20 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-center text-safari-gold font-black focus:border-safari-gold outline-none"
                    value={settings.platformFee}
                    onChange={(e) => setSettings({ ...settings, platformFee: parseFloat(e.target.value) })}
                  />
                </div>
                <div className="h-px bg-slate-100"></div>

                {/* Parameter 3: Gate Hours */}
                <div className="space-y-4">
                  <h4 className="font-black text-slate-900">Park Gate Hours</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Opening Time</label>
                      <input 
                        type="time" 
                        className="w-full px-3 py-4 bg-slate-50 border border-slate-200 rounded-lg text-safari-gold font-black" 
                        value={settings.openingTime}
                        onChange={(e) => setSettings({ ...settings, openingTime: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Closing Time</label>
                      <input 
                        type="time" 
                        className="w-full px-3 py-4 bg-slate-50 border border-slate-200 rounded-lg text-safari-gold font-black" 
                        value={settings.closingTime}
                        onChange={(e) => setSettings({ ...settings, closingTime: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex gap-4 pt-4">
                <button 
                  className="flex-1 py-4 bg-safari-gold text-safari-dark rounded-xl font-black text-lg hover:bg-safari-gold/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-xl shadow-safari-gold/20"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <div className="w-5 h-5 border-2 border-safari-dark/30 border-t-safari-dark rounded-full animate-spin"></div>
                  ) : (
                    <Save className="w-5 h-5" />
                  )}
                  Save Global State
                </button>
                <button 
                  className="px-6 py-4 bg-slate-100 text-slate-500 rounded-xl font-black hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                  onClick={() => setIsResetModalOpen(true)}
                >
                  <RefreshCw className="w-5 h-5" />
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* ─── DANGER ZONE: IRREVERSIBLE IMPACT ──────────────────────────────── */}
          <div className="glass-card p-6 bg-rose-50 border-rose-200 ring-4 ring-rose-50/50">
            <h3 className="font-black text-rose-600 mb-2 uppercase tracking-widest text-xs">Security: Danger Zone</h3>
            <p className="text-sm text-slate-500 mb-4 font-medium">Warning: Actions in this quadrant have immediate, park-wide impact.</p>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={handleClearCache}
                disabled={clearing}
                className="px-4 py-2 bg-white text-rose-600 border border-rose-100 rounded-lg text-xs font-black hover:bg-rose-600 hover:text-white transition-all disabled:opacity-50 flex items-center gap-2 shadow-sm"
              >
                {clearing && <RefreshCw className="w-3 h-3 animate-spin" />}
                Purge Compute Cache
              </button>
              <button 
                className={cn(
                  "px-4 py-2 rounded-lg text-xs font-black transition-all shadow-sm border",
                  settings.maintenanceMode 
                    ? "bg-rose-600 text-white border-rose-700" 
                    : "bg-white text-rose-600 border-rose-100 hover:bg-rose-50"
                )}
                onClick={() => setSettings({ ...settings, maintenanceMode: !settings.maintenanceMode })}
              >
                {settings.maintenanceMode ? 'Deactivate Maintenance Mode' : 'Activate Lockdown (Maint)'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── OVERLAYS ───────────────────────────────────────────────────────── */}
      <ConfirmationModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={() => {
          // Hard-reset local buffer to known defaults
          setSettings({
            maxJeepsPerSlot: 50,
            platformFee: 15,
            openingTime: '06:00',
            closingTime: '18:00',
            maintenanceMode: false
          });
          showToast('Buffer reset to factory defaults. Click Save to commit.');
        }}
        title="Reset Configuration"
        message="Are you sure you want to discard all custom operational rules? This will revert the park entry and fee logic to factory settings."
        confirmLabel="Reset to Defaults"
        variant="warning"
      />
    </div>
  );
}
