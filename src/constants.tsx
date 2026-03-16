// ─── YALA360 Static / Seed Data ───────────────────────────────────────────────
// This file holds all the static mock data used by the frontend before the
// real backend API is connected. It also exports shared constants like
// time slots and crowd density helpers.

// Import type aliases from types.ts — using "import type" ensures these are
// only used at compile time and stripped from the final JavaScript bundle
import type { Personnel, Sighting, Review, GalleryImage } from './types';

// Import the SafariType constant so we can reference named values like
// SafariType.MORNING instead of hard-coding strings like 'Morning Safari'
import { SafariType } from './types';

// ─── Mock Drivers ─────────────────────────────────────────────────────────────
// Static list of drivers displayed on the booking page before the API is ready.
// Each driver has an id, name, role, rating, years of experience, and a photo URL.
export const DRIVERS: Personnel[] = [
  { id: 'd1', name: 'Aruna Perera', role: 'driver', rating: 4.9, experience: '12 Years', image: 'https://picsum.photos/seed/driver1/400/500' },
  { id: 'd2', name: 'Sunil Silva',  role: 'driver', rating: 4.7, experience: '8 Years',  image: 'https://picsum.photos/seed/driver2/400/500' },
  { id: 'd3', name: 'Kamal Bandara',role: 'driver', rating: 4.5, experience: '5 Years',  image: 'https://picsum.photos/seed/driver3/400/500' },
];

// ─── Mock Guides ──────────────────────────────────────────────────────────────
// Static list of wildlife guides available for selection during booking.
export const GUIDES: Personnel[] = [
  { id: 'g1', name: 'Nalin Gamage',  role: 'guide', rating: 5.0, experience: '15 Years', image: 'https://picsum.photos/seed/guide1/400/500' },
  { id: 'g2', name: 'Sajith Kumara', role: 'guide', rating: 4.8, experience: '10 Years', image: 'https://picsum.photos/seed/guide2/400/500' },
];

// ─── Mock Sightings ───────────────────────────────────────────────────────────
// Recent wildlife sightings shown on the Map page.
// Coordinates are percentages (0–100) representing position on the park map image.
export const MOCK_SIGHTINGS: Sighting[] = [
  { id: 's1', animal: 'Leopard',       location: 'Zone 1 - Block A',  time: '06:30 AM', coordinates: { x: 25, y: 30 } },
  { id: 's2', animal: 'Elephant Herd', location: 'Zone 2 - Lake',     time: '08:15 AM', coordinates: { x: 60, y: 45 } },
  { id: 's3', animal: 'Sloth Bear',    location: 'Zone 1 - Rocky Path',time: '05:45 PM', coordinates: { x: 40, y: 70 } },
];

// ─── Mock Reviews ─────────────────────────────────────────────────────────────
// Sample guest reviews shown on the Reviews page. These will be replaced by
// live Firestore data once the backend is connected.
export const MOCK_REVIEWS: Review[] = [
  { id: 'r1', bookingId: 'BK101', userName: 'Julian M.',  rating: 5, comment: 'Exquisite experience. The crowd management was noticeably better than our last visit.', type: SafariType.MORNING, date: '2024-05-10' },
  { id: 'r2', bookingId: 'BK102', userName: 'Sarah L.',   rating: 4, comment: 'Beautiful sightings. Our guide was incredibly knowledgeable.',                           type: SafariType.EVENING, date: '2024-05-12' },
];

// ─── Mock Gallery Images ──────────────────────────────────────────────────────
// Sample photos shown in the Guest Gallery. URLs point to placeholder images
// from picsum.photos — each "seed" value produces a consistent unique image.
export const MOCK_GALLERY: GalleryImage[] = [
  { id: 'i1', bookingId: 'BK101', url: 'https://picsum.photos/seed/yala1/800/600', category: 'Leopards',  caption: 'Dawn patrol in Zone 1.' },
  { id: 'i2', bookingId: 'BK102', url: 'https://picsum.photos/seed/yala2/800/600', category: 'Elephants', caption: 'Gentle giants by the lake.' },
  { id: 'i3', bookingId: 'BK103', url: 'https://picsum.photos/seed/yala3/800/600', category: 'Birds',     caption: 'The colorful Painted Stork.' },
  { id: 'i4', bookingId: 'BK104', url: 'https://picsum.photos/seed/yala4/800/600', category: 'Landscape', caption: 'Sunset over the park.' },
];

// ─── Time Slots Per Safari Type ───────────────────────────────────────────────
// Maps each safari type to the available start times a tourist can pick from.
// The booking page uses this to populate the time slot dropdown.
export const TIME_SLOTS = {
  [SafariType.MORNING]:  ['06:00 AM', '06:30 AM', '07:00 AM'], // Early morning slots
  [SafariType.EVENING]:  ['02:30 PM', '03:00 PM', '03:30 PM'], // Afternoon/evening slots
  [SafariType.FULL_DAY]: ['06:00 AM'],                          // Full day always starts at 6 AM
};

// ─── Crowd Density Mock Function ──────────────────────────────────────────────
// Simulates crowd density for a given date + time slot combination.
// Uses a simple hash (based on string length) to deterministically return
// one of three density levels without needing a real API call.
// Replace this with an actual API call once the backend is ready.
export const CROWD_DENSITY_MOCK = (date: string, slot: string) => {
  // Combine the date and slot into one string and get its character count
  const hash = (date + slot).length;

  // Divide the hash into 3 buckets to simulate varying density
  if (hash % 3 === 0) return 'HIGH';   // Crowded — many jeeps expected
  if (hash % 3 === 1) return 'MEDIUM'; // Moderate number of visitors
  return 'LOW';                         // Quiet — ideal for an exclusive experience
};
