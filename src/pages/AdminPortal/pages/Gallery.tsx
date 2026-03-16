// ─── Park Gallery Management ────────────────────────────────────────────────
// Visual assets are key to attracting tourists. This module allows staff to 
// curate the public "Safari Moments" gallery by adding promotional photography 
// or removing dated/low-quality submissions.

import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Plus, Trash2, Calendar, ExternalLink, X } from 'lucide-react';
import { api } from '../services/api';
import { cn } from '../utils';
import type { ToastType } from '../components/Toast';

export default function Gallery({ showToast }: { showToast: (msg: string, type?: ToastType) => void }) {
  // ─── GALLERY STATE ───────────────────────────────────────────────────────
  
  // images: list of curated photo objects (url, title, date)
  const [images, setImages] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  
  // Modal visibility and "New Image" form buffer
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageTitle, setNewImageTitle] = useState('');
  const [adding, setAdding] = useState(false);

  /**
   * fetchGallery
   * Syncs the local state with the central asset database.
   */
  const fetchGallery = async () => {
    setLoading(true);
    try {
      const data = await api.getGallery();
      setImages(data.images);
    } catch (error) {
      showToast('Failed to fetch gallery images', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  /**
   * handleAddImage
   * Appends a new image URL to the public gallery.
   */
  const handleAddImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newImageUrl.trim()) return;

    setAdding(true);
    try {
      await api.addGalleryImage({ url: newImageUrl, title: newImageTitle });
      showToast('Visual asset indexed successfully!');
      setNewImageUrl(''); // Reset buffer
      setNewImageTitle('');
      setIsModalOpen(false); // Close modal
      fetchGallery(); // Refresh view
    } catch (error) {
      showToast('Asset sync failure: Failed to add image', 'error');
    } finally {
      setAdding(false);
    }
  };

  /**
   * handleRemoveImage
   * Removes a photo from the public-facing gallery.
   */
  const handleRemoveImage = async (id: string) => {
    if (!confirm('SECURITY: Are you sure you want to purge this image from the public gallery?')) return;

    try {
      await api.removeGalleryImage(id);
      showToast('Asset removed from registry.');
      fetchGallery();
    } catch (error) {
      showToast('Cleanup failure: Failed to remove image', 'error');
    }
  };

  // RENDER: Loading Spinner
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-safari-gold"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* ─── GALLERY HEADER ─────────────────────────────────────────────────── */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Visual Asset Registry</h2>
          <p className="text-slate-500 text-sm font-medium">Curate promotional content and high-quality guest sightings.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 bg-safari-gold text-safari-dark rounded-xl font-bold shadow-lg shadow-safari-gold/20 hover:bg-safari-gold/90 transition-all group"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
          Index New Photo
        </button>
      </div>

      {/* ─── IMAGE GRID ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {images.map((img) => (
          <div key={img.id} className="glass-card overflow-hidden group hover:border-safari-gold/20 transition-all bg-white">
            {/* Visual Preview with Hover Actions */}
            <div className="aspect-video relative overflow-hidden bg-slate-100">
              <img 
                src={img.url} 
                alt={img.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              {/* Overlay controls rendered only on hover */}
              <div className="absolute inset-0 bg-safari-dark/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                <button 
                  onClick={() => window.open(img.url, '_blank')}
                  className="p-2 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white/40 transition-colors shadow-lg"
                  title="View Source"
                >
                  <ExternalLink className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => handleRemoveImage(img.id)}
                  className="p-2 rounded-full bg-rose-500/20 backdrop-blur-md text-rose-500 hover:bg-rose-500/40 transition-colors shadow-lg"
                  title="Remove Asset"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            {/* Asset Metadata */}
            <div className="p-4 border-t border-slate-50">
              <h3 className="font-bold text-slate-900 line-clamp-1 group-hover:text-safari-gold transition-colors">{img.title}</h3>
              <div className="flex items-center gap-2 mt-2 text-slate-400">
                <Calendar className="w-3 h-3" />
                <span className="text-[10px] font-black uppercase tracking-widest">{img.date}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ─── ADD ASSET MODAL OVERLAY ───────────────────────────────────────── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-safari-dark/60 backdrop-blur-xl transition-all">
          <div className="glass-card w-full max-w-md p-8 shadow-2xl bg-white ring-8 ring-white/5">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-900">Sync New Visual</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleAddImage} className="space-y-6">
              {/* Field 1: Source */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Asset URL (HTTPS Only)</label>
                <input 
                  type="url" 
                  placeholder="Paste direct image link..." 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-safari-gold text-slate-900 font-medium"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  required
                />
              </div>

              {/* Field 2: Description */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Caption / Index Title</label>
                <input 
                  type="text" 
                  placeholder="Describe the moment..." 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-safari-gold text-slate-900 font-medium"
                  value={newImageTitle}
                  onChange={(e) => setNewImageTitle(e.target.value)}
                  required
                />
              </div>

              {/* Submission Target */}
              <div className="pt-4">
                <button 
                  type="submit" 
                  disabled={adding || !newImageUrl.trim()}
                  className="w-full py-4 bg-safari-gold text-safari-dark rounded-xl font-black text-lg hover:bg-safari-gold/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {adding ? (
                    <div className="w-5 h-5 border-2 border-safari-dark/30 border-t-safari-dark rounded-full animate-spin"></div>
                  ) : (
                    <Plus className="w-5 h-5" />
                  )}
                  Upload to Registry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
