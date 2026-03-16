// ─── Guest Review Moderation ──────────────────────────────────────────────────
// This module allows administrators to manage social proof. It displays all 
// tourist feedback, providing tools to verify high-quality reviews, flag 
// inappropriate content, or permanently delete spam.

import React, { useEffect, useState } from 'react';
import { Star, CheckCircle2, Flag, Trash2, MessageSquare } from 'lucide-react';
import { api } from '../services/api';
import { cn } from '../utils';
import type { ToastType } from '../components/Toast';
import ConfirmationModal from '../components/ConfirmationModal';

export default function Reviews({ showToast }: { showToast: (msg: string, type?: ToastType) => void }) {
  // ─── COMPONENT STATE ──────────────────────────────────────────────────────
  
  // reviews: collection of feedback entries from the platform
  const [reviews, setReviews] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  
  // confirmDeleteId: tracks which review is pending a deletion confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  /**
   * fetchReviews
   * Pulls the latest pending/moderated reviews from the server.
   */
  const fetchReviews = async () => {
    setLoading(true);
    try {
      const data = await api.getReviews();
      setReviews(data.reviews);
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  /**
   * handleApprove
   * Marks a review as 'Publicly Visible'. This increases the driver's aggregate rating.
   */
  const handleApprove = async (id: string) => {
    try {
      await api.approveReview(id);
      showToast('Review approved and published');
      fetchReviews();
    } catch (error) {
      showToast('Failed to approve review', 'error');
    }
  };

   /**
   * handleDelete
   * Permanent removal of a review from the database.
   */
   const handleDelete = async (id: string) => {
    try {
      await api.deleteReview(id);
      showToast('Review deleted permanently');
      fetchReviews();
    } catch (error) {
      showToast('Failed to delete review', 'error');
    }
  };

  /**
   * handleFlag
   * Marks a review for human inspection (e.g., if it contains profanity or false claims).
   */
  const handleFlag = async (id: string) => {
    try {
      await api.flagReview(id);
      showToast('Review flagged for moderation');
      fetchReviews();
    } catch (error) {
      showToast('Failed to flag review', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* ─── REVIEW GRID ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          // Loading state
          <div className="col-span-full flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-safari-gold"></div>
          </div>
        ) : reviews.length === 0 ? (
          // No pending reviews
          <div className="col-span-full text-center py-12 text-slate-500 font-medium italic">No reviews found in the moderation queue.</div>
        ) : reviews.map((review) => (
          <div key={review.id} className="glass-card p-6 flex flex-col h-full hover:border-safari-gold/20 transition-all">
            {/* Review Header: User Info & Rating */}
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-safari-gold border border-slate-200 font-bold">
                  {review.userName?.charAt(0) || '?'}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{review.userName || 'Anonymous'}</h4>
                  <p className="text-xs text-slate-500">{review.date}</p>
                </div>
              </div>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={cn(
                      "w-3 h-3", 
                      i < review.rating ? "text-safari-gold fill-safari-gold" : "text-slate-200"
                    )} 
                  />
                ))}
              </div>
            </div>
            
            {/* The actual testimonial text */}
            <div className="flex-1 bg-slate-50 rounded-xl p-4 mb-6 italic text-slate-700 text-sm border border-slate-200 leading-relaxed font-medium">
              "{review.comment}"
            </div>
            
            {/* Footer: Status Badge & Admin Tools */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <span className={cn(
                "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded",
                review.flagged ? "bg-rose-50 text-rose-600 border border-rose-100" : "bg-emerald-50 text-emerald-600 border border-emerald-100"
              )}>
                {review.flagged ? 'Flagged' : 'Approved'}
              </span>
              <div className="flex gap-2">
                <button 
                  className="p-2 rounded-lg bg-slate-100 text-emerald-600 hover:bg-emerald-50 transition-all" 
                  title="Approve & Publish"
                  onClick={() => handleApprove(review.id)}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>
                <button 
                  className="p-2 rounded-lg bg-slate-100 text-amber-600 hover:bg-amber-50 transition-all" 
                  title="Flag for Investigation"
                  onClick={() => handleFlag(review.id)}
                >
                  <Flag className="w-4 h-4" />
                </button>
                <button 
                  className="p-2 rounded-lg bg-slate-100 text-rose-600 hover:bg-rose-50 transition-all" 
                  title="Delete Permanently"
                  onClick={() => setConfirmDeleteId(review.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        
        {/* Placeholder for 'No Work Left' */}
        {!loading && reviews.length > 0 && (
          <div className="glass-card p-6 border-dashed border-slate-200 bg-slate-50/30 flex flex-col items-center justify-center text-center gap-4 opacity-70">
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-inner">
              <MessageSquare className="w-6 h-6 text-slate-300" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500">Moderation Complete</p>
              <p className="text-xs text-slate-400">All pending feedback is cleared.</p>
            </div>
          </div>
        )}
      </div>

      {/* ─── MODALS ────────────────────────────────────────────────────────── */}
      <ConfirmationModal
        isOpen={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={() => confirmDeleteId && handleDelete(confirmDeleteId)}
        title="Confirm Deletion"
        message="Are you sure you want to remove this feedback? It will be purged from the database and driver profiles."
        confirmLabel="Delete Review"
        variant="danger"
      />
    </div>
  );
}
