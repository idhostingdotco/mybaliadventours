import { Link } from "react-router";
import { Star, Heart, GitCompare } from "lucide-react";
import { Tour } from "../../lib/supabase";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { OptimizedImage } from "./OptimizedImage";
import { useState } from "react";
import { useCompare } from "../../contexts/CompareContext";

interface TourCardProps {
  tour: Tour;
  showCompare?: boolean;
  liveRating?: number | null;
  liveReviewCount?: number | null;
}

export function TourCard({ tour, showCompare = false, liveRating, liveReviewCount }: TourCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const { addToCompare, removeFromCompare, isInCompare, isFull } = useCompare();

  const inCompare = isInCompare(tour.id);

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    if (inCompare) removeFromCompare(tour.id);
    else if (!isFull) addToCompare(tour);
  };

  const discount = tour.original_price
    ? Math.round(((tour.original_price - tour.price) / tour.original_price) * 100)
    : 0;

  // Use live rating from reviews table if available, fall back to stored value
  const displayRating = liveRating != null ? liveRating : tour.rating;
  const displayReviewCount = liveReviewCount != null ? liveReviewCount : tour.review_count;

  // Calculate the lowest adult price from packages
  const getLowestAdultPrice = (): number => {
    if (!tour.packages || tour.packages.length === 0) {
      return tour.price; // Fallback to tour.price if no packages
    }

    let lowestPrice = Infinity;

    tour.packages.forEach((pkg) => {
      if (pkg.pricing?.adult && pkg.pricing.adult.length > 0) {
        // Find the minimum price in all adult pricing tiers
        pkg.pricing.adult.forEach((tier) => {
          if (tier.price < lowestPrice) {
            lowestPrice = tier.price;
          }
        });
      }
    });

    return lowestPrice === Infinity ? tour.price : lowestPrice;
  };

  return (
    <div className="group">
      <Link to={`/tour/${tour.slug || tour.id}`} className="block">
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden rounded-xl mb-3">
          <OptimizedImage
            src={tour.image}
            alt={tour.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            lazy={true}
            blur={true}
          />

          {/* Popular Badge */}
          {displayReviewCount > 50 && (
            <div className="absolute top-3 left-3 bg-white px-3 py-1 rounded-full text-xs font-semibold text-gray-900 shadow-sm">
              Popular
            </div>
          )}

          {/* Heart Icon */}
          <button
            onClick={(e) => {
              e.preventDefault();
              setIsFavorite(!isFavorite);
            }}
            className="absolute top-3 right-3 p-2 hover:scale-110 transition-transform"
          >
            <Heart
              className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'fill-white/70 text-white stroke-[2]'}`}
            />
          </button>

          {/* Compare pill — bottom-left of image, outside the Link click */}
          {showCompare && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (inCompare) removeFromCompare(tour.id);
                else if (!isFull) addToCompare(tour);
              }}
              disabled={!inCompare && isFull}
              className={`absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium shadow-sm transition-all ${
                inCompare
                  ? 'bg-orange-500 text-white'
                  : isFull
                  ? 'bg-white/70 text-gray-300 cursor-not-allowed'
                  : 'bg-white/85 backdrop-blur-sm text-gray-700 hover:bg-white hover:text-orange-600'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>{inCompare ? 'Added ✓' : 'Compare'}</span>
            </button>
          )}
        </div>

        {/* Content */}
        <div className="space-y-1">
          {/* Location & Rating */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-xs text-gray-500 line-clamp-1">
              {tour.location}
            </h3>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Star className="w-3 h-3 fill-gray-900 text-gray-900" />
              <span className="text-[15px] font-medium text-gray-900">
                {displayRating > 0 ? displayRating : '—'}
              </span>
            </div>
          </div>

          {/* Title */}
          <p className="text-[15px] text-gray-900 font-bold line-clamp-2">
            {tour.title}
          </p>

          {/* Duration */}
          <p className="text-xs text-gray-500">
            {tour.duration}
          </p>

          {/* Price */}
          <div className="pt-1">
            <div className="flex items-baseline gap-1">
              <span className="text-[15px] text-gray-600">from</span>
              <span className="font-bold text-[15px] text-gray-900">
                ${getLowestAdultPrice()}
              </span>
              <span className="text-[15px] text-gray-600">
                /person
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}