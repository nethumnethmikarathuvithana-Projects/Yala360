// ─── Driver Personnel Management ──────────────────────────────────────────────
// This module allows administrators to audit, approve, and manage the fleet 
// of safari drivers. It provides status tracking (Available, On Safari, Offline) 
// and administrative actions like performance-based suspension or removal.

import React, { useEffect, useState } from 'react';
import { 
  Star, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  Edit3, 
  BarChart3,
  MoreVertical,
  Search
} from 'lucide-react';
import { api } from '../services/api';
import { cn } from '../utils';
import type { ToastType } from '../components/Toast';
import ConfirmationModal from '../components/ConfirmationModal';

// Status labels with contextual colors for the driver table
const STATUS_BADGES: Record<string, string> = {
  'Available': 'bg-emerald-50 text-emerald-600 border-emerald-100',
  'On Safari': 'bg-purple-50 text-purple-600 border-purple-100',
  'Offline': 'bg-slate-50 text-slate-500 border-slate-200',
};

export default function Drivers({ showToast }: { showToast: (msg: string, type?: ToastType) => void }) {
  // ─── COMPONENT STATE ──────────────────────────────────────────────────────
  
  // drivers: list of all registered driver profiles
  const [drivers, setDrivers] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // confirmAction: tracks which driver and which action (suspend/remove) is being confirmed
  const [confirmAction, setConfirmAction] = useState<{ id: string; type: 'suspend' | 'remove' } | null>(null);

  /**
   * fetchDrivers
   * Fetches the latest driver fleet data from the administrative API.
   */
  const fetchDrivers = async () => {
    setLoading(true);
    try {
      const data = await api.getDrivers();
      setDrivers(data.drivers);
    } catch (error) {
      console.error("Failed to fetch drivers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  /**
   * handleApprove
   * Manually verifies a new driver registration, moving them from 'Pending' to 'Available'.
   */
  const handleApprove = async (id: string) => {
    try {
      await api.approveDriver(id);
      showToast('Driver approved successfully');
      fetchDrivers();
    } catch (error) {
      showToast('Failed to approve driver', 'error');
    }
  };

   /**
   * handleSuspend
   * Temporary disabling of a driver's ability to accept bookings (e.g., for maintenance).
   */
   const handleSuspend = async (id: string) => {
    try {
      await api.suspendDriver(id);
      showToast('Driver suspended');
      fetchDrivers();
    } catch (error) {
      showToast('Failed to suspend driver', 'error');
    }
  };

  /**
   * handleRemove
   * Permanent deletion of a driver's account and historical data from the active registry.
   */
  const handleRemove = async (id: string) => {
    try {
      await api.removeDriver(id);
      showToast('Driver account removed permanently');
      fetchDrivers();
    } catch (error) {
      showToast('Failed to remove driver', 'error');
    }
  };

  // CLIENT-SIDE FILTERING: Responsive search by Driver Name or ID
  const filteredDrivers = drivers.filter(driver => 
    driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    driver.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* ─── TOOLS HEADER ─────────────────────────────────────────────────── */}
      <div className="flex justify-between items-center">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search drivers..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-safari-gold/50 text-slate-900 font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => showToast('Driver onboarding workflow coming soon.')}
          className="px-6 py-2 bg-safari-gold text-safari-dark rounded-xl font-bold hover:bg-safari-gold/90 transition-all shadow-sm"
        >
          Register New Driver
        </button>
      </div>

      {/* ─── DRIVER REGISTRY TABLE ────────────────────────────────────────── */}
      <div className="glass-card overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Driver Info</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Rating</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Vehicle</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Total Safaris</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              // Loading Transition
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-safari-gold"></div>
                  </div>
                </td>
              </tr>
            ) : filteredDrivers.length === 0 ? (
              // No Results found
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-500 font-medium">No drivers found.</td>
              </tr>
            ) : filteredDrivers.map((driver) => (
              <tr key={driver.id} className="hover:bg-slate-50 transition-colors">
                {/* 1. Identity Segment */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-safari-gold border border-slate-200 font-bold">
                      {driver.name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{driver.name || 'Unknown'}</p>
                      <p className="text-xs text-slate-500 font-mono">ID: {driver.id}</p>
                    </div>
                  </div>
                </td>
                
                {/* 2. Performance Metric */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-safari-gold fill-safari-gold" />
                    <span className="text-sm font-bold text-slate-900">{driver.rating}</span>
                  </div>
                </td>
                
                {/* 3. Vehicle Specifications */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-slate-400" />
                    <div>
                      <p className="text-sm text-slate-700 font-medium">{driver.vehicleType}</p>
                      <p className="text-xs text-slate-500">Cap: {driver.vehicleCapacity} Seats</p>
                    </div>
                  </div>
                </td>
                
                {/* 4. Experience Level */}
                <td className="px-6 py-4">
                  <span className="text-sm text-slate-700 font-bold">{driver.totalSafaris}</span>
                </td>
                
                {/* 5. Operational Status */}
                <td className="px-6 py-4">
                  <span className={cn(
                    "text-[10px] font-bold px-3 py-1 rounded-full border uppercase tracking-wider",
                    STATUS_BADGES[driver.status] || "bg-slate-100 text-slate-600 border-slate-200"
                  )}>
                    {driver.status}
                  </span>
                </td>
                
                {/* 6. Admin Control Actions */}
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      className="p-2 rounded-lg bg-slate-100 text-emerald-600 hover:bg-emerald-50 transition-all" 
                      title="Approve Driver"
                      onClick={() => handleApprove(driver.id)}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button 
                      className="p-2 rounded-lg bg-slate-100 text-rose-600 hover:bg-rose-50 transition-all" 
                      title="Terminate Account"
                      onClick={() => setConfirmAction({ id: driver.id, type: 'remove' })}
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => showToast('Profile editor coming soon.')}
                      className="p-2 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-all"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ─── MODALS ────────────────────────────────────────────────────────── */}
      <ConfirmationModal
        isOpen={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction?.type === 'remove') handleRemove(confirmAction.id);
          if (confirmAction?.type === 'suspend') handleSuspend(confirmAction.id);
        }}
        title={confirmAction?.type === 'remove' ? "Remove Driver Account" : "Suspend Driver"}
        message={confirmAction?.type === 'remove' 
          ? "CRITICAL: Are you sure you want to remove this driver permanently? This will delete all their records, ratings, and vehicle data."
          : "Are you sure you want to suspend this driver? They will be immediately blocked from the mobile app."}
        confirmLabel={confirmAction?.type === 'remove' ? "Remove Permanently" : "Suspend Driver"}
        variant="danger"
      />
    </div>
  );
}
