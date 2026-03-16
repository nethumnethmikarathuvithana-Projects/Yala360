// ─── Map Asset & Location Management ────────────────────────────────────────
// This highly flexible component manages different types of persistent map 
// markers: Attractions, Hotels, and Restaurants. It features a custom 
// coordinate picker, status toggles (Active/Featured), and content metadata 
// management (descriptions, images, external links).

import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Plus, 
  Search, 
  Filter, 
  Edit2, 
  Trash2, 
  Eye, 
  CheckCircle2, 
  XCircle,
  Star,
  ExternalLink,
  Image as ImageIcon,
  X,
  ChevronLeft,
  ChevronRight,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from '../../services/api';
import { cn } from '../../utils';
import type { ToastType } from '../../components/Toast';
import ConfirmationModal from '../../components/ConfirmationModal';

// Location: Represents a physical point of interest on the Yala map
interface Location {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  status: 'Active' | 'Inactive' | 'Featured'; // Featured markers are highlighted on guest app
  verified: boolean;
  lastUpdated: string;
  description: string;
  type: 'attraction' | 'hotel' | 'restaurant';
  externalLink?: string;
  imageUrl?: string;
}

interface MapLocationManagerProps {
  type: 'attraction' | 'hotel' | 'restaurant';
  title: string;
  showToast: (msg: string, type?: ToastType) => void;
}

export default function MapLocationManager({ type, title, showToast }: MapLocationManagerProps) {
  // ─── COMPONENT STATE ──────────────────────────────────────────────────────
  
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & Search state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // UI Controls (Modals/Previews)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewLocation, setPreviewLocation] = useState<Location | null>(null);

  // formData: Buffer for Add/Edit operations
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    lat: 6.3500, // Default Yala center approx
    lng: 81.4000,
    category: '',
    status: 'Active' as 'Active' | 'Inactive' | 'Featured',
    verified: false,
    externalLink: '',
    imageUrl: ''
  });

  /**
   * fetchLocations
   * Retrieves markers filtered by type (Attraction/Hotel/etc) and search params.
   */
  const fetchLocations = async () => {
    setLoading(true);
    try {
      const data = await api.getMapLocations({ type, search, status: statusFilter });
      setLocations(data.locations);
    } catch (error) {
      showToast('Failed to fetch map assets', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, [type, search, statusFilter]);

  /**
   * handleOpenModal
   * Prepares the form for either a Fresh Entry or updating an Existing Asset.
   */
  const handleOpenModal = (location?: Location) => {
    if (location) {
      setEditingLocation(location);
      setFormData({
        name: location.name,
        description: location.description,
        lat: location.lat,
        lng: location.lng,
        category: location.category,
        status: location.status,
        verified: location.verified,
        externalLink: location.externalLink || '',
        imageUrl: location.imageUrl || ''
      });
    } else {
      setEditingLocation(null);
      setFormData({
        name: '',
        description: '',
        lat: 6.3500,
        lng: 81.4000,
        category: type.charAt(0).toUpperCase() + type.slice(1),
        status: 'Active',
        verified: false,
        externalLink: '',
        imageUrl: ''
      });
    }
    setIsModalOpen(true);
  };

  /**
   * handleSubmit
   * Commits the form data to the cloud registry.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingLocation) {
        await api.updateMapLocation(editingLocation.id, { ...formData, type });
        showToast('Map asset updated successfully');
      } else {
        await api.addMapLocation({ ...formData, type });
        showToast('New map asset indexed successfully');
      }
      setIsModalOpen(false);
      fetchLocations();
    } catch (error) {
      showToast('Registry update failure', 'error');
    }
  };

   /**
   * handleDelete
   * Permant removal of the coordinate and metadata from the map.
   */
   const handleDelete = async (id: string) => {
    try {
      await api.deleteMapLocation(id);
      showToast('Asset purged from map registry');
      fetchLocations();
    } catch (error) {
      showToast('Cleanup failed: Unable to remove asset', 'error');
    }
  };

  /**
   * toggleStatus
   * Fast-action toggle between Active/Inactive for visibility control.
   */
  const toggleStatus = async (location: Location) => {
    const newStatus = location.status === 'Inactive' ? 'Active' : 'Inactive';
    try {
      await api.updateMapLocation(location.id, { status: newStatus });
      showToast(`Location set to ${newStatus}`);
      fetchLocations();
    } catch (error) {
      showToast('Status swap failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* ─── COMPONENT HEADER ──────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">{title} Dashboard</h1>
          <p className="text-slate-500 text-sm font-medium">Manage the coordinate database and public visibility of {type} assets.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-6 py-3 bg-safari-gold text-safari-dark rounded-xl font-black shadow-xl shadow-safari-gold/20 hover:bg-safari-gold/90 transition-all group"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
          Index New {type.toUpperCase()}
        </button>
      </div>

      {/* ─── FILTERS & CONTROLS ────────────────────────────────────────────── */}
      <div className="glass-card p-4 flex flex-col md:flex-row gap-4 items-center bg-white">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder={`Filter ${type}s by name or keyword...`} 
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-safari-gold text-slate-900 font-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-48">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select 
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-safari-gold text-slate-900 font-black text-xs appearance-none uppercase tracking-widest cursor-pointer"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Entities</option>
              <option value="Active">Operational</option>
              <option value="Inactive">Offline</option>
              <option value="Featured">Premium/Featured</option>
            </select>
          </div>
        </div>
      </div>

      {/* ─── DATA GRID ────────────────────────────────────────────────────── */}
      <div className="glass-card overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset Profile</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">GPS Coordinates</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Live Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trust Level</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Admin Tools</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                // LOADING
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-safari-gold"></div></div>
                  </td>
                </tr>
              ) : locations.length === 0 ? (
                // NO RESULTS
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-medium italic">No assets indexed under these parameters.</td>
                </tr>
              ) : (
                locations.map((loc) => (
                  <tr key={loc.id} className="hover:bg-slate-50/50 transition-colors group">
                    {/* ASSET PREVIEW */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-safari-gold border border-slate-200 shadow-inner group-hover:bg-white transition-colors">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-black text-slate-900 group-hover:text-safari-gold transition-colors">{loc.name}</p>
                          <p className="text-[10px] text-slate-500 truncate max-w-[200px] font-medium italic">{loc.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-black uppercase tracking-tighter text-slate-600">{loc.category}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-[10px] font-mono text-slate-400 uppercase font-black">
                        <p className="text-slate-600">{loc.lat.toFixed(4)}N</p>
                        <p>{loc.lng.toFixed(4)}E</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest border",
                        loc.status === 'Active' ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                        loc.status === 'Featured' ? "bg-amber-50 text-amber-600 border-amber-100 shadow-sm" : "bg-slate-50 text-slate-400 border-slate-100"
                      )}>
                        {loc.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {loc.verified ? (
                        <div className="flex items-center gap-1 text-blue-600">
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Verified</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-slate-300">
                          <XCircle className="w-4 h-4" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Unvetted</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Map Zoom Action */}
                        <button 
                          onClick={() => { setPreviewLocation(loc); setIsPreviewOpen(true); }}
                          className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-safari-gold hover:bg-white transition-all shadow-sm"
                          title="Interactive Preview"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {/* Edit Action */}
                        <button 
                          onClick={() => handleOpenModal(loc)}
                          className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-white transition-all shadow-sm"
                          title="Edit Metadata"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {/* Quick Toggle Visibility */}
                        <button 
                          onClick={() => toggleStatus(loc)}
                          className={cn(
                            "p-2 rounded-lg bg-slate-50 transition-all shadow-sm",
                            loc.status === 'Inactive' ? "text-emerald-500 hover:bg-emerald-50" : "text-amber-500 hover:bg-amber-50"
                          )}
                          title={loc.status === 'Inactive' ? "Restore to Map" : "Move to Vault (Hide)"}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                        {/* Nuclear Removal */}
                        <button 
                          onClick={() => setConfirmDeleteId(loc.id)}
                          className="p-2 rounded-lg bg-rose-50 text-slate-300 hover:text-rose-600 hover:bg-rose-100 transition-all shadow-sm"
                          title="Purge Permanent"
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
        
        {/* COMPONENT FOOTER: Metadata Summary */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Index Snapshot: {locations.length} Entities found</p>
          <div className="flex gap-2">
            <button className="p-2 rounded-lg bg-white border border-slate-200 opacity-50 cursor-not-allowed"><ChevronLeft className="w-4 h-4" /></button>
            <button className="p-2 rounded-lg bg-white border border-slate-200 opacity-50 cursor-not-allowed"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      </div>

      {/* ─── OVERLAYS & MODALS ────────────────────────────────────────────── */}
      <ConfirmationModal
        isOpen={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={() => confirmDeleteId && handleDelete(confirmDeleteId)}
        title="Purge Asset Index"
        message="This operation will physically erase the coordinate signature and accompanying content from the park database. Proceed with caution."
        confirmLabel="Purge Asset"
        variant="danger"
      />

      {/* COMPONENT: ASSET EDITOR (ADD/EDIT) ─── */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-safari-dark/60 backdrop-blur-xl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="glass-card w-full max-w-4xl max-h-[90vh] overflow-y-auto p-8 shadow-2xl bg-white border-2 border-white ring-8 ring-white/5"
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-6">
                <div>
                  <h3 className="text-2xl font-black text-slate-900">{editingLocation ? 'Modify Existing Index' : 'Initialize New Asset'}</h3>
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Entity Classification: {type}</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-full bg-slate-50 text-slate-400 hover:text-slate-900 transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* LEFT: TEXTUAL METADATA */}
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Official Designation (Name)</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:border-safari-gold focus:bg-white transition-all text-slate-900 font-bold outline-none"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Public Description / Bio</label>
                    <textarea 
                      rows={3}
                      className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:border-safari-gold focus:bg-white transition-all text-slate-900 font-medium resize-none leading-relaxed outline-none"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lat Coordinate</label>
                      <input 
                        type="number" step="0.000001"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs font-black text-safari-gold"
                        value={formData.lat}
                        onChange={(e) => setFormData({ ...formData, lat: parseFloat(e.target.value) })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lng Coordinate</label>
                      <input 
                        type="number" step="0.000001"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs font-black text-safari-gold"
                        value={formData.lng}
                        onChange={(e) => setFormData({ ...formData, lng: parseFloat(e.target.value) })}
                        required
                      />
                    </div>
                  </div>

                  {/* Classification & Status Management */}
                  <div className="grid grid-cols-2 gap-6 p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Sub-Genre</label>
                      <input 
                        type="text" 
                        className="w-full px-0 py-1 bg-transparent border-none text-slate-900 font-bold outline-none"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Index Priority</label>
                      <select 
                        className="w-full px-0 py-1 bg-transparent border-none text-slate-900 font-black cursor-pointer outline-none"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      >
                        <option value="Active">Operational</option>
                        <option value="Inactive">Storage Only</option>
                        <option value="Featured">Premium/Home</option>
                      </select>
                    </div>
                  </div>

                  {/* Verification Toggle */}
                  <div className="flex items-center gap-4 p-4 bg-blue-50/50 rounded-2xl border border-blue-100 ring-4 ring-blue-50/20">
                    <div className="flex-1">
                      <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Verify Authenticity</p>
                      <p className="text-[10px] text-slate-500 font-medium">Grants the blue checkmark badge on public UI.</p>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setFormData({ ...formData, verified: !formData.verified })}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative border-2",
                        formData.verified ? "bg-emerald-500 border-emerald-600 shadow-lg shadow-emerald-500/20" : "bg-slate-300 border-slate-400"
                      )}
                    >
                      <div className={cn(
                        "absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all shadow-md",
                        formData.verified ? "left-6" : "left-0.5"
                      )} />
                    </button>
                  </div>
                </div>

                {/* RIGHT: INTERACTIVE CARTOGRAPHY & VISUALS */}
                <div className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Interactive Coordinate Picker</label>
                    <div className="aspect-square bg-slate-900 rounded-3xl border-4 border-slate-100 relative overflow-hidden group cursor-crosshair shadow-2xl"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = (e.clientX - rect.left) / rect.width;
                        const y = (e.clientY - rect.top) / rect.height;
                        // Transform 0-1 range to Park Geolocation box
                        const newLat = 6.4 + (1 - y) * 0.1;
                        const newLng = 81.4 + x * 0.1;
                        setFormData({ ...formData, lat: parseFloat(newLat.toFixed(6)), lng: parseFloat(newLng.toFixed(6)) });
                      }}
                    >
                      {/* Grid Layers */}
                      <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                      <div className="absolute inset-0 grid grid-cols-10 grid-rows-10 pointer-events-none">
                        {Array.from({ length: 100 }).map((_, i) => (
                          <div key={i} className="border-[0.5px] border-white/5"></div>
                        ))}
                      </div>
                      
                      {/* Active Pin visualization */}
                      <motion.div 
                        animate={{ 
                          left: `${((formData.lng - 81.4) / 0.1) * 100}%`,
                          top: `${(1 - (formData.lat - 6.4) / 0.1) * 100}%`
                        }}
                        className="absolute w-12 h-12 -ml-6 -mt-10 pointer-events-none z-10"
                      >
                        <MapPin className="w-12 h-12 text-safari-gold fill-safari-gold/20 drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]" />
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-safari-gold text-safari-dark text-[8px] font-black rounded-lg shadow-xl tracking-tighter">
                          SYNC POINT
                        </div>
                      </motion.div>

                      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-white/10 backdrop-blur-xl rounded-full text-[9px] font-black uppercase text-white tracking-widest border border-white/10 shadow-lg">
                        Tap grid to anchor coordinates
                      </div>
                    </div>
                  </div>

                  {/* VISUAL ASSET MANAGEMENT */}
                  <div className="space-y-4">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Media Indexing</label>
                    <div className="grid grid-cols-1 gap-4">
                      <div className="aspect-video bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-3 relative overflow-hidden group shadow-inner">
                        {formData.imageUrl ? (
                          <>
                            <img src={formData.imageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button 
                                type="button" 
                                onClick={() => setFormData({ ...formData, imageUrl: '' })}
                                className="px-4 py-2 bg-white text-rose-600 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-xl"
                              >
                                Revoke Image Access
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="p-4 rounded-2xl bg-white shadow-lg text-slate-300"><ImageIcon className="w-8 h-8" /></div>
                            <input 
                              type="text" 
                              placeholder="Paste Global CDN / URL"
                              className="absolute inset-0 opacity-0 cursor-pointer"
                              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                            />
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Add Photographic Proof</p>
                          </>
                        )}
                      </div>
                      <div className="relative">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          type="url" 
                          placeholder="Official Website / Link Access"
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium focus:border-safari-gold outline-none"
                          value={formData.externalLink}
                          onChange={(e) => setFormData({ ...formData, externalLink: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Form Terminal Controls */}
                  <div className="flex gap-4 pt-4 border-t border-slate-100">
                    <button 
                      type="button" 
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-all shadow-sm"
                    >
                      Abort Sync
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 py-4 bg-safari-gold text-safari-dark rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-safari-gold/90 transition-all shadow-xl shadow-safari-gold/20"
                    >
                      Commit to Registry
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* COMPONENT: INTERACTIVE PREVIEW ─── */}
      <AnimatePresence>
        {isPreviewOpen && previewLocation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-safari-dark/80 backdrop-blur-xl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass-card w-full max-w-2xl overflow-hidden shadow-2xl bg-white border-4 border-white"
            >
              <div className="aspect-video relative bg-slate-900">
                 <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                 <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
                       <MapPin className="w-16 h-16 text-safari-gold drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]" />
                    </motion.div>
                 </div>
                 <button onClick={() => setIsPreviewOpen(false)} className="absolute top-6 right-6 p-2 bg-white/10 text-white rounded-full hover:bg-white/30 transition-all"><X className="w-6 h-6" /></button>
                 
                 {/* Floating Summary Card on the map */}
                 <div className="absolute bottom-6 left-6 right-6 p-6 bg-white/95 backdrop-blur-xl rounded-3xl border border-white flex items-center justify-between shadow-2xl">
                    <div>
                       <h4 className="text-xl font-black text-slate-900">{previewLocation.name}</h4>
                       <p className="text-[10px] text-slate-500 font-mono font-black uppercase tracking-tighter">Loc: {previewLocation.lat}N / {previewLocation.lng}E</p>
                    </div>
                    {previewLocation.externalLink && (
                       <a href={previewLocation.externalLink} target="_blank" rel="noopener noreferrer" className="p-4 rounded-2xl bg-safari-gold text-safari-dark hover:scale-110 active:scale-95 transition-all shadow-lg shadow-safari-gold/20"><Globe className="w-5 h-5" /></a>
                    )}
                 </div>
              </div>
              <div className="p-10 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                   <span className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-500 shadow-inner">{previewLocation.category}</span>
                   {previewLocation.verified && <div className="flex items-center gap-1.5 text-blue-600 text-xs font-black uppercase tracking-widest"><CheckCircle2 className="w-5 h-5" /> Official Asset</div>}
                </div>
                <p className="text-slate-600 text-sm font-medium leading-relaxed italic">"{previewLocation.description}"</p>
                <div className="pt-6 border-t border-slate-50 text-center">
                   <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Registry ID: {previewLocation.id} • Last Sync: {previewLocation.lastUpdated}</p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
