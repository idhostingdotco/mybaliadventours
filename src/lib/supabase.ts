import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../../utils/supabase/info';

// Build Supabase URL from project ID
const supabaseUrl = `https://${projectId}.supabase.co`;
const supabaseAnonKey = publicAnonKey;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database Types
export interface Tour {
  id: string;
  title: string;
  slug: string;
  description: string;
  long_description?: string;
  short_description?: string;
  price: number;
  original_price: number | null;
  duration: string;
  group_size?: string;
  location: string;
  category: string;
  rating: number;
  review_count: number;
  featured?: boolean;
  status: 'draft' | 'published' | 'archived';
  image: string;
  images?: string[];
  time_slots?: string[]; // Available time slots like ["08:00", "09:00", "10:00"]
  highlights: string[];
  included: string[];
  excluded: string[];
  itinerary: Array<{
    day?: number;
    time?: string;
    title: string;
    description: string;
    activities?: string[];
    image?: string;
  }>;
  packages?: TourPackage[];
  meeting_point?: string;
  what_to_bring?: string[];
  important_info?: ImportantInfo[];
  what_we_do?: string[];
  languages?: string[];
  location_details?: LocationDetails;
  faqs?: FAQ[];
  reviews?: TourReview[];
  contact_info?: ContactInfo;
  cancellation_policy?: string;
  min_participants?: number;
  max_participants?: number;
  difficulty_level?: string;
  created_at: string;
  updated_at: string;
}

export interface ImportantInfo {
  title: string;
  description: string;
}

export interface LocationDetails {
  meeting_point: string;
  meeting_point_details?: string;
  pickup_available?: boolean;
  pickup_details?: string;
  map_url?: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface TourReview {
  id?: string;
  tour_id?: string;
  name: string;
  email?: string;
  country?: string;
  rating: number;
  date?: string;
  title: string;
  comment: string;
  verified: boolean;
  avatar?: string;
  status?: 'pending' | 'approved' | 'rejected';
  created_at?: string;
  updated_at?: string;
}

export interface ContactInfo {
  email?: string;
  phone?: string;
  whatsapp?: string;
  support_hours?: string;
}

export interface TourPackage {
  name: string;
  description: string;
  ribbon_label?: string; // Optional ribbon label like "Best Seller", "Best Value", "Promotion"
  pricing: {
    adult: PricingTier[];
    children: PricingTier[];
    infant?: PricingTier[];
  };
  included: string[];
  excluded: string[];
}

export interface PricingTier {
  min: number;
  max: number | null;
  price: number;
}

export interface Booking {
  id: string;
  tour_id: string;
  user_id: string | null;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  guest_country: string;
  booking_date: string;
  time_slot?: string; // Selected time slot like "08:00"
  number_of_adults: number;
  number_of_children: number;
  total_price: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  payment_status: 'pending' | 'paid' | 'refunded';
  payment_method?: 'credit_card' | 'paypal' | 'bank_transfer';
  package_name?: string;
  special_requests: string | null;
  coupon_code: string | null;
  discount_amount: number;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  tour_id: string;
  user_id: string | null;
  reviewer_name: string;
  reviewer_email: string;
  rating: number;
  title: string;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  helpful_count: number;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'administrator' | 'customer';
  phone: string | null;
  country: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image: string;
  author_id: string;
  category: string;
  tags: string[];
  status: 'draft' | 'published';
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  image: string;
  tour_count: number;
  created_at: string;
}

export interface SiteSettings {
  id: string;
  site_name: string;
  site_description: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  social_facebook: string | null;
  social_instagram: string | null;
  social_twitter: string | null;
  social_youtube: string | null;
  currency: string;
  timezone: string;
  updated_at: string;
}

export interface PaymentSettings {
  id: string;
  // PayPal
  paypal_enabled: boolean;
  paypal_mode: 'sandbox' | 'live';
  paypal_client_id: string | null;
  paypal_client_secret: string | null;
  // Stripe
  stripe_enabled: boolean;
  stripe_mode: 'test' | 'live';
  stripe_publishable_key: string | null;
  stripe_secret_key: string | null;
  // Bank Transfer
  bank_transfer_enabled: boolean;
  bank_name: string | null;
  bank_account_name: string | null;
  bank_account_number: string | null;
  bank_swift_code: string | null;
  bank_branch: string | null;
  bank_country: string | null;
  bank_instructions: string | null;
  // Credit Card
  credit_card_enabled: boolean;
  credit_card_processor: 'paypal' | 'stripe';
  // Metadata
  created_at: string;
  updated_at: string;
}