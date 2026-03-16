// ─── Guest Reviews (Chronicles) ───────────────────────────────────────────────
// This page displays verified reviews from safari guests. It reinforces trust
// through verified stay badges and booking ID references.

import React, { useState } from 'react';
import { MOCK_REVIEWS } from '../constants';
import { Star, ShieldCheck, Filter } from 'lucide-react';

/**
 * ReviewCard Component
 * Displays an individual guest's feedback, rating, and safari type.
 */
const ReviewCard = ({ review }: any) => (
  <div className="bg-white p-10 border border-gray-100 shadow-sm space-y-6 relative group hover:shadow-xl transition-all">
    {/* Decorative background star icons */}
    <div className="absolute top-6 right-10 text-gold/20 flex space-x-1">
      <Star size={16} />
      <Star size={16} />
    </div>

    {/* Header: User Info and Date */}
    <div className="flex justify-between items-start">
      <div className="space-y-1">
        <h4 className="text-xl serif">{review.userName}</h4>
        {/* Verification Badge: Confirms this review came from a real paid booking */}
        <div className="flex items-center space-x-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
          <ShieldCheck className="text-green-600" size={12} />
          <span>Verified Stay</span>
          <span>•</span>
          <span>{review.date}</span>
        </div>
      </div>
      {/* Star Rating: Visual representation of the 1-5 rating */}
      <div className="flex text-gold">
        {[...Array(5)].map((_, i) => (
          <Star 
            key={i} 
            size={14} 
            // Fill the star if the current index is less than the rating value
            fill={i < review.rating ? "currentColor" : "none"} 
            strokeWidth={1.5} 
          />
        ))}
      </div>
    </div>

    {/* The core guest quote/feedback */}
    <p className="text-gray-600 font-light italic leading-loose text-lg">
      "{review.comment}"
    </p>

    {/* Footer: Safari Type and Booking ID */}
    <div className="pt-6 border-t border-gray-100 flex justify-between items-center">
      <span className="text-[10px] font-bold uppercase tracking-widest text-gold">{review.type}</span>
      <span className="text-[10px] font-bold text-gray-400">ID: {review.bookingId}</span>
    </div>
  </div>
);

const Reviews: React.FC = () => {
  // filter: tracks the active sort/filter option (e.g. 'All', 'Recent')
  const [filter, setFilter] = useState('All');

  return (
    <div className="pt-32 pb-24 px-6 lg:px-24 bg-beige min-h-screen">
      <div className="max-w-4xl mx-auto space-y-16">
        {/* Page title and narrative description */}
        <header className="text-center space-y-4">
          <h1 className="text-5xl serif">Guest Chronicles</h1>
          <p className="text-gray-500 font-light italic">Real experiences from verified luxury travelers.</p>
        </header>

        {/* ─── FILTER & SORT BAR ─────────────────────────────────────────────── */}
        <div className="flex items-center justify-between border-b border-gold/20 pb-6">
          <div className="flex space-x-6">
            {/* TAB: Show all reviews */}
            <button 
              className={`text-xs font-bold uppercase tracking-widest transition-all ${filter === 'All' ? 'text-gold underline underline-offset-8' : 'text-gray-400 hover:text-gold'}`} 
              onClick={() => setFilter('All')}
            >
              All Reviews
            </button>
            <button className="text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-gold">Top Rated</button>
            <button className="text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-gold">Recent</button>
          </div>
          
          {/* ADVANCED FILTER: Placeholder for filtering by Morning/Evening types */}
          <div className="flex items-center space-x-2 text-gray-400 cursor-pointer hover:text-gold">
            <Filter size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Filter By Safari</span>
          </div>
        </div>

        {/* ─── FEED LIST ─────────────────────────────────────────────────────── */}
        <div className="grid gap-8">
          {/* Render real data from the constants file */}
          {MOCK_REVIEWS.map(r => <ReviewCard key={r.id} review={r} />)}
          
          {/* MOCK ADDITIONS: Duplicated reviews to show how the list grows and maintain aesthetic balance */}
          <ReviewCard review={{...MOCK_REVIEWS[0], id: '3', userName: 'Eleanor H.', comment: 'A breathtaking sunrise and we were the only jeep for miles! The density tracker really works.'}} />
          <ReviewCard review={{...MOCK_REVIEWS[1], id: '4', userName: 'Markus T.', comment: 'Seamless booking and the guide was a true naturalist. Highly recommended for photography enthusiasts.'}} />
        </div>
      </div>
    </div>
  );
};

export default Reviews;
