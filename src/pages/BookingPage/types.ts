import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface SafariType {
  id: string;
  title: string;
  timeRange: string;
  description: string;
  highlights: string[];
  image: string;
  price: number;
}

export interface TimeSlot {
  id: string;
  timeRange: string;
  currentDensity: number;
  expectedDensity: number;
}

export interface Driver {
  id: string;
  name: string;
  photo: string;
  rating: number;
  safarisCompleted: number;
  experience: number;
  capacity: number;
  vehicleModel: string;
  skills: string[];
  available: boolean;
}

export interface Guide {
  id: string;
  name: string;
  photo: string;
  rating: number;
  experience: number;
  languages: string[];
  description: string;
  specialties: string[];
}

export interface BookingDetails {
  safariType: string;
  date: Date;
  timeSlot: string;
  visitors: {
    fullName: string;
    email: string;
    phone: string;
    country: string;
    count: number;
    specialRequests: string;
  };
  selectedDrivers: string[];
  selectedGuides: string[];
  paymentMethod: 'online' | 'onsite';
}
