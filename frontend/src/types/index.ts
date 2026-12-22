export type RoleName =
  | 'super_admin' | 'founder' | 'executive_director' | 'board_member'
  | 'ministry_admin' | 'national_gate_coordinator' | 'international_gate_coordinator'
  | 'events_manager' | 'missions_manager' | 'daily_word_editor'
  | 'communications_officer' | 'prayer_coordinator' | 'finance_officer'
  | 'accountant' | 'media_manager' | 'content_editor' | 'member';

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  country?: string;
  avatar_url?: string;
  roles: RoleName[];
  permissions: string[];
  email_verified_at?: string | null;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface HeroSlide {
  id: number;
  title: string;
  subtitle: string;
  cta_primary_label: string;
  cta_primary_link: string;
  cta_secondary_label: string;
  cta_secondary_link: string;
  media_type: 'image' | 'video';
  media_url: string;
  fallback_image_url?: string;
  duration_ms: number;
  sort_order: number;
  is_active: boolean;
}

export interface DailyWord {
  id: number;
  title: string;
  scripture_reference: string;
  scripture_text: string;
  content: string;
  author: string;
  featured_image_url?: string;
  audio_url?: string;
  video_url?: string;
  prayer_points?: string;
  published_at: string;
  status: 'draft' | 'review' | 'published' | 'archived';
  is_featured: boolean;
  amen_count?: number;
  comment_count?: number;
}

export interface EventItem {
  id: number;
  title: string;
  slug: string;
  description: string;
  location: string;
  start_date: string;
  end_date?: string;
  start_time?: string;
  end_time?: string;
  banner_url?: string;
  is_featured: boolean;
  is_published: boolean;
  registration_enabled: boolean;
  is_paid: boolean;
  price?: number;
  currency?: string;
  capacity?: number;
  template_key?: string;
}

export interface Mission {
  id: number;
  title: string;
  slug: string;
  location: string;
  gate: string;
  date_label: string;
  description: string;
  highlights: string[];
  lead_minister: string;
  cover_image_url?: string;
  gallery?: string[];
}

export interface Gate {
  id: number;
  type: 'national' | 'international';
  name: string;
  slug: string;
  location: string;
  country?: string;
  leader_name?: string;
  spiritual_significance: string;
  scripture_ref: string;
  scripture_text: string;
  description: string;
  activities: string[];
  focus?: string;
  image_url?: string;
  sort_order: number;
}

export interface Leader {
  id: number;
  name: string;
  title: string;
  role_category: 'executive' | 'board' | 'national_gate' | 'international_gate';
  bio: string;
  photo_url?: string;
  sort_order: number;
  is_published: boolean;
}

export interface Testimony {
  id: number;
  name: string;
  location?: string;
  content: string;
  is_featured: boolean;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface SiteSettings {
  ministry_name: string;
  tagline: string;
  email: string;
  phone_primary: string;
  phone_secondary: string;
  address: string;
  headquarters: string;
  facebook_url?: string;
  youtube_url?: string;
  instagram_url?: string;
  x_url?: string;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
