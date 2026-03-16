// ─── Professional Profiles (Personnel Discovery) ──────────────────────────────
// This page provides a searchable and filterable directory of all drivers and 
// guides. It features a master-detail view where selecting a professional 
// reveals their full biography, jeep details, and verified reviews.

import React, { useState, useEffect } from 'react';
import {
  Star,
  MapPin,
  Languages,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Camera,
  Binoculars,
  Trophy,
  ChevronRight,
  X,
  Info,
  Award,
  MessageSquare,
  Image as ImageIcon,
  Edit,
  UserX,
  BarChart3,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { Profile, Status, Role } from './types';
import { mockDrivers, mockGuides, allProfiles } from './mockData';

// ─── DESIGN SYSTEM TOKENS ───────────────────────────────────────────────────

const COLORS = {
  deepGreen: '#1B3022',
  sandBeige: '#F5F2ED',
  mutedGold: '#C5A059',
  available: '#10B981',
  onSafari: '#F59E0B',
  booked: '#3B82F6',
  offline: '#6B7280',
};

// ─── UTILITY COMPONENTS ──────────────────────────────────────────────────────

/**
 * StatusBadge Component
 * Shows real-time availability status for a professional.
 */
const StatusBadge = ({ status }: { status: Status }) => {
  const config = {
    Available: { color: COLORS.available, label: 'Available' },
    'On Safari': { color: COLORS.onSafari, label: 'On Safari' },
    'Booked Today': { color: COLORS.booked, label: 'Booked Today' },
    Offline: { color: COLORS.offline, label: 'Offline' },
  };

  const { color, label } = config[status];

  return (
    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
      <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: color }} />
      <span className="text-xs font-medium text-white uppercase tracking-wider">{label}</span>
    </div>
  );
};

/**
 * StarRating Component
 * Renders a row of gold stars based on the profile rating.
 */
const StarRating = ({ rating, count }: { rating: number, count?: number }) => (
  <div className="flex items-center gap-1">
    {[...Array(5)].map((_, i) => (
      <Star
        key={i}
        size={16}
        fill={i < Math.floor(rating) ? COLORS.mutedGold : 'transparent'}
        color={i < Math.floor(rating) ? COLORS.mutedGold : '#D1D5DB'}
      />
    ))}
    <span className="ml-1 text-sm font-semibold text-gray-900">{rating.toFixed(1)}</span>
    {/* Optional review count next to stars */}
    {count !== undefined && <span className="text-sm text-gray-500">({count} reviews)</span>}
  </div>
);

/**
 * StatCard Component
 * Displays a single metric (e.g. Years of Exp) with a counting animation.
 */
const StatCard = ({ label, value, icon: Icon, suffix = '' }: { label: string, value: number, icon: any, suffix?: string }) => {
  const [displayValue, setDisplayValue] = useState(0);

  // EFFECT: Animate the number counting up when the component mounts
  useEffect(() => {
    let start = 0;
    const end = value;
    const duration = 1500;
    const increment = end / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setDisplayValue(end);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center"
    >
      <div className="w-12 h-12 rounded-full bg-[#F5F2ED] flex items-center justify-center mb-4">
        <Icon size={24} color={COLORS.deepGreen} />
      </div>
      <div className="text-3xl font-bold text-gray-900 mb-1">
        {displayValue}{suffix}
      </div>
      <div className="text-xs font-medium text-gray-400 uppercase tracking-widest">{label}</div>
    </motion.div>
  );
};

// ─── PROFILE VIEW (DETAIL PANEL) ─────────────────────────────────────────────

const ProfileContent = ({ profile, onBack, onToggleRole }: { profile: Profile, onBack: () => void, onToggleRole: () => void }) => {
  return (
    <div className="w-full max-w-6xl mx-auto py-12 px-4">
      {/* ─── NAVIGATION BAR ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-[#1B3022] font-bold hover:text-[#C5A059] transition-colors"
        >
          <X size={20} className="rotate-45" />
          Back to Listings
        </button>

        {/* Toggle between Driver and Guide roles (Demo purpose) */}
        <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-100">
          <button
            onClick={onToggleRole}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${profile.role === 'Driver' ? 'bg-[#1B3022] text-white' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Driver
          </button>
          <button
            onClick={onToggleRole}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${profile.role === 'Guide' ? 'bg-[#1B3022] text-white' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Guide
          </button>
        </div>
      </div>

      {/* ─── HEADER HERO ────────────────────────────────────────────────────── */}
      {/* Contains photo, name, role, and key highlights */}
      <section className="relative rounded-3xl overflow-hidden bg-[#1B3022] text-white p-8 md:p-12 mb-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-1/3 h-full opacity-10 pointer-events-none">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full fill-current">
            <path d="M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-46.2C87.4,-33.3,90,-17.7,89.1,-2.5C88.2,12.7,83.8,27.5,75.4,40.1C67,52.7,54.6,63.1,40.8,70.5C27,77.9,11.8,82.3,-2.8,87.1C-17.4,91.9,-31.4,97.1,-44.6,93.2C-57.8,89.3,-70.2,76.3,-78.9,61.7C-87.6,47.1,-92.6,30.9,-93.4,14.8C-94.2,-1.3,-90.8,-17.3,-83.4,-31.5C-76,-45.7,-64.6,-58.1,-51.1,-65.7C-37.6,-73.3,-22,-76.1,-6.3,-75.1C9.4,-74.1,18.8,-69.3,44.7,-76.4Z" transform="translate(100 100)" />
          </svg>
        </div>

        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
          {/* Profile Photo with Status Overlay */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="relative"
          >
            <div className="w-48 h-48 rounded-full border-4 border-[#C5A059] overflow-hidden shadow-xl">
              <img
                src={profile.photoUrl}
                alt={profile.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
              <StatusBadge status={profile.status} />
            </div>
          </motion.div>

          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
              <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight">{profile.name}</h1>
              <span className="px-3 py-1 rounded-lg bg-[#C5A059] text-white text-xs font-bold uppercase tracking-widest">
                {profile.role}
              </span>
            </div>

            <StarRating rating={profile.rating} count={profile.reviewCount} />

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8 max-w-2xl mt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Trophy size={20} color={COLORS.mutedGold} />
                </div>
                <div>
                  <div className="text-xs text-white/50 uppercase tracking-wider">Experience</div>
                  <div className="font-semibold">{profile.experienceYears} Years</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Binoculars size={20} color={COLORS.mutedGold} />
                </div>
                <div>
                  <div className="text-xs text-white/50 uppercase tracking-wider">Safaris</div>
                  <div className="font-semibold">{profile.totalSafaris}+ Completed</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Languages size={20} color={COLORS.mutedGold} />
                </div>
                <div>
                  <div className="text-xs text-white/50 uppercase tracking-wider">Languages</div>
                  <div className="font-semibold">{profile.languages.join(', ')}</div>
                </div>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => alert(`Selected ${profile.name}`)}
              className="bg-[#C5A059] hover:bg-[#B48F48] text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 transition-colors shadow-lg"
            >
              Select This {profile.role}
              <ArrowRight size={20} />
            </motion.button>
          </div>
        </div>
      </section>

      {/* ─── BODY CONTENT ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Biography, Expertise, and Reviews */}
        <div className="lg:col-span-2 space-y-8">

          {/* Availability Alert Panel */}
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Clock size={20} color={COLORS.deepGreen} />
                Real-time Availability
              </h2>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS.available }} />
                <span className="text-sm font-medium text-gray-600">{profile.availabilityNote}</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#F5F2ED] border border-[#E4E0D6] flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0">
                <Info size={20} color={COLORS.deepGreen} />
              </div>
              <p className="text-sm text-gray-700">
                This {profile.role.toLowerCase()} is currently {profile.status.toLowerCase()}. You can book them for future dates or check back later for immediate availability.
              </p>
            </div>
          </section>

          {/* DRIVER-SPECIFIC: Vehicle details and features */}
          {profile.role === 'Driver' && profile.jeep && (
            <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <ShieldCheck size={24} color={COLORS.deepGreen} />
                Safari Jeep Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="rounded-2xl overflow-hidden shadow-md">
                  <img
                    src={profile.jeep.photoUrl}
                    alt={profile.jeep.model}
                    className="w-full h-64 object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{profile.jeep.model}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Users size={16} color={COLORS.deepGreen} />
                      <span className="text-sm text-gray-600">Capacity: {profile.jeep.capacity} Passengers</span>
                    </div>
                  </div>
                  {/* Jeep comfort features (e.g. Wi-Fi, Water) */}
                  <div className="flex flex-wrap gap-2">
                    {profile.jeep.features.map((feature, i) => (
                      <span key={i} className="px-3 py-1.5 rounded-lg bg-[#F5F2ED] text-[#1B3022] text-xs font-semibold">
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* GUIDE-SPECIFIC: Expertise areas (e.g. Bird Watching) */}
          {profile.role === 'Guide' && profile.specializations && (
            <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Award size={24} color={COLORS.deepGreen} />
                Guide Specializations
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profile.specializations.map((spec, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 rounded-2xl bg-[#F5F2ED] border border-[#E4E0D6]">
                    <CheckCircle2 size={20} color={COLORS.deepGreen} />
                    <span className="font-medium text-gray-900">{spec}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Verified Guest Reviews List */}
          <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <MessageSquare size={24} color={COLORS.deepGreen} />
                Tourist Reviews
              </h2>
            </div>

            <div className="space-y-8">
              {profile.reviews.map((review) => (
                <div key={review.id} className="pb-8 border-b border-gray-100 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#F5F2ED] flex items-center justify-center text-[#1B3022] font-bold">
                        {review.reviewerName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900">{review.reviewerName}</div>
                        <div className="text-xs text-gray-400">{review.date}</div>
                      </div>
                    </div>
                    <StarRating rating={review.rating} />
                  </div>
                  <p className="text-gray-600 leading-relaxed italic">"{review.message}"</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Key Statistics and Performance Chart */}
        <div className="space-y-8">
          {/* Metrics summary boxes */}
          <div className="grid grid-cols-1 gap-4">
            <StatCard label="Average Rating" value={profile.rating} icon={Star} suffix="" />
            <StatCard label="Safaris Completed" value={profile.totalSafaris} icon={Binoculars} suffix="+" />
            <StatCard label="Years of Experience" value={profile.experienceYears} icon={Calendar} suffix="" />
          </div>

          {/* Rating Summary progress bars */}
          <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <BarChart3 size={20} color={COLORS.deepGreen} />
              Rating Summary
            </h2>
            <div className="space-y-4">
              {[5, 4, 3, 2, 1].map((star) => (
                <div key={star} className="flex items-center gap-4">
                  <div className="flex items-center gap-1 w-8">
                    <span className="text-sm font-bold text-gray-600">{star}</span>
                    <Star size={12} fill={COLORS.mutedGold} color={COLORS.mutedGold} />
                  </div>
                  {/* Percentage Bar */}
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${profile.ratingBreakdown[star]}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className="h-full bg-[#C5A059]"
                    />
                  </div>
                  <div className="w-10 text-right">
                    <span className="text-xs font-bold text-gray-400">{profile.ratingBreakdown[star]}%</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

// ─── LISTING PAGE (GRID VIEW) ────────────────────────────────────────────────

const ListingPage = ({ onSelectProfile }: { onSelectProfile: (p: Profile) => void }) => {
  // filter: tracks 'All', 'Driver', or 'Guide' filter selection
  const [filter, setFilter] = useState<Role | 'All'>('All');

  // profiles: holds the array of professional profiles fetched from the API
  const [profiles, setProfiles] = useState<Profile[]>([]);

  const [loading, setLoading] = useState(true);

  // EFFECT: Fetch the profile directory from the backend on mount
  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const response = await fetch('/api/profiles');
        const data = await response.json();
        setProfiles(data);
      } catch (error) {
        console.error("Error fetching profiles:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfiles();
  }, []);

  // Filter the profiles based on the selected role tab
  const filteredProfiles = filter === 'All'
    ? profiles
    : profiles.filter(p => p.role === filter);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-24 px-4 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-12 px-4">
      {/* Header with Title and Filter Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#1B3022] mb-4">Our Safari Experts</h1>
          <p className="text-gray-600 max-w-xl">Meet the most experienced drivers and wildlife guides in Yala. Hand-picked for their expertise, safety, and passion for nature.</p>
        </div>

        {/* Filter Switcher */}
        <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-gray-100 self-start md:self-auto">
          {['All', 'Driver', 'Guide'].map((role) => (
            <button
              key={role}
              onClick={() => setFilter(role as any)}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${filter === role ? 'bg-[#1B3022] text-white shadow-md' : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              {role}s
            </button>
          ))}
        </div>
      </div>

      {/* ─── GRID OF PROFILE CARDS ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProfiles.map((profile) => (
          <motion.div
            key={profile.id}
            whileHover={{ y: -10 }}
            onClick={() => onSelectProfile(profile)}
            className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-gray-100 cursor-pointer group"
          >
            {/* Thumbnail Image Area */}
            <div className="relative h-64 overflow-hidden">
              <img
                src={profile.photoUrl}
                alt={profile.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 right-4">
                <StatusBadge status={profile.status} />
              </div>
              <div className="absolute bottom-4 left-4">
                <span className="px-3 py-1 rounded-lg bg-[#C5A059] text-white text-[10px] font-bold uppercase tracking-widest">
                  {profile.role}
                </span>
              </div>
            </div>

            {/* Card Body Text */}
            <div className="p-8">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-2xl font-serif font-bold text-[#1B3022]">{profile.name}</h3>
                <div className="flex items-center gap-1">
                  <Star size={16} fill={COLORS.mutedGold} color={COLORS.mutedGold} />
                  <span className="font-bold text-sm">{profile.rating}</span>
                </div>
              </div>

              <p className="text-sm text-gray-500 mb-6 line-clamp-2">
                {profile.experienceYears} years of experience with over {profile.totalSafaris} successful safaris.
              </p>

              {/* Footer: Languages and "View Profile" link */}
              <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                  <Languages size={14} />
                  {profile.languages.slice(0, 2).join(', ')}
                </div>
                <div className="text-[#C5A059] font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                  View Profile <ArrowRight size={16} />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  // view: switches between the master 'listing' grid and the 'profile' detail view
  const [view, setView] = useState<'listing' | 'profile'>('listing');

  // selectedProfile: tracks which person's details are currently being viewed
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);

  // Transition to the detail view and reset scroll position to top
  const handleSelectProfile = (profile: Profile) => {
    setSelectedProfile(profile);
    setView('profile');
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-[#F5F2ED] font-sans text-gray-900 pt-20">
      <main className="relative">
        <AnimatePresence mode="wait">
          {view === 'listing' ? (
            <motion.div
              key="listing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ListingPage onSelectProfile={handleSelectProfile} />
            </motion.div>
          ) : (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              {selectedProfile && (
                <ProfileContent
                  profile={selectedProfile}
                  onBack={() => setView('listing')}
                  onToggleRole={() => { }} // Internal demo toggle logic omitted for brevity
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
