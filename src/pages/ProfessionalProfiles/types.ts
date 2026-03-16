/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'Driver' | 'Guide';

export type Status = 'Available' | 'On Safari' | 'Booked Today' | 'Offline';

export interface JeepInfo {
  model: string;
  capacity: number;
  features: string[];
  comfortRating: number;
  photoUrl: string;
}

export interface Review {
  id: string;
  reviewerName: string;
  rating: number;
  message: string;
  date: string;
}

export interface Photo {
  id: string;
  url: string;
  caption: string;
  category: 'Wildlife' | 'Jeep' | 'Tourist';
}

export interface Profile {
  id: string;
  name: string;
  role: Role;
  photoUrl: string;
  rating: number;
  reviewCount: number;
  status: Status;
  availabilityNote: string;
  experienceYears: number;
  totalSafaris: number;
  languages: string[];
  specializations?: string[];
  wildlifeExpertise?: string[];
  jeep?: JeepInfo;
  stats: {
    averageRating: number;
    repeatTourists: number;
  };
  ratingBreakdown: {
    [key: number]: number; // 5 -> 80, 4 -> 15, etc.
  };
  reviews: Review[];
  gallery: Photo[];
}
