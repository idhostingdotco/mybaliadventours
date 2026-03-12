import { Star, Check } from "lucide-react";
import type { TourReview } from "../../lib/supabase";

interface DatabaseReviewsProps {
  reviews: TourReview[];
  tourRating: number;
  reviewCount: number;
}

export function DatabaseReviews({ reviews, tourRating, reviewCount }: DatabaseReviewsProps) {
  // Calculate rating distribution from actual reviews
  const calculateRatingDistribution = () => {
    if (!reviews || reviews.length === 0) {
      return { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    }

    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(review => {
      if (review.rating >= 1 && review.rating <= 5) {
        distribution[review.rating as keyof typeof distribution]++;
      }
    });

    return distribution;
  };

  const ratingDistribution = calculateRatingDistribution();
  const totalReviews = reviews.length;

  // Calculate percentage for each rating
  const getRatingPercentage = (rating: number) => {
    if (totalReviews === 0) return 0;
    return Math.round((ratingDistribution[rating as keyof typeof ratingDistribution] / totalReviews) * 100);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Reviews</h2>
        <div className="flex items-center gap-6 bg-gray-50 rounded-lg p-6">
          <div className="text-center">
            <div className="text-5xl font-bold text-gray-900 mb-2">{tourRating.toFixed(1)}</div>
            <div className="flex items-center gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`w-5 h-5 ${
                    i < Math.floor(tourRating) 
                      ? 'fill-yellow-400 text-yellow-400' 
                      : 'text-gray-300'
                  }`} 
                />
              ))}
            </div>
            <p className="text-sm text-gray-600">{reviewCount} reviews</p>
          </div>
          <div className="flex-1 space-y-2">
            {[5, 4, 3, 2, 1].map((rating) => {
              const percentage = getRatingPercentage(rating);
              return (
                <div key={rating} className="flex items-center gap-3">
                  <span className="text-sm text-gray-600 w-8">{rating} ★</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-orange-600 h-2 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-12">{percentage}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reviews List */}
      {reviews && reviews.length > 0 ? (
        <div className="space-y-6 mb-8">
          {reviews.map((review, index) => (
            <div key={review.id || index} className="border-b border-gray-200 pb-6">
              <div className="flex items-start gap-4">
                {review.avatar ? (
                  <img 
                    src={review.avatar} 
                    alt={review.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-lg">
                    {review.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold text-gray-900">{review.name}</h4>
                    {review.verified && (
                      <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-4 h-4 ${
                            i < review.rating 
                              ? 'fill-yellow-400 text-yellow-400' 
                              : 'text-gray-300'
                          }`} 
                        />
                      ))}
                    </div>
                    {review.country && (
                      <>
                        <span className="text-sm text-gray-600">{review.country}</span>
                        <span className="text-sm text-gray-400">•</span>
                      </>
                    )}
                    <span className="text-sm text-gray-600">{review.date}</span>
                  </div>
                  {review.title && (
                    <h5 className="font-semibold text-gray-900 mb-2">{review.title}</h5>
                  )}
                  <p className="text-gray-700 text-sm leading-relaxed">{review.comment}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg mb-8">
          <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 text-sm">No reviews yet. Be the first to share your experience!</p>
        </div>
      )}
    </div>
  );
}
