import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { ChevronRight, Plus, Minus, ArrowRight, ArrowLeft, Check } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { fetchTourBySlug } from "../../lib/supabase-helper";

export default function BookingAddonsPage() {
  const { tourId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tour, setTour] = useState<any>(null);
  const [addons, setAddons] = useState<any[]>([]);
  const [selectedAddons, setSelectedAddons] = useState<{ [key: string]: number }>({});
  const [loading, setLoading] = useState(true);

  // Get booking details from URL params
  const packageName = searchParams.get("package");
  const date = searchParams.get("date");
  const adults = parseInt(searchParams.get("adults") || "2");
  const children = parseInt(searchParams.get("children") || "0");
  const timeSlot = searchParams.get("time");

  useEffect(() => {
    loadData();
  }, [tourId]);

  const loadData = async () => {
    if (!tourId) return;

    try {
      setLoading(true);
      
      // Fetch tour
      const tourData = await fetchTourBySlug(tourId);
      if (tourData) {
        setTour(tourData);
        
        // Fetch add-ons for this tour
        const { data, error } = await supabase
          .from('tour_addons')
          .select('*')
          .or(`tour_id.eq.${tourData.id},tour_id.is.null`)
          .eq('is_active', true)
          .order('sort_order', { ascending: true });

        if (error) throw error;
        setAddons(data || []);
        console.log(`🎁 Loaded ${data?.length || 0} add-ons`);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddonChange = (addonId: string, quantity: number) => {
    setSelectedAddons(prev => {
      if (quantity === 0) {
        const newState = { ...prev };
        delete newState[addonId];
        return newState;
      }
      return { ...prev, [addonId]: quantity };
    });
  };

  const calculateAddonsTotal = () => {
    return addons.reduce((total, addon) => {
      const quantity = selectedAddons[addon.id] || 0;
      if (quantity === 0) return total;
      
      let price = addon.price;
      if (addon.price_type === 'per_person') {
        price = price * (adults + children);
      }
      
      return total + (price * quantity);
    }, 0);
  };

  const handleContinue = () => {
    // ── Save full addon data to sessionStorage so PaymentPage never needs to re-fetch ──
    const addonsWithDetails = Object.entries(selectedAddons)
      .filter(([, quantity]) => quantity > 0)
      .map(([addonId, quantity]) => {
        const addon = addons.find(a => a.id === addonId);
        if (!addon) return null;
        return {
          id: addonId,
          addon_id: addonId,
          name: addon.name,
          description: addon.description || '',
          price: Number(addon.price),
          price_type: addon.price_type || 'per_booking',
          quantity,
        };
      })
      .filter(Boolean);

    sessionStorage.setItem('booking_selected_addons', JSON.stringify(addonsWithDetails));
    console.log('💾 Saved add-ons to sessionStorage:', addonsWithDetails);

    // Build URL params including selected add-ons
    const params = new URLSearchParams();
    params.set('package', packageName || 'standard');
    params.set('date', date || '');
    params.set('adults', adults.toString());
    params.set('children', children.toString());
    if (timeSlot) params.set('time', timeSlot);
    
    // Also encode in URL for display fallback
    Object.entries(selectedAddons).forEach(([addonId, quantity]) => {
      if (quantity > 0) params.append('addon', `${addonId}:${quantity}`);
    });

    navigate(`/booking/${tourId}/customer?${params.toString()}`);
  };

  const handleSkip = () => {
    // Clear any previously stored addons
    sessionStorage.removeItem('booking_selected_addons');

    // Skip add-ons and go directly to customer info
    const params = new URLSearchParams();
    params.set('package', packageName || 'standard');
    params.set('date', date || '');
    params.set('adults', adults.toString());
    params.set('children', children.toString());
    if (timeSlot) params.set('time', timeSlot);

    navigate(`/booking/${tourId}/customer?${params.toString()}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading add-ons...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <p className="text-gray-600">Tour not found</p>
        </div>
        <Footer />
      </div>
    );
  }

  const totalParticipants = adults + children;
  const addonsTotal = calculateAddonsTotal();
  const selectedAddonsCount = Object.keys(selectedAddons).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Progress Steps */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-orange-600 text-white flex items-center justify-center font-semibold text-sm">
                <Check className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium text-gray-900">Tour Selected</span>
            </div>
            <div className="h-0.5 flex-1 bg-orange-600 mx-4"></div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-orange-600 text-white flex items-center justify-center font-semibold text-sm">
                2
              </div>
              <span className="text-sm font-medium text-orange-600">Add-ons</span>
            </div>
            <div className="h-0.5 flex-1 bg-gray-200 mx-4"></div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-semibold text-sm">
                3
              </div>
              <span className="text-sm font-medium text-gray-600">Customer Info</span>
            </div>
            <div className="h-0.5 flex-1 bg-gray-200 mx-4"></div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-semibold text-sm">
                4
              </div>
              <span className="text-sm font-medium text-gray-600">Payment</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Booking Summary */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Booking Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Tour:</span>
              <span className="font-medium text-gray-900">{tour.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Package:</span>
              <span className="font-medium text-gray-900 capitalize">{packageName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Date:</span>
              <span className="font-medium text-gray-900">{date}</span>
            </div>
            {timeSlot && (
              <div className="flex justify-between">
                <span className="text-gray-600">Time:</span>
                <span className="font-medium text-gray-900">{timeSlot}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">Participants:</span>
              <span className="font-medium text-gray-900">
                {adults} {adults === 1 ? 'Adult' : 'Adults'}
                {children > 0 && `, ${children} ${children === 1 ? 'Child' : 'Children'}`}
              </span>
            </div>
          </div>
        </div>

        {/* Add-ons Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Enhance Your Experience</h1>
            <p className="text-gray-600">Add extra services to make your tour even more memorable (optional)</p>
          </div>

          {addons.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No add-ons available for this tour</p>
            </div>
          ) : (
            <div className="space-y-4">
              {addons.map((addon) => {
                const quantity = selectedAddons[addon.id] || 0;
                let itemPrice = addon.price;
                if (addon.price_type === 'per_person') {
                  itemPrice = addon.price * totalParticipants;
                }
                const itemTotal = itemPrice * quantity;

                return (
                  <div 
                    key={addon.id} 
                    className={`border-2 rounded-lg p-4 transition ${
                      quantity > 0 ? 'border-orange-500 bg-orange-50' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{addon.name}</h3>
                        {addon.description && (
                          <p className="text-sm text-gray-600 mb-2">{addon.description}</p>
                        )}
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-orange-600">
                            ${itemPrice.toFixed(2)}
                          </span>
                          <span className="text-sm text-gray-500">
                            {addon.price_type === 'per_person' && `($${addon.price} × ${totalParticipants} ${totalParticipants === 1 ? 'person' : 'people'})`}
                            {addon.price_type === 'per_booking' && 'per booking'}
                            {addon.price_type === 'per_day' && 'per day'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleAddonChange(addon.id, Math.max(0, quantity - 1))}
                          className="w-10 h-10 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={quantity === 0}
                        >
                          <Minus className="w-5 h-5" />
                        </button>
                        <span className="w-12 text-center text-lg font-semibold text-gray-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAddonChange(addon.id, quantity + 1)}
                          className="w-10 h-10 flex items-center justify-center border-2 border-orange-600 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={addon.max_quantity && quantity >= addon.max_quantity}
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                      
                      {quantity > 0 && (
                        <div className="text-right">
                          <div className="text-sm text-gray-600">Subtotal</div>
                          <div className="text-xl font-bold text-gray-900">${itemTotal.toFixed(2)}</div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Total Summary */}
        {addonsTotal > 0 && (
          <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-6 mb-8">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-sm text-gray-600 mb-1">
                  {selectedAddonsCount} {selectedAddonsCount === 1 ? 'add-on' : 'add-ons'} selected
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  Total Add-ons: ${addonsTotal.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-4">
          <Link
            to={`/tour/${tourId}`}
            className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Tour
          </Link>
          
          {addons.length > 0 && (
            <button
              onClick={handleSkip}
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold"
            >
              Skip Add-ons
            </button>
          )}
          
          <button
            onClick={handleContinue}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-bold shadow-lg"
          >
            Continue to Customer Info
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}