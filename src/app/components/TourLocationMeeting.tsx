import { MapPin, Navigation, CheckCircle } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface LocationDetails {
  meeting_point?: string;
  meeting_point_details?: string;
  pickup_available?: boolean;
  pickup_details?: string;
  map_url?: string;
}

interface TourLocationMeetingProps {
  locationDetails?: LocationDetails;
}

export function TourLocationMeeting({ locationDetails }: TourLocationMeetingProps) {
  // Check if we have any meaningful location data
  const hasLocationData = locationDetails && (
    locationDetails.meeting_point || 
    locationDetails.meeting_point_details || 
    locationDetails.pickup_available ||
    locationDetails.map_url
  );

  if (!hasLocationData) {
    return null;
  }

  // Convert Google Maps URL to embeddable format
  const getEmbedUrl = (url?: string): string | null => {
    if (!url) return null;

    // If it's already an embed URL, return as-is
    if (url.includes('/embed') || url.includes('output=embed')) {
      return url;
    }

    // Extract coordinates or place ID from various Google Maps URL formats
    try {
      // Handle maps.app.goo.gl or shortened URLs - just show Bali
      if (url.includes('maps.app.goo.gl') || url.includes('goo.gl')) {
        // Use simple embed format that doesn't require API key
        return `https://www.google.com/maps?q=Bali,Indonesia&output=embed&z=10`;
      }

      // Handle standard Google Maps URLs with coordinates
      const coordMatch = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      if (coordMatch) {
        const [, lat, lng] = coordMatch;
        return `https://www.google.com/maps?q=${lat},${lng}&output=embed&z=15`;
      }

      // Handle place URLs
      const placeMatch = url.match(/place\/([^/]+)/);
      if (placeMatch) {
        const placeName = placeMatch[1];
        return `https://www.google.com/maps?q=${placeName}&output=embed`;
      }

      // Default fallback to Bali
      return `https://www.google.com/maps?q=Bali,Indonesia&output=embed&z=10`;
    } catch (error) {
      console.error('Error parsing map URL:', error);
      return null;
    }
  };

  const embedUrl = getEmbedUrl(locationDetails.map_url);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Location & Meeting Point</h2>
      
      {/* Map */}
      {embedUrl && (
        <div className="bg-gray-200 rounded-lg h-96 mb-6 relative overflow-hidden">
          <iframe
            src={embedUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-full"
          />
        </div>
      )}

      {!embedUrl && (
        <div className="bg-gray-200 rounded-lg h-96 mb-6 relative overflow-hidden">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1524661135-423995f22d0b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwbWFwfGVufDB8fHx8MTczNjE3NzIwNHww&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Location map"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
            <div className="bg-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 cursor-pointer hover:bg-gray-50 transition">
              <Navigation className="w-5 h-5 text-orange-600" />
              <span className="font-semibold text-gray-900">View on Google Maps</span>
            </div>
          </div>
        </div>
      )}

      {/* Meeting Point Details */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        {locationDetails.meeting_point && (
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-orange-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Meeting Point</h3>
              <p className="text-gray-700">{locationDetails.meeting_point}</p>
              {locationDetails.meeting_point_details && (
                <p className="text-gray-600 text-sm mt-2">{locationDetails.meeting_point_details}</p>
              )}
            </div>
          </div>
        )}

        {locationDetails.pickup_available && (
          <div className="flex items-start gap-3 pt-4 border-t border-gray-200">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Pickup Available</h3>
              <p className="text-gray-700">
                {locationDetails.pickup_details || "Hotel pickup is included for this tour."}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}