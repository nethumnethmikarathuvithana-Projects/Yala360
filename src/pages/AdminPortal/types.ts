// ─── Shared Type Definitions ────────────────────────────────────────────────
// This file centralizes the data structures used across the Admin Portal.
// Maintaining a single source of truth for types ensures consistency between 
// the API services and the UI components.

export type BookingStatus = 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';
export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded';
export type SafariType = 'Morning' | 'Evening' | 'Full Day';
export type DriverStatus = 'Available' | 'On Safari' | 'Offline';
export type GuideStatus = 'Available' | 'On Safari' | 'Offline';

/**
 * Booking: Represents a tourist reservation record.
 */
export interface Booking {
  id: string;
  touristName: string;
  safariType: SafariType;
  date: string;
  visitors: number;
  driverId: string;
  paymentStatus: PaymentStatus;
  status: BookingStatus;
}

/**
 * Driver: Core personnel data for safari vehicle operators.
 */
export interface Driver {
  id: string;
  name: string;
  rating: number;
  totalSafaris: number;
  vehicleType: string;
  vehicleCapacity: number;
  status: DriverStatus;
  rank?: number; // Calculated based on performance algorithm
  experienceYears: number;
  score: number; // Internal ranking score
}

/**
 * Guide: Wildlife experts who accompany drivers and tourists.
 */
export interface Guide {
  id: string;
  name: string;
  rating: number;
  totalSafaris: number;
  specialSkills: string[];
  status: GuideStatus;
}

/**
 * Review: Testimonial data for moderation and display.
 */
export interface Review {
  id: string;
  driverName: string;
  rating: number;
  text: string;
  date: string;
  status: 'Approved' | 'Flagged' | 'Pending';
}

/**
 * DensityData: Analytics for crowd management charts.
 */
export interface DensityData {
  day: string;
  jeeps: number;
  tourists: number;
  safaris: number;
}

/**
 * SuccessData: Comparison metrics for platform adoption charts.
 */
export interface SuccessData {
  day: string;
  yala360: number; // Bookings through our platform
  external: number; // Walk-in or external agency bookings
}
