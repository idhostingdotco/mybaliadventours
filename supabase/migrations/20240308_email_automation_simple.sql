-- Email Automation System (Simplified - No Cron Jobs)
-- This migration creates database functions for email automation
-- Cron jobs removed - use manual triggers or external schedulers instead

-- ============================================================================
-- 1. ADD TRACKING COLUMNS TO BOOKINGS TABLE
-- ============================================================================
-- Add columns to track if reminder emails have been sent

ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS reminder_sent BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS review_reminder_sent BOOLEAN DEFAULT FALSE;

COMMENT ON COLUMN bookings.reminder_sent IS 'Tracks if trip reminder email was sent';
COMMENT ON COLUMN bookings.review_reminder_sent IS 'Tracks if review reminder email was sent';


-- ============================================================================
-- 2. TRIP REMINDER EMAILS (1 DAY BEFORE)
-- ============================================================================
-- This function gets all bookings that need trip reminders
-- Call this function manually or from a scheduled task

CREATE OR REPLACE FUNCTION get_bookings_needing_trip_reminder()
RETURNS TABLE (
  booking_id UUID,
  guest_email TEXT,
  guest_name TEXT,
  booking_date DATE,
  time_slot TEXT,
  adults INTEGER,
  children INTEGER,
  special_requests TEXT,
  total_price DECIMAL,
  tour_title TEXT,
  tour_location TEXT,
  package_name TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    b.id as booking_id,
    b.guest_email,
    b.guest_name,
    b.booking_date,
    b.time_slot,
    b.number_of_adults as adults,
    b.number_of_children as children,
    b.special_requests,
    b.total_price,
    t.title as tour_title,
    t.location as tour_location,
    b.package_name
  FROM bookings b
  JOIN tours t ON t.id = b.tour_id
  WHERE b.status = 'confirmed'
    AND b.booking_date = CURRENT_DATE + INTERVAL '1 day'
    AND b.reminder_sent = FALSE;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION get_bookings_needing_trip_reminder() IS 
  'Returns bookings that need trip reminder emails (1 day before trip)';


-- ============================================================================
-- 3. REVIEW REMINDER EMAILS (1 DAY AFTER)
-- ============================================================================
-- This function gets all bookings that need review reminders
-- Call this function manually or from a scheduled task

CREATE OR REPLACE FUNCTION get_bookings_needing_review_reminder()
RETURNS TABLE (
  booking_id UUID,
  guest_email TEXT,
  guest_name TEXT,
  booking_date DATE,
  time_slot TEXT,
  adults INTEGER,
  children INTEGER,
  total_price DECIMAL,
  tour_title TEXT,
  tour_location TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    b.id as booking_id,
    b.guest_email,
    b.guest_name,
    b.booking_date,
    b.time_slot,
    b.number_of_adults as adults,
    b.number_of_children as children,
    b.total_price,
    t.title as tour_title,
    t.location as tour_location
  FROM bookings b
  JOIN tours t ON t.id = b.tour_id
  WHERE b.status = 'confirmed'
    AND b.booking_date = CURRENT_DATE - INTERVAL '1 day'
    AND b.review_reminder_sent = FALSE;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION get_bookings_needing_review_reminder() IS 
  'Returns bookings that need review reminder emails (1 day after trip)';


-- ============================================================================
-- 4. MARK REMINDER AS SENT
-- ============================================================================
-- Helper function to mark trip reminder as sent

CREATE OR REPLACE FUNCTION mark_trip_reminder_sent(booking_id_param UUID)
RETURNS void AS $$
BEGIN
  UPDATE bookings
  SET reminder_sent = TRUE
  WHERE id = booking_id_param;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION mark_trip_reminder_sent(UUID) IS 
  'Marks trip reminder as sent for a booking';


-- ============================================================================
-- 5. MARK REVIEW REMINDER AS SENT
-- ============================================================================
-- Helper function to mark review reminder as sent

CREATE OR REPLACE FUNCTION mark_review_reminder_sent(booking_id_param UUID)
RETURNS void AS $$
BEGIN
  UPDATE bookings
  SET review_reminder_sent = TRUE
  WHERE id = booking_id_param;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION mark_review_reminder_sent(UUID) IS 
  'Marks review reminder as sent for a booking';


-- ============================================================================
-- 6. GET BOOKING DETAILS FOR STATUS CHANGE EMAIL
-- ============================================================================
-- Helper function to get booking details when status changes

CREATE OR REPLACE FUNCTION get_booking_for_status_email(booking_id_param UUID)
RETURNS TABLE (
  booking_id UUID,
  guest_email TEXT,
  guest_name TEXT,
  booking_date DATE,
  time_slot TEXT,
  adults INTEGER,
  children INTEGER,
  total_price DECIMAL,
  tour_title TEXT,
  status TEXT,
  cancellation_reason TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    b.id as booking_id,
    b.guest_email,
    b.guest_name,
    b.booking_date,
    b.time_slot,
    b.number_of_adults as adults,
    b.number_of_children as children,
    b.total_price,
    t.title as tour_title,
    b.status,
    b.cancellation_reason
  FROM bookings b
  JOIN tours t ON t.id = b.tour_id
  WHERE b.id = booking_id_param;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION get_booking_for_status_email(UUID) IS 
  'Gets booking details for status change email';


-- ============================================================================
-- DONE! 
-- ============================================================================
-- The database functions are now ready.
-- Use these functions from your application code or set up external schedulers.