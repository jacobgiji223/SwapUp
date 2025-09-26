
import { Timestamp } from 'firebase/firestore';

export interface Skill {
  id: string; // Firestore document ID
  userId: string; // Corresponds to User uid
  name: string;
  description: string;
  category: string;
  creditsPerHour: number;
  teacherName: string; // Denormalized data
  teacherAvatar: string; // Denormalized data
  teacherLocation: string; // Denormalized data
  lat: number;
  lng: number;
}

export interface User {
  uid: string; // Firebase Auth UID
  name: string;
  avatarUrl: string;
  email: string;
  location: string;
  lat: number;
  lng: number;
  memberSince: Timestamp;
  credits: number;
  skillsOffered: string[]; // array of skill IDs
  bio: string;
  rating: number;
  openToVolunteering: boolean;
  volunteeringSkills: string[]; // array of skill IDs
}

export interface Review {
  id: string;
  fromUserId: string;
  toUserId:string;
  skillId: string;
  rating: number;
  comment: string;
  date: Timestamp;
}

export interface Swap {
  id: string;
  learnerId: string;
  teacherId: string;
  skillId: string;
  status: 'pending' | 'accepted' | 'completed' | 'declined';
  date: Timestamp;
}

export enum Page {
  Home = 'Home',
  Browse = 'Browse',
  Dashboard = 'Dashboard',
  Profile = 'Profile',
  Login = 'Login',
  NgoVolunteers = 'NgoVolunteers',
}