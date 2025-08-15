import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types
export type UserRole = 'guest' | 'applicant' | 'driver' | 'staff' | 'admin';
export type ApplicationStatus = 'pending' | 'reviewing' | 'approved' | 'rejected';
export type JobStatus = 'pending' | 'approved' | 'rejected';
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type EventStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled';

export interface Profile {
  id: string;
  username?: string;
  display_name?: string;
  role: UserRole;
  division_id?: string;
  avatar_url?: string;
  bio?: string;
  discord_username?: string;
  steam_id?: string;
  truckersmp_id?: string;
  hire_date?: string;
  total_distance: number;
  total_jobs: number;
  created_at: string;
  updated_at: string;
}

export interface Division {
  id: string;
  name: string;
  description?: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  user_id: string;
  preferred_division_id?: string;
  age?: number;
  experience_ats?: string;
  experience_trucking?: string;
  why_join?: string;
  availability?: string;
  additional_info?: string;
  status: ApplicationStatus;
  reviewed_by?: string;
  reviewed_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  user_id: string;
  cargo: string;
  origin_city: string;
  destination_city: string;
  distance: number;
  delivery_time: string;
  fuel_used?: number;
  damage_percentage: number;
  screenshot_url?: string;
  notes?: string;
  status: JobStatus;
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  start_location: string;
  end_location: string;
  route_description?: string;
  start_time: string;
  estimated_duration?: string;
  max_participants?: number;
  requirements?: string;
  discord_channel?: string;
  status: EventStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface EventRSVP {
  id: string;
  event_id: string;
  user_id: string;
  status: 'attending' | 'maybe' | 'not_attending';
  checked_in: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
}