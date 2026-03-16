// ─── YALA360 Shared Types ─────────────────────────────────────────────────────
// This file defines all shared TypeScript types and interfaces used across
// the frontend. Centralizing types here avoids duplication and keeps the
// codebase consistent.

// ─── SafariType Enum-like Constant ───────────────────────────────────────────
// Instead of a TypeScript enum (which isn't allowed with erasableSyntaxOnly),
// we use a plain object with "as const" to make the values readonly and type-safe.
export const SafariType = {
  MORNING: 'Morning Safari',  // Morning session — typically 5:30 AM to 11:30 AM
  EVENING: 'Evening Safari',  // Evening session — typically 2:30 PM to 6:30 PM
  FULL_DAY: 'Full Day Safari' // Full day — complete park coverage
} as const;

// Derive the type from the object values so we can use it as a strict type
// e.g. SafariType can only be 'Morning Safari' | 'Evening Safari' | 'Full Day Safari'
export type SafariType = typeof SafariType[keyof typeof SafariType];

// ─── CrowdDensity Enum-like Constant ─────────────────────────────────────────
// Represents how crowded the park is at a given time slot
export const CrowdDensity = {
  LOW: 'Low',      // Fewer vehicles — best for close wildlife encounters
  MEDIUM: 'Medium', // Moderate vehicle count — still a good experience
  HIGH: 'High'     // Peak hour — many vehicles — less exclusive feel
} as const;

// Derive strict type from the constant values (same pattern as SafariType)
export type CrowdDensity = typeof CrowdDensity[keyof typeof CrowdDensity];

// ─── Booking Interface ────────────────────────────────────────────────────────
// Represents a single safari booking made by a tourist
export interface Booking {
  id: string;           // Unique booking reference code
  type: SafariType;     // Which safari session was booked
  date: string;         // Date of the safari (ISO string: YYYY-MM-DD)
  timeSlot: string;     // Specific time slot within the safari session
  visitors: number;     // Number of tourists in the group
  jeeps: number;        // Number of jeeps required (based on visitor count)
  driverId?: string;    // Assigned driver ID (optional — may not be assigned yet)
  guideId?: string;     // Assigned guide ID (optional)
  status: 'confirmed' | 'pending'; // Whether payment & confirmation is complete
}

// ─── Personnel Interface ──────────────────────────────────────────────────────
// Represents a driver or guide on the platform
export interface Personnel {
  id: string;            // Unique identifier (e.g. 'd1', 'g1')
  name: string;          // Full name of the driver or guide
  role: 'driver' | 'guide'; // Whether this person drives or guides
  rating: number;        // Average star rating out of 5
  experience: string;    // Human-readable experience (e.g. '12 Years')
  image: string;         // URL to their profile photo
}

// ─── Sighting Interface ───────────────────────────────────────────────────────
// Represents a reported wildlife sighting in the park
export interface Sighting {
  id: string;            // Unique sighting ID
  animal: string;        // Type of animal spotted (e.g. 'Leopard')
  location: string;      // Description of where in the park (e.g. 'Zone 1 - Block A')
  time: string;          // Time of sighting (e.g. '06:30 AM')
  coordinates: { x: number; y: number }; // Position on the park map overlay (percentage)
}

// ─── Review Interface ─────────────────────────────────────────────────────────
// Represents a guest review submitted after a safari booking
export interface Review {
  id: string;            // Unique review ID
  bookingId: string;     // Links review to the original booking
  userName: string;      // Name of the reviewer
  rating: number;        // Star rating given (1–5)
  comment: string;       // Written feedback from the tourist
  type: SafariType;      // Which type of safari they were reviewing
  date: string;          // When the review was submitted
}

// ─── GalleryImage Interface ───────────────────────────────────────────────────
// Represents a photo submitted to the guest gallery
export interface GalleryImage {
  id: string;            // Unique image ID
  bookingId: string;     // Links image to the booking it came from
  url: string;           // URL to the image (hosted externally)
  category: string;      // Wildlife category (e.g. 'Leopards', 'Birds')
  caption: string;       // Short description of the photo
}
