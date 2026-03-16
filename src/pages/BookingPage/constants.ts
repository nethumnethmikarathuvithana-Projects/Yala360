import type { SafariType, Driver, Guide } from './types';

export const SAFARI_TYPES: SafariType[] = [
  {
    id: 'morning',
    title: 'Morning Safari',
    timeRange: '5:30 AM – 11:30 AM',
    description: 'Best time for leopard sightings and early wildlife activity.',
    highlights: ['Leopard Tracking', 'Bird Watching', 'Morning Mist Views'],
    image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&q=80&w=800',
    price: 85
  },
  {
    id: 'evening',
    title: 'Evening Safari',
    timeRange: '2:30 PM – 6:30 PM',
    description: 'Ideal for sunset photography and active animal movement.',
    highlights: ['Sunset Photography', 'Elephant Herds', 'Golden Hour Views'],
    image: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&q=80&w=800',
    price: 75
  },
  {
    id: 'full-day',
    title: 'Full Day Safari',
    timeRange: '5:30 AM – 6:30 PM',
    description: 'Complete wildlife exploration with extended park access.',
    highlights: ['Maximum Park Coverage', 'Picnic Lunch', 'Diverse Ecosystems'],
    image: 'https://images.unsplash.com/photo-1523805081730-6144a777a660?auto=format&fit=crop&q=80&w=800',
    price: 150
  }
];

export const DRIVERS: Driver[] = [
  {
    id: 'd1',
    name: 'Kasun Perera',
    photo: 'https://i.pravatar.cc/150?u=d1',
    rating: 4.9,
    safarisCompleted: 1240,
    experience: 12,
    capacity: 6,
    vehicleModel: 'Toyota Hilux 4x4',
    skills: ['Leopard Tracking', 'Photography Guide'],
    available: true
  },
  {
    id: 'd2',
    name: 'Nimal Silva',
    photo: 'https://i.pravatar.cc/150?u=d2',
    rating: 4.8,
    safarisCompleted: 850,
    experience: 8,
    capacity: 6,
    vehicleModel: 'Land Rover Defender',
    skills: ['Bird Specialist', 'First Aid'],
    available: true
  },
  {
    id: 'd3',
    name: 'Sunil Gamage',
    photo: 'https://i.pravatar.cc/150?u=d3',
    rating: 4.7,
    safarisCompleted: 2100,
    experience: 15,
    capacity: 6,
    vehicleModel: 'Mitsubishi L200',
    skills: ['Night Vision Expert', 'Local History'],
    available: true
  },
  {
    id: 'd4',
    name: 'Aruna Kumara',
    photo: 'https://i.pravatar.cc/150?u=d4',
    rating: 4.9,
    safarisCompleted: 560,
    experience: 5,
    capacity: 6,
    vehicleModel: 'Toyota Land Cruiser',
    skills: ['Leopard Tracking', 'English Fluent'],
    available: true
  }
];

export const GUIDES: Guide[] = [
  {
    id: 'g1',
    name: 'Chaminda Bandara',
    photo: 'https://i.pravatar.cc/150?u=g1',
    rating: 4.9,
    experience: 10,
    languages: ['English', 'German', 'Sinhala'],
    description: 'Expert in wildlife behavior and tracking. Specializes in leopard and sloth bear sightings.',
    specialties: ['Wildlife Tracking', 'Photography', 'Botany']
  },
  {
    id: 'g2',
    name: 'Lakmal Rathnayake',
    photo: 'https://i.pravatar.cc/150?u=g2',
    rating: 4.7,
    experience: 6,
    languages: ['English', 'French', 'Sinhala'],
    description: 'Passionate about bird watching and environmental conservation. Great with families.',
    specialties: ['Bird Watching', 'Family Friendly', 'Conservation']
  }
];
