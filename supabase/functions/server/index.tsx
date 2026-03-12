import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Initialize Supabase client with service role
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-f68efdf5/health", (c) => {
  return c.json({ status: "ok" });
});

// ============================================
// USER MANAGEMENT ENDPOINTS
// ============================================

// Create new user (Admin only)
app.post("/make-server-f68efdf5/users", async (c) => {
  try {
    const { email, password, full_name, role } = await c.req.json();

    // Validate required fields
    if (!email || !password || !full_name || !role) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    // Validate role
    if (!['administrator', 'customer'].includes(role)) {
      return c.json({ error: "Invalid role. Must be 'administrator' or 'customer'" }, 400);
    }

    // Create user with admin privileges
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        full_name,
        role,
      }
    });

    if (authError) {
      console.error('Error creating auth user:', authError);
      return c.json({ error: authError.message }, 400);
    }

    // Create user record in users table
    const { data: userData, error: userError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email,
        full_name,
        role,
      })
      .select()
      .single();

    if (userError) {
      console.error('Error creating user record:', userError);
      // Cleanup: delete auth user if users table insert fails
      await supabase.auth.admin.deleteUser(authData.user.id);
      return c.json({ error: userError.message }, 400);
    }

    return c.json({ data: userData }, 201);
  } catch (error: any) {
    console.error('Error in create user endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Update user (Admin only)
app.put("/make-server-f68efdf5/users/:id", async (c) => {
  try {
    const userId = c.req.param('id');
    const { full_name, role } = await c.req.json();

    // Validate required fields
    if (!full_name || !role) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    // Validate role
    if (!['administrator', 'customer'].includes(role)) {
      return c.json({ error: "Invalid role. Must be 'administrator' or 'customer'" }, 400);
    }

    // Update user in users table
    const { data, error } = await supabase
      .from('users')
      .update({
        full_name,
        role,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error updating user:', error);
      return c.json({ error: error.message }, 400);
    }

    // Update user metadata in auth
    await supabase.auth.admin.updateUserById(userId, {
      user_metadata: {
        full_name,
        role,
      }
    });

    return c.json({ data });
  } catch (error: any) {
    console.error('Error in update user endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Delete user (Admin only)
app.delete("/make-server-f68efdf5/users/:id", async (c) => {
  try {
    const userId = c.req.param('id');

    // Delete from users table (this will cascade to auth.users)
    const { error: deleteError } = await supabase
      .from('users')
      .delete()
      .eq('id', userId);

    if (deleteError) {
      console.error('Error deleting user from users table:', deleteError);
      return c.json({ error: deleteError.message }, 400);
    }

    // Also delete from auth.users to be sure
    const { error: authError } = await supabase.auth.admin.deleteUser(userId);

    if (authError) {
      console.error('Error deleting user from auth:', authError);
      // Continue anyway as the users table record is deleted
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error in delete user endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Get user profile by ID (bypasses RLS using service role)
app.get("/make-server-f68efdf5/users/:id", async (c) => {
  try {
    const userId = c.req.param('id');

    // Fetch user using service role (bypasses RLS)
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error fetching user profile:', error);
      return c.json({ error: error.message }, 400);
    }

    if (!data) {
      return c.json({ error: 'User not found' }, 404);
    }

    return c.json({ data });
  } catch (error: any) {
    console.error('Error in get user profile endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// ============================================
// TOURS ENDPOINTS (for Phase 3)
// ============================================

// Get all tours
app.get("/make-server-f68efdf5/tours", async (c) => {
  try {
    const { data, error } = await supabase
      .from('tours')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching tours:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data: data || [] });
  } catch (error: any) {
    console.error('Error in get tours endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// GET bulk live ratings for all tours (avg + count from approved reviews only)
// MUST be defined before /tours/:tourId to avoid "ratings" being treated as a tourId
app.get("/make-server-f68efdf5/tours/ratings", async (c) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('tour_id, rating')
      .eq('status', 'approved');

    if (error) {
      console.error('Error fetching bulk ratings:', error);
      return c.json({ error: error.message }, 500);
    }

    const map: Record<string, { sum: number; count: number }> = {};
    for (const row of (data || [])) {
      if (!map[row.tour_id]) map[row.tour_id] = { sum: 0, count: 0 };
      map[row.tour_id].sum += Number(row.rating);
      map[row.tour_id].count += 1;
    }

    const ratings: Record<string, { avg: number; count: number }> = {};
    for (const [tourId, { sum, count }] of Object.entries(map)) {
      ratings[tourId] = { avg: Math.round((sum / count) * 10) / 10, count };
    }

    console.log(`✅ Bulk ratings computed for ${Object.keys(ratings).length} tours`);
    return c.json({ data: ratings });
  } catch (error: any) {
    console.error('Error in GET /tours/ratings:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Get single tour by ID
app.get("/make-server-f68efdf5/tours/:tourId", async (c) => {
  try {
    const tourId = c.req.param('tourId');

    const { data, error } = await supabase
      .from('tours')
      .select('*')
      .eq('id', tourId)
      .single();

    if (error) {
      console.error('Error fetching tour:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data });
  } catch (error: any) {
    console.error('Error in get tour endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// ============================================
// PHASE 3: TOUR AVAILABILITY ENDPOINTS
// ============================================

// Get availability for a specific tour and date range
app.get("/make-server-f68efdf5/tours/:tourId/availability", async (c) => {
  try {
    const tourId = c.req.param('tourId');
    const startDate = c.req.query('start_date');
    const endDate = c.req.query('end_date');

    if (!startDate || !endDate) {
      return c.json({ error: 'start_date and end_date are required' }, 400);
    }

    const { data, error } = await supabase
      .from('tour_availability')
      .select('*')
      .eq('tour_id', tourId)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: true });

    if (error) {
      console.error('Error fetching tour availability:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data: data || [] });
  } catch (error: any) {
    console.error('Error in get tour availability endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Check if a specific date is available for a tour
app.get("/make-server-f68efdf5/tours/:tourId/availability/check", async (c) => {
  try {
    const tourId = c.req.param('tourId');
    const date = c.req.query('date');
    const guests = parseInt(c.req.query('guests') || '1');

    if (!date) {
      return c.json({ error: 'date parameter is required' }, 400);
    }

    // Check availability record
    const { data: availability, error } = await supabase
      .from('tour_availability')
      .select('*')
      .eq('tour_id', tourId)
      .eq('date', date)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error checking availability:', error);
      return c.json({ error: error.message }, 400);
    }

    // If no record exists, assume available
    if (!availability) {
      return c.json({ 
        available: true,
        capacity: null,
        booked_count: 0,
        remaining: null
      });
    }

    // Check if available
    const isAvailable = availability.is_available && 
      (availability.capacity === null || availability.booked_count + guests <= availability.capacity);

    return c.json({
      available: isAvailable,
      capacity: availability.capacity,
      booked_count: availability.booked_count,
      remaining: availability.capacity ? availability.capacity - availability.booked_count : null,
      notes: availability.notes
    });
  } catch (error: any) {
    console.error('Error in check availability endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Set/update availability for a specific tour and date
app.post("/make-server-f68efdf5/tours/:tourId/availability", async (c) => {
  try {
    const tourId = c.req.param('tourId');
    const { date, is_available, capacity, notes } = await c.req.json();

    if (!date) {
      return c.json({ error: 'date is required' }, 400);
    }

    // Upsert availability record
    const { data, error } = await supabase
      .from('tour_availability')
      .upsert({
        tour_id: tourId,
        date,
        is_available: is_available !== undefined ? is_available : true,
        capacity: capacity || null,
        notes: notes || null,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'tour_id,date'
      })
      .select()
      .single();

    if (error) {
      console.error('Error setting tour availability:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data });
  } catch (error: any) {
    console.error('Error in set availability endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Bulk update availability for multiple dates
app.post("/make-server-f68efdf5/tours/:tourId/availability/bulk", async (c) => {
  try {
    const tourId = c.req.param('tourId');
    const { dates, is_available, capacity, notes } = await c.req.json();

    if (!dates || !Array.isArray(dates) || dates.length === 0) {
      return c.json({ error: 'dates array is required' }, 400);
    }

    // Create records for each date
    const records = dates.map(date => ({
      tour_id: tourId,
      date,
      is_available: is_available !== undefined ? is_available : true,
      capacity: capacity || null,
      notes: notes || null,
      updated_at: new Date().toISOString()
    }));

    const { data, error } = await supabase
      .from('tour_availability')
      .upsert(records, {
        onConflict: 'tour_id,date'
      })
      .select();

    if (error) {
      console.error('Error bulk updating availability:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data, count: data?.length || 0 });
  } catch (error: any) {
    console.error('Error in bulk update availability endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Delete availability record
app.delete("/make-server-f68efdf5/tours/:tourId/availability/:date", async (c) => {
  try {
    const tourId = c.req.param('tourId');
    const date = c.req.param('date');

    const { error } = await supabase
      .from('tour_availability')
      .delete()
      .eq('tour_id', tourId)
      .eq('date', date);

    if (error) {
      console.error('Error deleting availability:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error in delete availability endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// ============================================
// PHASE 3: TOUR ADD-ONS ENDPOINTS
// ============================================

// Get all add-ons (optionally filtered by tour)
app.get("/make-server-f68efdf5/addons", async (c) => {
  try {
    const tourId = c.req.query('tour_id');
    const category = c.req.query('category');
    const isActive = c.req.query('is_active');

    let query = supabase
      .from('tour_addons')
      .select('*')
      .order('sort_order', { ascending: true });

    if (tourId) {
      // Get add-ons specific to this tour OR available for all tours
      query = query.or(`tour_id.eq.${tourId},tour_id.is.null`);
    }

    if (category) {
      query = query.eq('category', category);
    }

    if (isActive !== undefined) {
      query = query.eq('is_active', isActive === 'true');
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching add-ons:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data: data || [] });
  } catch (error: any) {
    console.error('Error in get add-ons endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Get single add-on by ID
app.get("/make-server-f68efdf5/addons/:id", async (c) => {
  try {
    const id = c.req.param('id');

    const { data, error } = await supabase
      .from('tour_addons')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching add-on:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data });
  } catch (error: any) {
    console.error('Error in get add-on endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Create new add-on
app.post("/make-server-f68efdf5/addons", async (c) => {
  try {
    const addonData = await c.req.json();

    // Validate required fields
    if (!addonData.name || !addonData.price) {
      return c.json({ error: 'name and price are required' }, 400);
    }

    const { data, error } = await supabase
      .from('tour_addons')
      .insert(addonData)
      .select()
      .single();

    if (error) {
      console.error('Error creating add-on:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data }, 201);
  } catch (error: any) {
    console.error('Error in create add-on endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Update add-on
app.put("/make-server-f68efdf5/addons/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const addonData = await c.req.json();

    const { data, error } = await supabase
      .from('tour_addons')
      .update({
        ...addonData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating add-on:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data });
  } catch (error: any) {
    console.error('Error in update add-on endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Delete add-on
app.delete("/make-server-f68efdf5/addons/:id", async (c) => {
  try {
    const id = c.req.param('id');

    const { error } = await supabase
      .from('tour_addons')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting add-on:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error in delete add-on endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// ============================================
// PHASE 3: TOUR ITINERARY ENDPOINTS
// ============================================

// Get itinerary for a tour
app.get("/make-server-f68efdf5/tours/:tourId/itinerary", async (c) => {
  try {
    const tourId = c.req.param('tourId');

    const { data, error } = await supabase
      .from('tour_itineraries')
      .select('*')
      .eq('tour_id', tourId)
      .order('day_number', { ascending: true });

    if (error) {
      console.error('Error fetching itinerary:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data: data || [] });
  } catch (error: any) {
    console.error('Error in get itinerary endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Create or update itinerary day
app.post("/make-server-f68efdf5/tours/:tourId/itinerary", async (c) => {
  try {
    const tourId = c.req.param('tourId');
    const itineraryData = await c.req.json();

    if (!itineraryData.day_number || !itineraryData.title) {
      return c.json({ error: 'day_number and title are required' }, 400);
    }

    const { data, error } = await supabase
      .from('tour_itineraries')
      .upsert({
        tour_id: tourId,
        ...itineraryData,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'tour_id,day_number'
      })
      .select()
      .single();

    if (error) {
      console.error('Error saving itinerary:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data });
  } catch (error: any) {
    console.error('Error in save itinerary endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Delete itinerary day
app.delete("/make-server-f68efdf5/tours/:tourId/itinerary/:dayNumber", async (c) => {
  try {
    const tourId = c.req.param('tourId');
    const dayNumber = parseInt(c.req.param('dayNumber'));

    const { error } = await supabase
      .from('tour_itineraries')
      .delete()
      .eq('tour_id', tourId)
      .eq('day_number', dayNumber);

    if (error) {
      console.error('Error deleting itinerary day:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error in delete itinerary endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// ============================================
// PHASE 3: PRICING RULES ENDPOINTS
// ============================================

// Get pricing rules for a tour
app.get("/make-server-f68efdf5/tours/:tourId/pricing-rules", async (c) => {
  try {
    const tourId = c.req.param('tourId');

    const { data, error } = await supabase
      .from('tour_pricing_rules')
      .select('*')
      .eq('tour_id', tourId)
      .order('priority', { ascending: false });

    if (error) {
      console.error('Error fetching pricing rules:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data: data || [] });
  } catch (error: any) {
    console.error('Error in get pricing rules endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Create pricing rule
app.post("/make-server-f68efdf5/tours/:tourId/pricing-rules", async (c) => {
  try {
    const tourId = c.req.param('tourId');
    const ruleData = await c.req.json();

    if (!ruleData.rule_name || !ruleData.rule_type || ruleData.price_modifier === undefined) {
      return c.json({ error: 'rule_name, rule_type, and price_modifier are required' }, 400);
    }

    const { data, error } = await supabase
      .from('tour_pricing_rules')
      .insert({
        tour_id: tourId,
        ...ruleData
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating pricing rule:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data }, 201);
  } catch (error: any) {
    console.error('Error in create pricing rule endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Update pricing rule
app.put("/make-server-f68efdf5/addons/pricing-rules/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const ruleData = await c.req.json();

    const { data, error } = await supabase
      .from('tour_pricing_rules')
      .update({
        ...ruleData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating pricing rule:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data });
  } catch (error: any) {
    console.error('Error in update pricing rule endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Delete pricing rule
app.delete("/make-server-f68efdf5/pricing-rules/:id", async (c) => {
  try {
    const id = c.req.param('id');

    const { error } = await supabase
      .from('tour_pricing_rules')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting pricing rule:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error in delete pricing rule endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// ============================================
// PHASE 3: GROUP BOOKING SETTINGS ENDPOINTS
// ============================================

// Update tour group settings
app.put("/make-server-f68efdf5/tours/:tourId/group-settings", async (c) => {
  try {
    const tourId = c.req.param('tourId');
    const settings = await c.req.json();

    const { data, error } = await supabase
      .from('tours')
      .update({
        min_group_size: settings.min_group_size || 1,
        max_group_size: settings.max_group_size || null,
        group_discount_enabled: settings.group_discount_enabled || false,
        group_discount_rules: settings.group_discount_rules || null,
        private_tour_enabled: settings.private_tour_enabled || false,
        private_tour_price: settings.private_tour_price || null,
        updated_at: new Date().toISOString()
      })
      .eq('id', tourId)
      .select()
      .single();

    if (error) {
      console.error('Error updating group settings:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ data });
  } catch (error: any) {
    console.error('Error in update group settings endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// ============================================
// PHASE 3: BOOKING WITH ADD-ONS ENDPOINTS
// ============================================

// Create a new booking
app.post("/make-server-f68efdf5/bookings", async (c) => {
  try {
    const bookingData = await c.req.json();
    
    console.log('📥 Received booking data:', bookingData);

    // Validate required fields
    const requiredFields = ['tour_id', 'customer_name', 'customer_email', 'booking_date', 'number_of_adults', 'total_price'];
    for (const field of requiredFields) {
      if (bookingData[field] === undefined || bookingData[field] === null) {
        return c.json({ error: `Missing required field: ${field}` }, 400);
      }
    }

    // Create booking in database (map customer_* fields to guest_* columns)
    const { data, error } = await supabase
      .from('bookings')
      .insert({
        tour_id: bookingData.tour_id,
        guest_name: bookingData.customer_name,
        guest_email: bookingData.customer_email,
        guest_phone: bookingData.customer_phone || '',
        guest_country: bookingData.customer_country || null,
        booking_date: bookingData.booking_date,
        number_of_adults: bookingData.number_of_adults,
        number_of_children: bookingData.number_of_children || 0,
        total_price: bookingData.total_price,
        status: bookingData.status || 'pending',
        payment_status: bookingData.payment_status || 'pending',
        payment_method: bookingData.payment_method || null,
        package_name: bookingData.package_name || null,
        time_slot: bookingData.time_slot || null,
        special_requests: bookingData.special_requests || null,
        user_id: bookingData.user_id || null,
        addons_total: bookingData.addons_total || 0,
      })
      .select()
      .single();

    if (error) {
      console.error('❌ Error creating booking:', error);
      return c.json({ error: error.message }, 400);
    }

    console.log('✅ Booking created successfully:', data);

    // ── Save add-ons payload ──────────────────────────────────────────────────
    const addonsPayload: any[] = bookingData.addons || [];
    console.log(`📦 Add-ons payload received: ${addonsPayload.length} item(s)`, JSON.stringify(addonsPayload));

    // ✅ PRIMARY STORE: KV store — always works, no schema dependency
    if (addonsPayload.length > 0) {
      const kvAddons = addonsPayload.map((a: any) => ({
        addon_id: a.addon_id,
        name: a.name || 'Add-on',
        description: a.description || '',
        quantity: Number(a.quantity),
        price_at_booking: Number(a.price_at_booking),
      }));
      await kv.set(`booking_addons_v2_${data.id}`, JSON.stringify(kvAddons));
      console.log(`✅ KV store: saved ${kvAddons.length} addon(s) for booking ${data.id}`);

      // BONUS: also try DB table (best-effort, silently fails if schema mismatch)
      try {
        const addonRecords = addonsPayload.map((a: any) => ({
          booking_id: data.id,
          addon_id: a.addon_id,
          quantity: Number(a.quantity),
          price_at_booking: Number(a.price_at_booking),
        }));
        const { error: addonsError } = await supabase
          .from('booking_addons')
          .insert(addonRecords);
        if (addonsError) {
          console.log(`ℹ️ booking_addons DB insert failed (using KV fallback): ${addonsError.message}`);
        } else {
          console.log(`✅ booking_addons DB insert also succeeded`);
        }
      } catch (dbErr: any) {
        console.log(`ℹ️ booking_addons DB insert exception (using KV fallback): ${dbErr.message}`);
      }
    } else {
      console.log('ℹ️ No add-ons in this booking');
    }

    // Send confirmation emails — pass addons directly so no re-fetch needed
    try {
      await sendBookingConfirmationEmails(
        data,
        bookingData.tour_title || 'Tour',
        addonsPayload
      );
    } catch (emailError: any) {
      console.error('⚠️ Error sending emails:', emailError);
    }

    return c.json({ booking: data, success: true }, 201);
  } catch (error: any) {
    console.error('❌ Error in create booking endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// ── Helper: get addons for a booking (KV first, DB fallback) ─────────────────
async function getBookingAddons(bookingId: string): Promise<any[]> {
  // 1. Try KV store first (fastest, most reliable)
  try {
    const kvRaw = await kv.get(`booking_addons_v2_${bookingId}`);
    if (kvRaw) {
      const kvAddons = JSON.parse(kvRaw as string);
      if (Array.isArray(kvAddons) && kvAddons.length > 0) {
        console.log(`📦 getBookingAddons: returning ${kvAddons.length} addon(s) from KV for ${bookingId}`);
        // Normalize to the same shape the frontend expects
        return kvAddons.map((a: any, i: number) => ({
          id: `kv_${bookingId}_${i}`,
          booking_id: bookingId,
          addon_id: a.addon_id,
          quantity: a.quantity,
          price_at_booking: a.price_at_booking,
          addon: {
            name: a.name,
            description: a.description || '',
          },
        }));
      }
    }
  } catch (kvErr: any) {
    console.log(`ℹ️ KV lookup failed: ${kvErr.message}`);
  }

  // 2. Fallback: DB table
  try {
    const { data, error } = await supabase
      .from('booking_addons')
      .select('*, addon:tour_addons(name, description)')
      .eq('booking_id', bookingId);
    if (!error && data && data.length > 0) {
      console.log(`📦 getBookingAddons: returning ${data.length} addon(s) from DB for ${bookingId}`);
      return data;
    }
    if (error) console.log(`ℹ️ booking_addons DB read failed: ${error.message}`);
  } catch (dbErr: any) {
    console.log(`ℹ️ booking_addons DB read exception: ${dbErr.message}`);
  }

  return [];
}

// Helper function to send booking confirmation emails
async function sendBookingConfirmationEmails(booking: any, tourTitle: string, addons: any[]) {
  const brevoApiKey = Deno.env.get('BREVO_API_KEY');
  const fromEmail = Deno.env.get('FROM_EMAIL') || 'noreply@baliadventours.com';
  const fromName = Deno.env.get('FROM_NAME') || 'Bali AdvenTours';
  const adminEmail = Deno.env.get('ADMIN_EMAIL') || 'admin@baliadventours.com';

  if (!brevoApiKey) {
    console.error('BREVO_API_KEY not configured');
    return;
  }

  const bookingDate = new Date(booking.booking_date).toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  // Pre-calculate price breakdown from the addons payload (format: { name, quantity, price_at_booking })
  const addonsTotal = addons.reduce((sum: number, a: any) => sum + (Number(a.price_at_booking) * Number(a.quantity)), 0);
  const packagePrice = booking.total_price - addonsTotal;
  const totalPax = booking.number_of_adults + (booking.number_of_children || 0);
  const pricePerPerson = totalPax > 0 ? packagePrice / totalPax : packagePrice;

  // Helper: resolve addon display name regardless of payload shape
  const addonName = (a: any) => a.name || (a.addon && a.addon.name) || 'Add-on';

  // Redesigned customer email template
  const customerEmailHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Booking Confirmed – Bali AdvenTours</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f1f5f9;padding:32px 16px;">
  <tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;">

      <!-- HEADER -->
      <tr>
        <td align="center" bgcolor="#ea580c" style="background-color:#ea580c;border-radius:16px 16px 0 0;padding:36px 40px 32px;">
          <p style="margin:0 0 18px;font-size:12px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#fed7aa;">BALI ADVENTOURS</p>
          <table cellpadding="0" cellspacing="0" border="0" align="center" style="margin-bottom:18px;">
            <tr>
              <td align="center" bgcolor="#c2410c" style="background-color:#c2410c;border-radius:50%;width:60px;height:60px;text-align:center;vertical-align:middle;">
                <span style="color:#ffffff;font-size:30px;line-height:60px;font-weight:700;">&#10003;</span>
              </td>
            </tr>
          </table>
          <h1 style="margin:0 0 8px;font-size:26px;font-weight:700;color:#ffffff;">Booking Confirmed!</h1>
          <p style="margin:0;font-size:14px;color:#fed7aa;">Your Bali adventure is all set.</p>
        </td>
      </tr>

      <!-- REFERENCE BADGE -->
      <tr>
        <td bgcolor="#ffffff" style="background-color:#ffffff;padding:24px 40px 0;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td align="center" bgcolor="#fff7ed" style="background-color:#fff7ed;border:2px dashed #fb923c;border-radius:10px;padding:16px 24px;">
                <p style="margin:0 0 4px;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#9a3412;">Booking Reference</p>
                <p style="margin:0;font-size:24px;font-weight:700;color:#ea580c;font-family:'Courier New',Courier,monospace;letter-spacing:4px;">${booking.id.slice(0, 8).toUpperCase()}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- GREETING -->
      <tr>
        <td bgcolor="#ffffff" style="background-color:#ffffff;padding:24px 40px 0;">
          <p style="margin:0;font-size:15px;color:#374151;line-height:1.7;">
            Hi <strong style="color:#111827;">${booking.guest_name.split(' ')[0]}</strong>,<br><br>
            Thank you for choosing <strong style="color:#ea580c;">Bali AdvenTours</strong>! We can't wait to show you the very best of Bali. Your booking is confirmed and everything is ready for your arrival.
          </p>
        </td>
      </tr>

      <!-- DIVIDER -->
      <tr>
        <td bgcolor="#ffffff" style="background-color:#ffffff;padding:20px 40px 0;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid #e5e7eb;">&nbsp;</td></tr></table>
        </td>
      </tr>

      <!-- TOUR DETAILS -->
      <tr>
        <td bgcolor="#ffffff" style="background-color:#ffffff;padding:20px 40px 0;">
          <p style="margin:0 0 14px;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#ea580c;">Tour Details</p>
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="padding:9px 0;border-bottom:1px solid #f3f4f6;font-size:13px;color:#9ca3af;width:38%;vertical-align:top;">Tour</td>
              <td style="padding:9px 0;border-bottom:1px solid #f3f4f6;font-size:13px;font-weight:700;color:#111827;vertical-align:top;">${tourTitle}</td>
            </tr>
            <tr>
              <td style="padding:9px 0;border-bottom:1px solid #f3f4f6;font-size:13px;color:#9ca3af;vertical-align:top;">Package</td>
              <td style="padding:9px 0;border-bottom:1px solid #f3f4f6;font-size:13px;font-weight:700;color:#111827;text-transform:capitalize;vertical-align:top;">${booking.package_name || 'Standard'}</td>
            </tr>
            <tr>
              <td style="padding:9px 0;border-bottom:1px solid #f3f4f6;font-size:13px;color:#9ca3af;vertical-align:top;">Date</td>
              <td style="padding:9px 0;border-bottom:1px solid #f3f4f6;font-size:13px;font-weight:700;color:#111827;vertical-align:top;">${bookingDate}</td>
            </tr>
            ${booking.time_slot ? `
            <tr>
              <td style="padding:9px 0;border-bottom:1px solid #f3f4f6;font-size:13px;color:#9ca3af;vertical-align:top;">Time</td>
              <td style="padding:9px 0;border-bottom:1px solid #f3f4f6;font-size:13px;font-weight:700;color:#111827;vertical-align:top;">${booking.time_slot}</td>
            </tr>` : ''}
            <tr>
              <td style="padding:9px 0;font-size:13px;color:#9ca3af;vertical-align:top;">Guests</td>
              <td style="padding:9px 0;font-size:13px;font-weight:700;color:#111827;vertical-align:top;">${booking.number_of_adults} Adult${booking.number_of_adults > 1 ? 's' : ''}${booking.number_of_children > 0 ? ` &amp; ${booking.number_of_children} Child${booking.number_of_children > 1 ? 'ren' : ''}` : ''}</td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- DIVIDER -->
      <tr>
        <td bgcolor="#ffffff" style="background-color:#ffffff;padding:20px 40px 0;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid #e5e7eb;">&nbsp;</td></tr></table>
        </td>
      </tr>

      <!-- PRICE SUMMARY -->
      <tr>
        <td bgcolor="#ffffff" style="background-color:#ffffff;padding:20px 40px 0;">
          <p style="margin:0 0 14px;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#ea580c;">Price Summary</p>
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">
            <!-- Package row -->
            <tr bgcolor="#f9fafb" style="background-color:#f9fafb;">
              <td style="padding:14px 16px;vertical-align:top;">
                <p style="margin:0;font-size:13px;font-weight:700;color:#111827;text-transform:capitalize;">${booking.package_name || 'Standard'} Package</p>
                <p style="margin:3px 0 0;font-size:12px;color:#9ca3af;">${booking.number_of_adults}${booking.number_of_children > 0 ? ` + ${booking.number_of_children}` : ''} &times; $${pricePerPerson.toFixed(2)} per person</p>
              </td>
              <td align="right" style="padding:14px 16px;font-size:14px;font-weight:700;color:#111827;white-space:nowrap;vertical-align:middle;">$${packagePrice.toFixed(2)}</td>
            </tr>
            ${addons.length > 0 ? `
            <!-- Add-ons header -->
            <tr bgcolor="#fffbf5" style="background-color:#fffbf5;">
              <td colspan="2" style="padding:8px 16px 4px;border-top:1px solid #e5e7eb;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#d97706;">Add-ons</td>
            </tr>
            ${addons.map((addon: any, idx: number) => `
            <tr bgcolor="#fffbf5" style="background-color:#fffbf5;">
              <td style="padding:8px 16px${idx === addons.length - 1 ? ' 12px' : ''};border-top:1px solid #fef3c7;font-size:13px;color:#374151;vertical-align:middle;">
                ${addonName(addon)} <span style="color:#d97706;font-size:12px;">&times;${addon.quantity}</span>
              </td>
              <td align="right" style="padding:8px 16px${idx === addons.length - 1 ? ' 12px' : ''};border-top:1px solid #fef3c7;font-size:13px;font-weight:600;color:#374151;white-space:nowrap;vertical-align:middle;">+$${(Number(addon.price_at_booking) * Number(addon.quantity)).toFixed(2)}</td>
            </tr>`).join('')}` : ''}
            <!-- Total row -->
            <tr bgcolor="#ea580c" style="background-color:#ea580c;">
              <td style="padding:16px;font-size:14px;font-weight:700;color:#ffffff;border-top:2px solid #dc4e0a;">Total Paid</td>
              <td align="right" style="padding:16px;font-size:20px;font-weight:700;color:#ffffff;white-space:nowrap;border-top:2px solid #dc4e0a;">$${booking.total_price.toFixed(2)}</td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- DIVIDER -->
      <tr>
        <td bgcolor="#ffffff" style="background-color:#ffffff;padding:20px 40px 0;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid #e5e7eb;">&nbsp;</td></tr></table>
        </td>
      </tr>

      <!-- WHAT TO EXPECT -->
      <tr>
        <td bgcolor="#ffffff" style="background-color:#ffffff;padding:20px 40px 0;">
          <p style="margin:0 0 16px;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#ea580c;">What to Expect</p>
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td width="36" valign="top" style="padding-right:12px;padding-bottom:14px;">
                <table cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#fff7ed" style="background-color:#fff7ed;border-radius:50%;width:28px;height:28px;text-align:center;vertical-align:middle;font-size:12px;font-weight:700;color:#ea580c;line-height:28px;">1</td></tr></table>
              </td>
              <td valign="top" style="padding-bottom:14px;border-bottom:1px solid #f3f4f6;">
                <p style="margin:0 0 3px;font-size:13px;font-weight:700;color:#111827;">Reminder on the way</p>
                <p style="margin:0;font-size:13px;color:#6b7280;line-height:1.5;">You'll get a reminder email 24 hours before your tour with all final details.</p>
              </td>
            </tr>
            <tr><td colspan="2" style="height:14px;font-size:0;line-height:0;">&nbsp;</td></tr>
            <tr>
              <td width="36" valign="top" style="padding-right:12px;padding-bottom:14px;">
                <table cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#fff7ed" style="background-color:#fff7ed;border-radius:50%;width:28px;height:28px;text-align:center;vertical-align:middle;font-size:12px;font-weight:700;color:#ea580c;line-height:28px;">2</td></tr></table>
              </td>
              <td valign="top" style="padding-bottom:14px;border-bottom:1px solid #f3f4f6;">
                <p style="margin:0 0 3px;font-size:13px;font-weight:700;color:#111827;">Arrive a little early</p>
                <p style="margin:0;font-size:13px;color:#6b7280;line-height:1.5;">Please be at the meeting point 15 minutes before your scheduled start time.</p>
              </td>
            </tr>
            <tr><td colspan="2" style="height:14px;font-size:0;line-height:0;">&nbsp;</td></tr>
            <tr>
              <td width="36" valign="top" style="padding-right:12px;">
                <table cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#fff7ed" style="background-color:#fff7ed;border-radius:50%;width:28px;height:28px;text-align:center;vertical-align:middle;font-size:12px;font-weight:700;color:#ea580c;line-height:28px;">3</td></tr></table>
              </td>
              <td valign="top">
                <p style="margin:0 0 3px;font-size:13px;font-weight:700;color:#111827;">Pack light &amp; comfortably</p>
                <p style="margin:0;font-size:13px;color:#6b7280;line-height:1.5;">Wear comfortable clothing and bring sunscreen, water, and your sense of adventure!</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- HELP BANNER -->
      <tr>
        <td bgcolor="#ffffff" style="background-color:#ffffff;padding:24px 40px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td bgcolor="#f8fafc" style="background-color:#f8fafc;border-left:4px solid #ea580c;border-radius:0 8px 8px 0;padding:16px 20px;">
                <p style="margin:0 0 5px;font-size:13px;font-weight:700;color:#111827;">Need help?</p>
                <p style="margin:0;font-size:13px;color:#6b7280;line-height:1.6;">
                  Email <a href="mailto:info@baliadventours.com" style="color:#ea580c;text-decoration:none;font-weight:600;">info@baliadventours.com</a>
                  &nbsp;&bull;&nbsp; Call <a href="tel:+62123456789" style="color:#ea580c;text-decoration:none;font-weight:600;">+62 123 456 789</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- FOOTER -->
      <tr>
        <td align="center" bgcolor="#1f2937" style="background-color:#1f2937;border-radius:0 0 16px 16px;padding:24px 40px;">
          <p style="margin:0 0 4px;font-size:13px;font-weight:700;color:#f9fafb;letter-spacing:1px;">BALI ADVENTOURS</p>
          <p style="margin:0 0 14px;">
            <a href="https://baliadventours.vercel.app" style="font-size:12px;color:#fb923c;text-decoration:none;">baliadventours.vercel.app</a>
          </p>
          <p style="margin:0;font-size:11px;color:#6b7280;line-height:1.6;">
            &copy; 2026 Bali AdvenTours. All rights reserved.<br>
            You received this email because you made a booking on our platform.
          </p>
        </td>
      </tr>

    </table>
  </td></tr>
</table>

</body>
</html>`;

  // Admin notification email
  const adminEmailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Booking Received</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <tr>
            <td style="background-color: #111827; padding: 32px 40px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 700;">🎉 New Booking Received</h1>
            </td>
          </tr>

          <tr>
            <td style="padding: 40px;">
              
              <div style="background-color: #fff7ed; border-left: 4px solid #ea580c; padding: 16px 20px; margin-bottom: 24px;">
                <p style="margin: 0 0 4px; color: #9a3412; font-size: 12px; font-weight: 600; text-transform: uppercase;">Booking ID</p>
                <p style="margin: 0; color: #111827; font-size: 18px; font-weight: 700; font-family: 'Courier New', monospace;">${booking.id.slice(0, 8).toUpperCase()}</p>
              </div>

              <h2 style="margin: 0 0 16px; color: #111827; font-size: 18px; font-weight: 700;">Booking Details</h2>
              
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px; width: 40%;">Tour:</td>
                  <td style="padding: 8px 0; color: #111827; font-size: 14px; font-weight: 600;">${tourTitle}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Date:</td>
                  <td style="padding: 8px 0; color: #111827; font-size: 14px; font-weight: 600;">${bookingDate}</td>
                </tr>
                ${booking.time_slot ? `
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Time:</td>
                  <td style="padding: 8px 0; color: #111827; font-size: 14px; font-weight: 600;">${booking.time_slot}</td>
                </tr>
                ` : ''}
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Package:</td>
                  <td style="padding: 8px 0; color: #111827; font-size: 14px; font-weight: 600; text-transform: capitalize;">${booking.package_name || 'Standard'}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Participants:</td>
                  <td style="padding: 8px 0; color: #111827; font-size: 14px; font-weight: 600;">${booking.number_of_adults} Adult${booking.number_of_adults > 1 ? 's' : ''}${booking.number_of_children > 0 ? `, ${booking.number_of_children} Child${booking.number_of_children > 1 ? 'ren' : ''}` : ''}</td>
                </tr>
                <tr>
                  <td colspan="2" style="padding-top: 12px; border-top: 1px solid #e5e7eb;">
                    <p style="margin: 0 0 8px; color: #6b7280; font-size: 13px; font-weight: 600; text-transform: uppercase;">Price Breakdown</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-size: 14px;">Package Price (${booking.package_name || 'Standard'})</td>
                  <td style="padding: 6px 0; color: #111827; font-size: 14px; font-weight: 600;">$${packagePrice.toFixed(2)}</td>
                </tr>
                ${addons.length > 0 ? `
                ${addons.map((addon: any) => `
                  <tr>
                    <td style="padding: 4px 0; padding-left: 12px; color: #6b7280; font-size: 13px;">
                      ${addonName(addon)}
                      <br><span style="color: #9ca3af; font-size: 12px;">${addon.quantity} × $${addon.price_at_booking.toFixed(2)}</span>
                    </td>
                    <td style="padding: 4px 0; color: #111827; font-size: 13px; font-weight: 600;">
                      $${(addon.price_at_booking * addon.quantity).toFixed(2)}
                    </td>
                  </tr>
                `).join('')}
                <tr>
                  <td style="padding: 6px 0; color: #6b7280; font-size: 14px;">Add-ons Subtotal</td>
                  <td style="padding: 6px 0; color: #111827; font-size: 14px; font-weight: 600;">$${addons.reduce((sum: number, a: any) => sum + (a.price_at_booking * a.quantity), 0).toFixed(2)}</td>
                </tr>
                ` : ''}
                <tr>
                  <td style="padding: 8px 0; padding-top: 12px; border-top: 2px solid #059669; color: #111827; font-size: 15px; font-weight: 700;">Total Amount:</td>
                  <td style="padding: 8px 0; padding-top: 12px; border-top: 2px solid #059669; color: #059669; font-size: 16px; font-weight: 700;">$${booking.total_price.toFixed(2)}</td>
                </tr>
              </table>

              <h3 style="margin: 0 0 12px; color: #111827; font-size: 16px; font-weight: 700;">Customer Information</h3>
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px; width: 40%;">Name:</td>
                  <td style="padding: 8px 0; color: #111827; font-size: 14px; font-weight: 600;">${booking.guest_name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Email:</td>
                  <td style="padding: 8px 0; color: #111827; font-size: 14px;"><a href="mailto:${booking.guest_email}" style="color: #2563eb; text-decoration: none;">${booking.guest_email}</a></td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Phone:</td>
                  <td style="padding: 8px 0; color: #111827; font-size: 14px;">${booking.guest_phone}</td>
                </tr>
                ${booking.guest_country ? `
                <tr>
                  <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Country:</td>
                  <td style="padding: 8px 0; color: #111827; font-size: 14px;">${booking.guest_country}</td>
                </tr>
                ` : ''}
              </table>

              ${booking.special_requests ? `
              <h3 style="margin: 0 0 12px; color: #111827; font-size: 16px; font-weight: 700;">Special Requests</h3>
              <div style="background-color: #fef3c7; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
                <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">${booking.special_requests}</p>
              </div>
              ` : ''}

              <div style="background-color: #f3f4f6; border-radius: 8px; padding: 16px; text-align: center;">
                <p style="margin: 0; color: #6b7280; font-size: 13px;">
                  View in admin dashboard: <a href="https://baliadventours.vercel.app/admin/bookings" style="color: #2563eb; text-decoration: none; font-weight: 600;">Manage Bookings</a>
                </p>
              </div>

            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  // Send customer email
  const customerResponse = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'api-key': brevoApiKey
    },
    body: JSON.stringify({
      sender: { name: fromName, email: fromEmail },
      to: [{ email: booking.guest_email, name: booking.guest_name }],
      subject: `Booking Confirmed - ${tourTitle}`,
      htmlContent: customerEmailHtml
    })
  });

  if (!customerResponse.ok) {
    const error = await customerResponse.text();
    console.error('Failed to send customer email:', error);
  } else {
    console.log('✅ Customer email sent successfully');
  }

  // Send admin email
  const adminResponse = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'api-key': brevoApiKey
    },
    body: JSON.stringify({
      sender: { name: fromName, email: fromEmail },
      to: [{ email: adminEmail, name: 'Admin' }],
      subject: `New Booking: ${tourTitle} - ${booking.guest_name}`,
      htmlContent: adminEmailHtml
    })
  });

  if (!adminResponse.ok) {
    const error = await adminResponse.text();
    console.error('Failed to send admin email:', error);
  } else {
    console.log('✅ Admin email sent successfully');
  }
}

// ============================================
// COMMUNICATIONS ENDPOINTS
// ============================================

// Get comms settings
app.get("/make-server-f68efdf5/comms/settings", async (c) => {
  try {
    const settings = await kv.get('comms_settings');
    const defaults = {
      whatsapp_number: '62123456789',
      whatsapp_message: "Hello! I'm interested in booking a Bali tour. Can you help me?",
      abandoned_recovery_enabled: true,
      recovery_delay_hours: 1,
      recovery_subject: 'Did you forget something? Your Bali tour is waiting 🌴',
      review_request_enabled: true,
      review_request_delay_hours: 24,
    };
    return c.json({ data: settings ? { ...defaults, ...settings } : defaults });
  } catch (error: any) {
    console.error('Error getting comms settings:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Save comms settings
app.post("/make-server-f68efdf5/comms/settings", async (c) => {
  try {
    const body = await c.req.json();
    await kv.set('comms_settings', body);
    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error saving comms settings:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Track abandoned booking intent
app.post("/make-server-f68efdf5/comms/track-abandoned", async (c) => {
  try {
    const body = await c.req.json();
    const { sessionId, email, name, tourTitle, tourId, packageName, totalPrice } = body;
    if (!sessionId || !email) return c.json({ error: 'Missing sessionId or email' }, 400);
    const existing: any = await kv.get(`abandoned_booking_${sessionId}`);
    if (existing && existing.email_sent) return c.json({ success: true, skipped: true });
    await kv.set(`abandoned_booking_${sessionId}`, {
      sessionId, email, name: name || '', tourTitle: tourTitle || '',
      tourId: tourId || '', packageName: packageName || 'standard',
      totalPrice: totalPrice || 0,
      timestamp: existing?.timestamp || new Date().toISOString(),
      email_sent: false,
    });
    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error tracking abandoned booking:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Clear abandoned booking intent (on successful booking completion)
app.delete("/make-server-f68efdf5/comms/clear-abandoned/:sessionId", async (c) => {
  try {
    const sessionId = c.req.param('sessionId');
    await kv.del(`abandoned_booking_${sessionId}`);
    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error clearing abandoned booking:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Get abandoned booking stats
app.get("/make-server-f68efdf5/comms/abandoned-stats", async (c) => {
  try {
    const intents: any[] = await kv.getByPrefix('abandoned_booking_');
    const valid = intents.filter(i => i && typeof i === 'object' && i.email);
    const emailsSent = valid.filter(i => i.email_sent).length;
    const pending = valid.filter(i => !i.email_sent).length;
    return c.json({ data: { total: valid.length, emailsSent, pending, intents: valid } });
  } catch (error: any) {
    console.error('Error getting abandoned stats:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Get review request stats
app.get("/make-server-f68efdf5/comms/review-stats", async (c) => {
  try {
    const sent: any[] = await kv.getByPrefix('review_sent_');
    return c.json({ data: { totalSent: sent.length } });
  } catch (error: any) {
    console.error('Error getting review stats:', error);
    return c.json({ error: error.message }, 500);
  }
});

// CRON: Process abandoned bookings — send recovery emails via Brevo
app.post("/make-server-f68efdf5/cron/abandoned-recovery", async (c) => {
  try {
    const rawSettings: any = await kv.get('comms_settings');
    const enabled = rawSettings?.abandoned_recovery_enabled !== false;
    if (!enabled) return c.json({ success: true, skipped: true, reason: 'disabled' });
    const delayHours = Number(rawSettings?.recovery_delay_hours ?? 1);
    const subject = rawSettings?.recovery_subject || "Did you forget something? Your Bali tour is waiting 🌴";
    const brevoApiKey = Deno.env.get('BREVO_API_KEY');
    const fromEmail = Deno.env.get('FROM_EMAIL') || 'noreply@baliadventours.com';
    const fromName = Deno.env.get('FROM_NAME') || 'Bali AdvenTours';
    const siteUrl = Deno.env.get('SITE_URL') || 'https://baliadventours.vercel.app';
    const intents: any[] = await kv.getByPrefix('abandoned_booking_');
    const now = Date.now();
    let sent = 0; let skipped = 0;

    for (const intent of intents) {
      if (!intent || !intent.email || intent.email_sent) { skipped++; continue; }
      if (now - new Date(intent.timestamp).getTime() < delayHours * 3600000) { skipped++; continue; }

      if (brevoApiKey) {
        const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
<tr><td align="center"><table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;max-width:600px;">
<tr><td style="background:#ea580c;padding:40px;text-align:center;">
  <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:3px;color:#fed7aa;text-transform:uppercase;">BALI ADVENTOURS</p>
  <h1 style="margin:0;font-size:24px;font-weight:700;color:#fff;">Your Bali Adventure Awaits 🌴</h1>
  <p style="margin:8px 0 0;font-size:14px;color:#fed7aa;">You left something behind…</p>
</td></tr>
<tr><td style="padding:40px;">
  <p style="font-size:16px;color:#374151;">Hi ${intent.name || 'there'},</p>
  <p style="font-size:15px;color:#374151;line-height:1.7;">We noticed you started booking <strong>${intent.tourTitle || 'a tour'}</strong> but didn't complete your reservation. Your spot isn't guaranteed until payment is confirmed!</p>
  ${intent.totalPrice ? `<div style="background:#fff7ed;border:2px dashed #fb923c;border-radius:12px;padding:20px;margin:24px 0;text-align:center;"><p style="margin:0 0 4px;font-size:12px;color:#9a3412;font-weight:600;text-transform:uppercase;">Your booking total</p><p style="margin:0;font-size:30px;font-weight:700;color:#ea580c;">$${Number(intent.totalPrice).toFixed(0)}</p></div>` : ''}
  <div style="text-align:center;margin:32px 0;"><a href="${siteUrl}" style="background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:700;font-size:16px;">Complete My Booking →</a></div>
  <p style="font-size:14px;color:#374151;">With aloha,<br/><strong>The Bali AdvenTours Team</strong></p>
</td></tr>
<tr><td style="padding:16px 40px;background:#f9fafb;border-top:1px solid #e5e7eb;text-align:center;"><p style="margin:0;font-size:12px;color:#9ca3af;">You received this because you started a booking at Bali AdvenTours.</p></td></tr>
</table></td></tr></table></body></html>`;

        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: { 'api-key': brevoApiKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({ sender: { name: fromName, email: fromEmail }, to: [{ email: intent.email, name: intent.name || intent.email }], subject, htmlContent: html }),
        });
        if (res.ok) {
          await kv.set(`abandoned_booking_${intent.sessionId}`, { ...intent, email_sent: true, email_sent_at: new Date().toISOString() });
          sent++;
          console.log(`✅ Abandoned recovery sent to ${intent.email}`);
        } else {
          console.error(`❌ Recovery email failed for ${intent.email}:`, await res.text());
        }
      } else {
        await kv.set(`abandoned_booking_${intent.sessionId}`, { ...intent, email_sent: true });
        sent++;
      }
    }
    return c.json({ success: true, sent, skipped });
  } catch (error: any) {
    console.error('Error in abandoned-recovery cron:', error);
    return c.json({ error: error.message }, 500);
  }
});

// CRON: Send review request emails after tour completion
app.post("/make-server-f68efdf5/cron/review-requests", async (c) => {
  try {
    const rawSettings: any = await kv.get('comms_settings');
    const enabled = rawSettings?.review_request_enabled !== false;
    if (!enabled) return c.json({ success: true, skipped: true, reason: 'disabled' });
    const delayHours = Number(rawSettings?.review_request_delay_hours ?? 24);
    const brevoApiKey = Deno.env.get('BREVO_API_KEY');
    const fromEmail = Deno.env.get('FROM_EMAIL') || 'noreply@baliadventours.com';
    const fromName = Deno.env.get('FROM_NAME') || 'Bali AdvenTours';
    const siteUrl = Deno.env.get('SITE_URL') || 'https://baliadventours.vercel.app';

    const targetDate = new Date(Date.now() - delayHours * 3600000).toISOString().split('T')[0];
    const windowStart = new Date(Date.now() - 14 * 86400000).toISOString().split('T')[0];

    const { data: bookings, error } = await supabase
      .from('bookings')
      .select('id, guest_name, guest_email, booking_date, tour_id, tours(title)')
      .lte('booking_date', targetDate)
      .gte('booking_date', windowStart)
      .in('status', ['confirmed', 'completed']);

    if (error) return c.json({ error: error.message }, 500);

    let sent = 0; let skipped = 0;
    for (const booking of (bookings || [])) {
      const alreadySent = await kv.get(`review_sent_${booking.id}`);
      if (alreadySent) { skipped++; continue; }
      const tourTitle = (booking as any).tours?.title || 'your recent tour';
      const reviewUrl = `${siteUrl}/tour/${booking.tour_id}#reviews`;

      if (brevoApiKey) {
        const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
<tr><td align="center"><table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;max-width:600px;">
<tr><td style="background:#ea580c;padding:40px;text-align:center;">
  <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:3px;color:#fed7aa;text-transform:uppercase;">BALI ADVENTOURS</p>
  <div style="font-size:48px;">⭐</div>
  <h1 style="margin:8px 0;font-size:24px;font-weight:700;color:#fff;">How was your Bali adventure?</h1>
  <p style="margin:0;font-size:14px;color:#fed7aa;">We'd love to hear from you!</p>
</td></tr>
<tr><td style="padding:40px;">
  <p style="font-size:16px;color:#374151;">Hi ${booking.guest_name || 'there'},</p>
  <p style="font-size:15px;color:#374151;line-height:1.7;">We hope you had a magical time on your <strong>${tourTitle}</strong> experience! 🌴 Your honest feedback helps other travellers and takes only <strong>2 minutes</strong>.</p>
  <div style="text-align:center;margin:32px 0;"><a href="${reviewUrl}" style="background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:700;font-size:16px;">⭐ Leave My Review</a></div>
  <p style="font-size:14px;color:#374151;">With gratitude,<br/><strong>The Bali AdvenTours Team</strong></p>
</td></tr>
<tr><td style="padding:16px 40px;background:#f9fafb;border-top:1px solid #e5e7eb;text-align:center;"><p style="margin:0;font-size:12px;color:#9ca3af;">You received this because you completed a tour with Bali AdvenTours.</p></td></tr>
</table></td></tr></table></body></html>`;

        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: { 'api-key': brevoApiKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({ sender: { name: fromName, email: fromEmail }, to: [{ email: booking.guest_email, name: booking.guest_name || booking.guest_email }], subject: `How was your Bali adventure? ⭐ Share your experience`, htmlContent: html }),
        });
        if (res.ok) {
          await kv.set(`review_sent_${booking.id}`, { bookingId: booking.id, sentAt: new Date().toISOString() });
          sent++;
          console.log(`✅ Review request sent to ${booking.guest_email}`);
        } else {
          console.error(`❌ Review email failed for ${booking.guest_email}:`, await res.text());
        }
      } else {
        await kv.set(`review_sent_${booking.id}`, { bookingId: booking.id, sentAt: new Date().toISOString() });
        sent++;
      }
    }
    return c.json({ success: true, sent, skipped });
  } catch (error: any) {
    console.error('Error in review-requests cron:', error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================
// ANALYTICS ENDPOINTS
// ============================================

// Aggregate add-on performance from KV store
app.get("/make-server-f68efdf5/analytics/addons", async (c) => {
  try {
    const allAddonArrays = await kv.getByPrefix('booking_addons_v2_');
    const stats: Record<string, { qty: number; revenue: number; bookingCount: number }> = {};

    for (const addonArray of allAddonArrays) {
      if (!Array.isArray(addonArray)) continue;
      const seenInBooking = new Set<string>();
      for (const addon of addonArray) {
        const name = addon.name || (addon.addon && addon.addon.name) || 'Unknown Add-on';
        if (!stats[name]) stats[name] = { qty: 0, revenue: 0, bookingCount: 0 };
        const qty = Number(addon.quantity) || 1;
        const unitPrice = Number(addon.price_at_booking ?? addon.price) || 0;
        stats[name].qty += qty;
        stats[name].revenue += unitPrice * qty;
        if (!seenInBooking.has(name)) {
          stats[name].bookingCount += 1;
          seenInBooking.add(name);
        }
      }
    }

    const result = Object.entries(stats)
      .map(([name, s]) => ({
        name,
        totalQty: s.qty,
        totalRevenue: Number(s.revenue.toFixed(2)),
        bookingCount: s.bookingCount,
      }))
      .sort((a, b) => b.totalRevenue - a.totalRevenue);

    return c.json({ data: result });
  } catch (error: any) {
    console.error('Error in analytics/addons endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// Get booking add-ons
app.get("/make-server-f68efdf5/bookings/:bookingId/addons", async (c) => {
  try {
    const bookingId = c.req.param('bookingId');

    const addons = await getBookingAddons(bookingId);

    return c.json({ data: addons });
  } catch (error: any) {
    console.error('Error in get booking add-ons endpoint:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// ============================================
// REVIEWS ENDPOINTS
// ============================================

// GET approved reviews for a tour (by UUID or slug)
app.get("/make-server-f68efdf5/tours/:tourId/reviews", async (c) => {
  try {
    const tourId = c.req.param('tourId');

    // Resolve slug → UUID if the param isn't already a UUID
    let resolvedTourId = tourId;
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidPattern.test(tourId)) {
      const { data: tourRow } = await supabase.from('tours').select('id').eq('slug', tourId).single();
      if (tourRow) resolvedTourId = tourRow.id;
    }

    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('tour_id', resolvedTourId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching reviews:', error);
      return c.json({ error: error.message }, 500);
    }

    console.log(`Fetched ${(data || []).length} approved reviews for tour ${resolvedTourId}`);
    return c.json({ data: data || [] });
  } catch (error: any) {
    console.error('Error in GET /tours/:tourId/reviews:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// POST a new review (public — stays pending until admin approves)
app.post("/make-server-f68efdf5/tours/:tourId/reviews", async (c) => {
  try {
    const tourId = c.req.param('tourId');
    const body = await c.req.json();
    const { name, email, country, rating, title, comment } = body;

    if (!name || !email || !rating || !comment) {
      return c.json({ error: 'Missing required fields: name, email, rating, comment' }, 400);
    }
    if (String(comment).length < 50) {
      return c.json({ error: 'Review comment must be at least 50 characters' }, 400);
    }

    // Resolve slug → UUID if needed
    let resolvedTourId = tourId;
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidPattern.test(tourId)) {
      const { data: tourRow } = await supabase.from('tours').select('id').eq('slug', tourId).single();
      if (tourRow) resolvedTourId = tourRow.id;
    }

    const { data, error } = await supabase.from('reviews').insert({
      tour_id: resolvedTourId,
      name,
      email,
      country: country || null,
      rating: Number(rating),
      title: title || null,
      comment,
      status: 'pending',
      verified: false,
    }).select().single();

    if (error) {
      console.error('Error inserting review:', error);
      return c.json({ error: error.message }, 500);
    }

    console.log(`Review submitted (pending) for tour ${resolvedTourId} by ${email}`);
    return c.json({ data }, 201);
  } catch (error: any) {
    console.error('Error in POST /tours/:tourId/reviews:', error);
    return c.json({ error: error.message || 'Internal server error' }, 500);
  }
});

// ============================================
// SITE SETTINGS ENDPOINTS
// ============================================

// Get site settings (public — needed by frontend pages without auth)
app.get("/make-server-f68efdf5/site-settings", async (c) => {
  try {
    const settings = await kv.get('site_settings_v1');
    return c.json({ data: settings || {} });
  } catch (error: any) {
    console.error('Error getting site settings:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Save site settings (admin only by convention)
app.post("/make-server-f68efdf5/site-settings", async (c) => {
  try {
    const body = await c.req.json();
    await kv.set('site_settings_v1', body);
    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error saving site settings:', error);
    return c.json({ error: error.message }, 500);
  }
});

Deno.serve(app.fetch);