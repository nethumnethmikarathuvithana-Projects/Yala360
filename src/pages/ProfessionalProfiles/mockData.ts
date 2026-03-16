/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Profile } from './types';

export const mockDriver: Profile = {
  id: 'd1',
  name: 'Anura Perera',
  role: 'Driver',
  photoUrl: 'https://picsum.photos/seed/driver1/400/400',
  rating: 4.9,
  reviewCount: 124,
  status: 'Available',
  availabilityNote: 'Available Now',
  experienceYears: 12,
  totalSafaris: 850,
  languages: ['English', 'Sinhala', 'Tamil'],
  wildlifeExpertise: ['Leopard Specialist', 'Elephant Tracking'],
  jeep: {
    model: 'Toyota Land Cruiser 70 Series',
    capacity: 6,
    features: ['Open Roof Safari Jeep', 'Photography Support Bars', 'Safety Rails', 'Cooler Box'],
    comfortRating: 4.8,
    photoUrl: 'https://picsum.photos/seed/jeep1/600/400',
  },
  stats: {
    averageRating: 4.9,
    repeatTourists: 45,
  },
  ratingBreakdown: {
    5: 85,
    4: 10,
    3: 5,
    2: 0,
    1: 0,
  },
  reviews: [
    {
      id: 'r1',
      reviewerName: 'James Wilson',
      rating: 5,
      message: 'Anura is an incredible driver. He knows the park like the back of his hand. We saw three leopards in one morning!',
      date: 'March 2026',
    },
    {
      id: 'r2',
      reviewerName: 'Sarah Miller',
      rating: 5,
      message: 'Very professional and the jeep was extremely comfortable. Highly recommend for photography enthusiasts.',
      date: 'February 2026',
    },
  ],
  gallery: [
    { id: 'g1', url: 'https://picsum.photos/seed/safari1/800/600', caption: 'Leopard sighting near Block 1', category: 'Wildlife' },
    { id: 'g2', url: 'https://picsum.photos/seed/safari2/800/600', caption: 'Sunset at Yala', category: 'Wildlife' },
    { id: 'g3', url: 'https://picsum.photos/seed/safari3/800/600', caption: 'Our custom safari jeep', category: 'Jeep' },
    { id: 'g4', url: 'https://picsum.photos/seed/safari4/800/600', caption: 'Happy tourists!', category: 'Tourist' },
  ],
};

export const mockGuide: Profile = {
  id: 'g1',
  name: 'Kasun Jayawardena',
  role: 'Guide',
  photoUrl: 'https://picsum.photos/seed/guide1/400/400',
  rating: 5.0,
  reviewCount: 89,
  status: 'On Safari',
  availabilityNote: 'Currently On Safari (Available at 11:30 AM)',
  experienceYears: 8,
  totalSafaris: 420,
  languages: ['English', 'German', 'Sinhala'],
  specializations: ['Leopard Tracking', 'Bird Watching', 'Photography Guidance', 'Wildlife Education'],
  wildlifeExpertise: ['Birding Expert', 'Photography Guide'],
  stats: {
    averageRating: 5.0,
    repeatTourists: 32,
  },
  ratingBreakdown: {
    5: 95,
    4: 5,
    3: 0,
    2: 0,
    1: 0,
  },
  reviews: [
    {
      id: 'r3',
      reviewerName: 'Elena Schmidt',
      rating: 5,
      message: 'Kasun is more than a guide; he is a wildlife encyclopedia. His bird tracking skills are unmatched.',
      date: 'January 2026',
    },
  ],
  gallery: [
    { id: 'g5', url: 'https://picsum.photos/seed/bird1/800/600', caption: 'Rare endemic bird sighting', category: 'Wildlife' },
    { id: 'g6', url: 'https://picsum.photos/seed/guide_action/800/600', caption: 'Explaining elephant behavior', category: 'Tourist' },
  ],
};

export const mockDrivers: Profile[] = [
  mockDriver,
  {
    ...mockDriver,
    id: 'd2',
    name: 'Sunil Dharmasena',
    photoUrl: 'https://picsum.photos/seed/driver2/400/400',
    rating: 4.7,
    reviewCount: 92,
    status: 'Booked Today',
    availabilityNote: 'Booked Today (Available Tomorrow)',
    experienceYears: 15,
    totalSafaris: 1200,
    jeep: {
      ...mockDriver.jeep!,
      model: 'Mahindra Thar Safari Edition',
      photoUrl: 'https://picsum.photos/seed/jeep2/600/400',
    }
  },
  {
    ...mockDriver,
    id: 'd3',
    name: 'Rohan Silva',
    photoUrl: 'https://picsum.photos/seed/driver3/400/400',
    rating: 4.8,
    reviewCount: 156,
    status: 'Available',
    availabilityNote: 'Available Now',
    experienceYears: 10,
    totalSafaris: 720,
  }
];

export const mockGuides: Profile[] = [
  mockGuide,
  {
    ...mockGuide,
    id: 'g2',
    name: 'Nimal Perera',
    photoUrl: 'https://picsum.photos/seed/guide2/400/400',
    rating: 4.9,
    reviewCount: 64,
    status: 'Offline',
    availabilityNote: 'Offline (Returns Monday)',
    experienceYears: 5,
    totalSafaris: 210,
    specializations: ['Elephant Behavior', 'Cultural Tours'],
  }
];

export const allProfiles = [...mockDrivers, ...mockGuides];
