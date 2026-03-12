import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useCustomerAuth } from '../../../contexts/CustomerAuthContext';
import { CustomerLayout } from '../../components/customer/CustomerLayout';
import { supabase } from '../../../lib/supabase';
import { Heart, MapPin, Star, Clock, DollarSign, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface WishlistItem {
  id: string;
  created_at: string;
  tours: {
    id: string;
    title: string;
    slug: string;
    image: string;
    location: string;
    price: number;
    original_price: number | null;
    duration: string;
    rating: number;
    review_count: number;
    short_description: string;
  };
}

export default function WishlistPage() {
  const { customer } = useCustomerAuth();
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, [customer]);

  const fetchWishlist = async () => {
    if (!customer) return;

    try {
      const { data, error } = await supabase
        .from('wishlists')
        .select(`
          id,
          created_at,
          tours (
            id,
            title,
            slug,
            image,
            location,
            price,
            original_price,
            duration,
            rating,
            review_count,
            short_description
          )
        `)
        .eq('user_id', customer.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWishlist(data || []);
    } catch (error) {
      console.error('Error fetching wishlist:', error);
      toast.error('Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (wishlistId: string, tourTitle: string) => {
    try {
      const { error } = await supabase
        .from('wishlists')
        .delete()
        .eq('id', wishlistId);

      if (error) throw error;

      setWishlist(prev => prev.filter(item => item.id !== wishlistId));
      toast.success(`Removed "${tourTitle}" from wishlist`);
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      toast.error('Failed to remove from wishlist');
    }
  };

  if (loading) {
    return (
      <CustomerLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Wishlist</h1>
            <p className="text-gray-600">
              {wishlist.length} {wishlist.length === 1 ? 'tour' : 'tours'} saved for later
            </p>
          </div>
          {wishlist.length > 0 && (
            <Heart className="w-8 h-8 text-pink-500 fill-pink-500" />
          )}
        </div>

        {/* Wishlist Grid */}
        {wishlist.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {wishlist.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-orange-300 transition-all hover:shadow-lg group"
              >
                {/* Tour Image */}
                <div className="relative h-56 overflow-hidden bg-gray-100">
                  {item.tours.image ? (
                    <img
                      src={item.tours.image}
                      alt={item.tours.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <MapPin className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                  
                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromWishlist(item.id, item.tours.title)}
                    className="absolute top-3 right-3 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-50 transition-colors group/btn"
                    title="Remove from wishlist"
                  >
                    <Heart className="w-5 h-5 text-pink-500 fill-pink-500 group-hover/btn:text-red-600" />
                  </button>

                  {/* Discount Badge */}
                  {item.tours.original_price && item.tours.original_price > item.tours.price && (
                    <div className="absolute top-3 left-3 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      {Math.round(((item.tours.original_price - item.tours.price) / item.tours.original_price) * 100)}% OFF
                    </div>
                  )}
                </div>

                {/* Tour Details */}
                <div className="p-5">
                  <Link 
                    to={`/tour/${item.tours.slug}`}
                    className="block group-hover:text-orange-600 transition-colors"
                  >
                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1">
                      {item.tours.title}
                    </h3>
                  </Link>

                  {/* Location & Rating */}
                  <div className="flex items-center justify-between mb-3 text-sm">
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{item.tours.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="font-semibold text-gray-900">{item.tours.rating}</span>
                      <span className="text-gray-500">({item.tours.review_count})</span>
                    </div>
                  </div>

                  {/* Duration */}
                  <div className="flex items-center gap-1.5 text-sm text-gray-600 mb-3">
                    <Clock className="w-4 h-4" />
                    <span>{item.tours.duration}</span>
                  </div>

                  {/* Description */}
                  {item.tours.short_description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {item.tours.short_description}
                    </p>
                  )}

                  {/* Price & CTA */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div>
                      <div className="flex items-center gap-2">
                        {item.tours.original_price && item.tours.original_price > item.tours.price && (
                          <span className="text-sm text-gray-400 line-through">
                            ${item.tours.original_price}
                          </span>
                        )}
                        <span className="text-2xl font-bold text-orange-600">
                          ${item.tours.price}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500">per person</span>
                    </div>
                    <Link
                      to={`/booking/${item.tours.id}`}
                      className="px-5 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium text-sm"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="w-20 h-20 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-10 h-10 text-pink-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Your Wishlist is Empty</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Start adding tours to your wishlist by clicking the heart icon on any tour. 
              Save your favorites and book them later!
            </p>
            <Link
              to="/tour"
              className="inline-flex items-center gap-2 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors font-medium"
            >
              <Heart className="w-5 h-5" />
              Browse Tours
            </Link>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
