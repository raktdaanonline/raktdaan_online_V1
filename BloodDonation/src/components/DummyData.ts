import { Heart, Search, Calendar, PlusCircle, Activity, Award } from 'lucide-react-native';

export const QUICK_ACTIONS = [
  { id: '1', title: 'Find Donor', icon: Search, color: '#E53935', screen: 'FindDonor' },
  { id: '2', title: 'Request Blood', icon: PlusCircle, color: '#3F51B5', screen: 'RequestBlood' },
  { id: '3', title: 'Blood Banks', icon: Activity, color: '#009688', screen: 'BloodBanks' },
  { id: '4', title: 'Donation Camps', icon: Calendar, color: '#FF9800', screen: 'Camps' },
];

export const BLOOD_GROUPS = [
  { id: '1', group: 'A+', donors: '128' },
  { id: '2', group: 'A-', donors: '24' },
  { id: '3', group: 'B+', donors: '96' },
  { id: '4', group: 'B-', donors: '18' },
  { id: '5', group: 'AB+', donors: '42' },
  { id: '6', group: 'AB-', donors: '8' },
  { id: '7', group: 'O+', donors: '154' },
  { id: '8', group: 'O-', donors: '35' },
];

export const BENEFITS = [
  {
    id: '1',
    title: 'Save Lives',
    desc: 'One single donation can save up to three lives in emergency situations.',
    icon: Heart,
  },
  {
    id: '2',
    title: 'Free Health Check',
    desc: 'Get a mini-physical including blood pressure, pulse, temperature, and iron levels check.',
    icon: Activity,
  },
  {
    id: '3',
    title: 'Help Community',
    desc: 'Be a local hero and help maintain a stable blood supply for your community.',
    icon: Award,
  },
];

export const CAMPS = [
  {
    id: '1',
    _id: 'dummy-1',
    title: 'City Center Mega Camp',
    venue: 'Central Plaza, Sector 4',
    location: 'Central Plaza, Sector 4',
    date: '2026-06-12T09:00:00.000Z',
    status: 'upcoming',
    slotsLeft: 45,
    organizerName: 'Red Cross India',
    organizerContact: '9876543210',
  },
  {
    id: '2',
    _id: 'dummy-2',
    title: 'Red Cross Special Drive',
    venue: 'Community Hall, North District',
    location: 'Community Hall, North District',
    date: '2026-06-15T10:00:00.000Z',
    status: 'upcoming',
    slotsLeft: 80,
    organizerName: 'City Hospital',
    organizerContact: '9123456789',
  },
  {
    id: '3',
    _id: 'dummy-3',
    title: 'University Blood Drive',
    venue: 'Student Center Lawn',
    location: 'Student Center Lawn',
    date: '2026-06-20T08:30:00.000Z',
    status: 'upcoming',
    slotsLeft: 120,
    organizerName: 'Student Union',
    organizerContact: '9988776655',
  },
];

export const TESTIMONIALS = [
  {
    id: '1',
    name: 'Sarah Jenkins',
    role: 'Recipient',
    text: 'The emergency blood request saved my mother during her heart surgery. Eternally grateful to the anonymous donor.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
  },
  {
    id: '2',
    name: 'Michael Chang',
    role: 'Regular Donor',
    text: 'Donating blood here is incredibly easy. The app helps me track my next donation date and alerts me of nearby needs.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  },
];
