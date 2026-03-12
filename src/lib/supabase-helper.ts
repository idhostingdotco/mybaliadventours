import { supabase } from './supabase';
import type { Tour } from './supabase';

// Check if Supabase is properly configured
export const isSupabaseConfigured = () => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  
  return url && key && url !== 'https://placeholder.supabase.co';
};

// Fetch tours with error handling
export const fetchTours = async (): Promise<Tour[]> => {
  // If Supabase is not configured, return empty array
  if (!isSupabaseConfigured()) {
    console.warn('⚠️ Supabase not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables.');
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('tours')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching tours from Supabase:', error);
    return [];
  }
};

// Fetch single tour with error handling
export const fetchTourBySlug = async (slug: string): Promise<Tour | null> => {
  if (!isSupabaseConfigured()) {
    console.warn('⚠️ Supabase not configured.');
    return null;
  }

  try {
    console.log(`🔍 Fetching tour by slug: "${slug}"`);
    
    const { data, error } = await supabase
      .from('tours')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .single();

    if (error) {
      console.error('❌ Supabase error fetching tour:', error);
      console.log('💡 Tip: Make sure your tour has status="published" in the database');
      return null;
    }

    if (!data) {
      console.warn(`⚠️ No published tour found with slug: "${slug}"`);
      return null;
    }

    console.log(`✅ Tour found in database:`, data.title);
    console.log(`   - Rating: ${data.rating}`);
    console.log(`   - Status: ${data.status}`);

    // Parse JSON fields if they're strings
    if (data) {
      const parsed = { ...data };
      
      // List of fields that should be parsed if they're strings
      const jsonFields = [
        'images', 
        'highlights', 
        'included', 
        'excluded', 
        'itinerary', 
        'packages',
        'what_to_bring',
        'important_info',
        'what_we_do',
        'languages',
        'location_details',
        'faqs',
        'reviews',
        'contact_info',
        'time_slots'
      ];
      
      jsonFields.forEach(field => {
        if (parsed[field] && typeof parsed[field] === 'string') {
          try {
            parsed[field] = JSON.parse(parsed[field]);
            console.log(`✅ Parsed ${field} from string to object`);
          } catch (e) {
            console.warn(`⚠️ Failed to parse ${field}:`, e);
          }
        }
        
        // Deep parse: if the field is an array, check if items need parsing
        if (Array.isArray(parsed[field])) {
          parsed[field] = parsed[field].map((item: any) => {
            if (typeof item === 'string') {
              try {
                const parsedItem = JSON.parse(item);
                console.log(`✅ Deep parsed item in ${field}:`, parsedItem);
                return parsedItem;
              } catch (e) {
                // Not JSON, return as-is
                return item;
              }
            }
            return item;
          });
        }
      });
      
      return parsed;
    }

    return data;
  } catch (error) {
    console.error('Error fetching tour by slug from Supabase:', error);
    return null;
  }
};