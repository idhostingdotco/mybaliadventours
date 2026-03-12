-- =====================================================
-- BALI ADVENTOURS - DATABASE SCHEMA
-- =====================================================
-- Run this SQL in your Supabase SQL Editor
-- This will create all tables, relationships, and security policies
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- USERS TABLE (extends Supabase auth.users)
-- =====================================================
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
  phone TEXT,
  country TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- CATEGORIES TABLE
-- =====================================================
CREATE TABLE public.categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  image TEXT,
  tour_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TOURS TABLE
-- =====================================================
CREATE TABLE public.tours (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  short_description TEXT,
  price NUMERIC(10,2) NOT NULL,
  original_price NUMERIC(10,2),
  duration TEXT NOT NULL,
  location TEXT NOT NULL,
  category TEXT NOT NULL,
  rating NUMERIC(3,2) DEFAULT 5.0,
  review_count INTEGER DEFAULT 0,
  featured BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  image TEXT,
  highlights TEXT[] DEFAULT '{}',
  included TEXT[] DEFAULT '{}',
  excluded TEXT[] DEFAULT '{}',
  itinerary JSONB DEFAULT '[]',
  meeting_point TEXT,
  what_to_bring TEXT[] DEFAULT '{}',
  important_info TEXT[] DEFAULT '{}',
  cancellation_policy TEXT,
  min_participants INTEGER DEFAULT 1,
  max_participants INTEGER DEFAULT 20,
  languages TEXT[] DEFAULT '{"English"}',
  difficulty_level TEXT DEFAULT 'Easy' CHECK (difficulty_level IN ('Easy', 'Moderate', 'Challenging')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TOUR IMAGES TABLE
-- =====================================================
CREATE TABLE public.tour_images (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  tour_id UUID REFERENCES public.tours(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- BOOKINGS TABLE
-- =====================================================
CREATE TABLE public.bookings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  tour_id UUID REFERENCES public.tours(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  guest_country TEXT,
  booking_date DATE NOT NULL,
  number_of_adults INTEGER DEFAULT 1,
  number_of_children INTEGER DEFAULT 0,
  total_price NUMERIC(10,2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
  special_requests TEXT,
  coupon_code TEXT,
  discount_amount NUMERIC(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- REVIEWS TABLE
-- =====================================================
CREATE TABLE public.reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  tour_id UUID REFERENCES public.tours(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  reviewer_name TEXT NOT NULL,
  reviewer_email TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  comment TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- BLOG POSTS TABLE
-- =====================================================
CREATE TABLE public.blog_posts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT,
  content TEXT NOT NULL,
  featured_image TEXT,
  author_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  category TEXT,
  tags TEXT[] DEFAULT '{}',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- COUPONS TABLE
-- =====================================================
CREATE TABLE public.coupons (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value NUMERIC(10,2) NOT NULL,
  min_purchase_amount NUMERIC(10,2) DEFAULT 0,
  max_uses INTEGER,
  used_count INTEGER DEFAULT 0,
  valid_from TIMESTAMPTZ DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- SITE SETTINGS TABLE
-- =====================================================
CREATE TABLE public.site_settings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  site_name TEXT DEFAULT 'Bali Adventours',
  site_description TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  contact_address TEXT,
  social_facebook TEXT,
  social_instagram TEXT,
  social_twitter TEXT,
  social_youtube TEXT,
  currency TEXT DEFAULT 'USD',
  timezone TEXT DEFAULT 'Asia/Makassar',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- AVAILABILITY TABLE
-- =====================================================
CREATE TABLE public.tour_availability (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  tour_id UUID REFERENCES public.tours(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  available_spots INTEGER NOT NULL,
  booked_spots INTEGER DEFAULT 0,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'limited', 'sold_out', 'blocked')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tour_id, date)
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================
CREATE INDEX idx_tours_slug ON public.tours(slug);
CREATE INDEX idx_tours_category ON public.tours(category);
CREATE INDEX idx_tours_status ON public.tours(status);
CREATE INDEX idx_tours_featured ON public.tours(featured);
CREATE INDEX idx_bookings_tour_id ON public.bookings(tour_id);
CREATE INDEX idx_bookings_user_id ON public.bookings(user_id);
CREATE INDEX idx_bookings_status ON public.bookings(status);
CREATE INDEX idx_bookings_date ON public.bookings(booking_date);
CREATE INDEX idx_reviews_tour_id ON public.reviews(tour_id);
CREATE INDEX idx_reviews_status ON public.reviews(status);
CREATE INDEX idx_blog_posts_slug ON public.blog_posts(slug);
CREATE INDEX idx_blog_posts_status ON public.blog_posts(status);

-- =====================================================
-- TRIGGERS FOR UPDATED_AT
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tours_updated_at BEFORE UPDATE ON public.tours
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_blog_posts_updated_at BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tour_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tour_availability ENABLE ROW LEVEL SECURITY;

-- USERS POLICIES
CREATE POLICY "Users can view their own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all users" ON public.users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- TOURS POLICIES (Public read, admin write)
CREATE POLICY "Anyone can view published tours" ON public.tours
  FOR SELECT USING (status = 'published' OR 
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can insert tours" ON public.tours
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update tours" ON public.tours
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can delete tours" ON public.tours
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- TOUR IMAGES POLICIES
CREATE POLICY "Anyone can view tour images" ON public.tour_images
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage tour images" ON public.tour_images
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- BOOKINGS POLICIES
CREATE POLICY "Anyone can create bookings" ON public.bookings
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view their own bookings" ON public.bookings
  FOR SELECT USING (
    user_id = auth.uid() OR
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can manage all bookings" ON public.bookings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- REVIEWS POLICIES
CREATE POLICY "Anyone can view approved reviews" ON public.reviews
  FOR SELECT USING (
    status = 'approved' OR
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Anyone can submit reviews" ON public.reviews
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can manage reviews" ON public.reviews
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- BLOG POLICIES
CREATE POLICY "Anyone can view published blogs" ON public.blog_posts
  FOR SELECT USING (
    status = 'published' OR
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can manage blogs" ON public.blog_posts
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- CATEGORIES POLICIES
CREATE POLICY "Anyone can view categories" ON public.categories
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage categories" ON public.categories
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- COUPONS POLICIES
CREATE POLICY "Admins can manage coupons" ON public.coupons
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- SETTINGS POLICIES
CREATE POLICY "Anyone can view settings" ON public.site_settings
  FOR SELECT USING (true);

CREATE POLICY "Admins can update settings" ON public.site_settings
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- AVAILABILITY POLICIES
CREATE POLICY "Anyone can view availability" ON public.tour_availability
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage availability" ON public.tour_availability
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- =====================================================
-- INSERT DEFAULT SITE SETTINGS
-- =====================================================
INSERT INTO public.site_settings (
  site_name, 
  site_description, 
  contact_email, 
  contact_phone, 
  contact_address,
  social_instagram,
  currency,
  timezone
) VALUES (
  'Bali Adventours',
  'Your trusted partner for authentic Bali experiences',
  'info@baliadventours.com',
  '+62 123 456 789',
  'Jl. Raya Ubud No. 123, Ubud, Bali 80571, Indonesia',
  'https://instagram.com/baliadventours',
  'USD',
  'Asia/Makassar'
);

-- =====================================================
-- INSERT DEFAULT CATEGORIES
-- =====================================================
INSERT INTO public.categories (name, slug, description, icon) VALUES
  ('Adventure', 'adventure', 'Thrilling outdoor activities and experiences', 'Mountain'),
  ('Cultural', 'cultural', 'Immerse yourself in Balinese culture and traditions', 'Landmark'),
  ('Beach & Water Sports', 'beach-water-sports', 'Beach activities and water adventures', 'Waves'),
  ('Nature & Wildlife', 'nature-wildlife', 'Explore Bali''s natural beauty and wildlife', 'Trees'),
  ('Wellness & Spa', 'wellness-spa', 'Relaxation and rejuvenation experiences', 'Sparkles'),
  ('Culinary', 'culinary', 'Food tours and cooking experiences', 'UtensilsCrossed'),
  ('Island Hopping', 'island-hopping', 'Visit nearby islands and hidden gems', 'Ship');

-- =====================================================
-- FUNCTION TO UPDATE TOUR RATING
-- =====================================================
CREATE OR REPLACE FUNCTION update_tour_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.tours
  SET 
    rating = (
      SELECT COALESCE(AVG(rating)::NUMERIC(3,2), 5.0)
      FROM public.reviews
      WHERE tour_id = NEW.tour_id AND status = 'approved'
    ),
    review_count = (
      SELECT COUNT(*)
      FROM public.reviews
      WHERE tour_id = NEW.tour_id AND status = 'approved'
    )
  WHERE id = NEW.tour_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tour_rating_trigger
AFTER INSERT OR UPDATE ON public.reviews
FOR EACH ROW
EXECUTE FUNCTION update_tour_rating();

-- =====================================================
-- FUNCTION TO UPDATE CATEGORY TOUR COUNT
-- =====================================================
CREATE OR REPLACE FUNCTION update_category_tour_count()
RETURNS TRIGGER AS $$
BEGIN
  -- Update old category if tour category changed
  IF TG_OP = 'UPDATE' AND OLD.category != NEW.category THEN
    UPDATE public.categories
    SET tour_count = (
      SELECT COUNT(*) FROM public.tours WHERE category = OLD.category AND status = 'published'
    )
    WHERE slug = OLD.category;
  END IF;
  
  -- Update new/current category
  UPDATE public.categories
  SET tour_count = (
    SELECT COUNT(*) FROM public.tours WHERE category = NEW.category AND status = 'published'
  )
  WHERE slug = NEW.category;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_category_tour_count_trigger
AFTER INSERT OR UPDATE ON public.tours
FOR EACH ROW
EXECUTE FUNCTION update_category_tour_count();

-- =====================================================
-- STORAGE BUCKETS (Run in Supabase Dashboard > Storage)
-- =====================================================
-- After running this SQL, manually create these storage buckets in Supabase:
-- 1. "tour-images" (public bucket)
-- 2. "blog-images" (public bucket)
-- 3. "avatars" (public bucket)

-- =====================================================
-- COMPLETED!
-- =====================================================
-- Next steps:
-- 1. Create an admin user in Authentication
-- 2. Manually insert the admin role in users table
-- 3. Migrate your existing tour data
-- 4. Set up storage buckets for images
-- =====================================================
