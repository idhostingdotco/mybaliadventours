import type { Tour as StaticTour } from '../app/data/tours';
import type { Tour as DBTour } from './supabase';

/**
 * Convert static tour data to database tour format
 */
export const adaptStaticTourToDBTour = (tour: StaticTour): DBTour => {
  return {
    id: tour.id,
    title: tour.title,
    slug: tour.id, // Using id as slug for static tours
    description: tour.description || '',
    long_description: tour.description || '',
    short_description: tour.description?.substring(0, 200) || '',
    price: tour.price,
    original_price: tour.originalPrice || null,
    duration: tour.duration,
    group_size: tour.maxPerson ? `Up to ${tour.maxPerson} people` : undefined,
    location: tour.location,
    category: tour.category.toLowerCase().replace(/\s+/g, '-'),
    rating: tour.rating,
    review_count: tour.reviewCount,
    featured: tour.featured || false,
    status: 'published' as const,
    image: tour.image,
    images: tour.image ? [tour.image] : [],
    highlights: tour.highlights || [],
    included: tour.included || [],
    excluded: tour.notIncluded || [],
    itinerary: tour.itinerary?.map((item, index) => ({
      day: index + 1,
      time: item.time,
      title: item.activity,
      description: item.activity,
      activities: [item.activity]
    })) || [],
    packages: [],
    meeting_point: undefined,
    what_to_bring: [],
    important_info: [],
    cancellation_policy: undefined,
    min_participants: tour.minPerson,
    max_participants: tour.maxPerson,
    languages: ['English'],
    difficulty_level: undefined,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
};

/**
 * Convert array of static tours to database format
 */
export const adaptStaticTours = (tours: StaticTour[]): DBTour[] => {
  return tours.map(adaptStaticTourToDBTour);
};
