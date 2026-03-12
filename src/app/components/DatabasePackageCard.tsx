import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Check, ChevronDown, Plus, Minus, X, Users, Baby, Clock } from "lucide-react";
import type { TourPackage } from "../../lib/supabase";

interface DatabasePackageCardProps {
  tour: any;
  tourPackage: TourPackage;
  packageIndex: number;
  selectedDateTab: string;
  customDate?: Date | null;
  isActive?: boolean;
  onSelect?: () => void;
}

export function DatabasePackageCard({ 
  tour, 
  tourPackage, 
  packageIndex,
  selectedDateTab,
  customDate,
  isActive = false, 
  onSelect 
}: DatabasePackageCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [adultCount, setAdultCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);

  // Debug: Log tour time_slots
  useEffect(() => {
    console.log('🕒 Tour time_slots:', tour.time_slots);
    console.log('🎫 Tour object:', tour);
  }, [tour]);

  // Helper function to format date as YYYY-MM-DD
  const formatDateForDB = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Get formatted date based on selectedDateTab
  const getFormattedDate = () => {
    // Always return YYYY-MM-DD format for database compatibility
    const today = new Date();
    
    if (selectedDateTab === 'tomorrow') {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return formatDateForDB(tomorrow);
    }
    if (selectedDateTab === 'day2') {
      const day2 = new Date(today);
      day2.setDate(day2.getDate() + 2);
      return formatDateForDB(day2);
    }
    if (selectedDateTab === 'day3') {
      const day3 = new Date(today);
      day3.setDate(day3.getDate() + 3);
      return formatDateForDB(day3);
    }
    if (selectedDateTab === 'custom' && customDate) {
      return formatDateForDB(customDate);
    }
    return selectedDateTab; // fallback
  };

  const selectedDate = getFormattedDate();

  // Calculate price based on participant count and pricing tiers
  const calculatePrice = (count: number, category: 'adult' | 'children'): number => {
    if (count === 0) return 0;
    
    const tiers = tourPackage.pricing[category];
    if (!tiers || tiers.length === 0) return 0;

    // Find the matching tier
    const tier = tiers.find(t => {
      if (t.max === null || t.max === undefined) {
        return count >= t.min;
      }
      return count >= t.min && count <= t.max;
    });

    if (!tier) {
      // If no tier matches, use the last tier
      const lastTier = tiers[tiers.length - 1];
      return lastTier.price * count;
    }

    return tier.price * count;
  };

  // Get the base price per person for display (using minimum tier)
  const getBasePrice = (category: 'adult' | 'children'): number => {
    const tiers = tourPackage.pricing[category];
    if (!tiers || tiers.length === 0) return 0;
    // Find the lowest price across all tiers
    return Math.min(...tiers.map(tier => tier.price));
  };

  const adultPrice = calculatePrice(adultCount, 'adult');
  const childrenPrice = calculatePrice(childrenCount, 'children');
  const totalPrice = adultPrice + childrenPrice;

  const baseAdultPrice = getBasePrice('adult');
  const originalPrice = baseAdultPrice * 1.2; // Assume 20% discount for display
  const savePercent = 20;

  const handleToggle = () => {
    if (!isExpanded && onSelect) {
      onSelect();
    }
    setIsExpanded(!isExpanded);
  };

  return (
    <div className={`bg-white border rounded-lg overflow-hidden transition-all relative ${ // Added relative positioning
      isExpanded 
        ? 'border-orange-500 shadow-lg' 
        : isActive
        ? 'border-orange-300'
        : 'border-gray-200 hover:border-gray-300'
    }`}>
      {/* Ribbon Label */}
      {tourPackage.ribbon_label && (
        <div className="absolute top-0 right-0 z-10">
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white px-4 py-1.5 text-xs font-bold shadow-lg"
               style={{
                 clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%, 8px 50%)',
                 paddingLeft: '1.25rem'
               }}>
            {tourPackage.ribbon_label}
          </div>
          {/* Triangle shadow effect */}
          <div className="absolute top-0 right-0 w-0 h-0 border-t-[1.75rem] border-t-orange-800 border-l-[8px] border-l-transparent opacity-40"></div>
        </div>
      )}
      
      {/* Collapsed Header */}
      <button
        onClick={handleToggle}
        className={`w-full px-4 py-3 flex items-center justify-between transition ${
          isExpanded ? 'bg-orange-50' : 'hover:bg-gray-50'
        }`}
      >
        <div className="flex-1 text-left">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-bold text-gray-900 text-sm">{tourPackage.name || `Package ${packageIndex + 1}`}</h4>
            {packageIndex === 1 && (
              <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs font-semibold rounded">
                Popular
              </span>
            )}
            {packageIndex === 2 && (
              <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs font-semibold rounded">
                ⭐
              </span>
            )}
          </div>
          <p className="text-xs text-gray-600">{tourPackage.description || 'Enhanced experience'}</p>
        </div>
        
        <div className="flex items-center gap-3 ml-3">
          <div className="text-right">
            {originalPrice > baseAdultPrice && (
              <div className="text-xs text-gray-400 line-through">${Math.round(originalPrice)}</div>
            )}
            <div className="font-bold text-gray-900">${baseAdultPrice}</div>
            {originalPrice > baseAdultPrice && (
              <div className="text-xs text-green-600 font-semibold">-{savePercent}%</div>
            )}
          </div>
          
          <div className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </button>

      {/* Expanded Content */}
      <div className={`border-t border-gray-200 bg-gray-50 overflow-hidden transition-all duration-300 ${
        isExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
      }`}>
        {isExpanded && (
          <div className="px-4 py-4 space-y-4">
            {/* Pricing Tiers Info */}
            {tourPackage.pricing.adult && tourPackage.pricing.adult.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <h5 className="text-xs font-semibold text-blue-900 mb-2 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  Tiered Pricing (Adult):
                </h5>
                <div className="space-y-1">
                  {tourPackage.pricing.adult.map((tier, idx) => (
                    <div key={idx} className="flex justify-between text-xs text-blue-800">
                      <span>
                        {tier.min === tier.max 
                          ? `${tier.min} person`
                          : tier.max === null || tier.max === undefined
                          ? `${tier.min}+ persons`
                          : `${tier.min}-${tier.max} persons`
                        }:
                      </span>
                      <span className="font-semibold">${tier.price}/person</span>
                    </div>
                  ))}
                </div>
                {tourPackage.pricing.children && tourPackage.pricing.children.length > 0 && (
                  <>
                    <h5 className="text-xs font-semibold text-blue-900 mt-3 mb-2 flex items-center gap-1.5">
                      <Baby className="w-3.5 h-3.5" />
                      Children Pricing:
                    </h5>
                    <div className="space-y-1">
                      {tourPackage.pricing.children.map((tier, idx) => (
                        <div key={idx} className="flex justify-between text-xs text-blue-800">
                          <span>
                            {tier.min === tier.max 
                              ? `${tier.min} child`
                              : tier.max === null || tier.max === undefined
                              ? `${tier.min}+ children`
                              : `${tier.min}-${tier.max} children`
                            }:
                          </span>
                          <span className="font-semibold">${tier.price}/child</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Features - Included */}
            {tourPackage.included && tourPackage.included.length > 0 && (
              <div>
                <h5 className="text-xs font-semibold text-gray-700 mb-2">✅ Included:</h5>
                <div className="space-y-1.5">
                  {tourPackage.included.slice(0, 5).map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-xs text-gray-700">{feature}</span>
                    </div>
                  ))}
                  {tourPackage.included.length > 5 && (
                    <div className="text-xs text-gray-500 pl-5">+{tourPackage.included.length - 5} more</div>
                  )}
                </div>
              </div>
            )}

            {/* Features - Not Included */}
            {tourPackage.excluded && tourPackage.excluded.length > 0 && (
              <div>
                <h5 className="text-xs font-semibold text-gray-700 mb-2">❌ Not Included:</h5>
                <div className="space-y-1.5">
                  {tourPackage.excluded.slice(0, 3).map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <X className="w-3.5 h-3.5 text-red-500 mt-0.5 flex-shrink-0" />
                      <span className="text-xs text-gray-600">{feature}</span>
                    </div>
                  ))}
                  {tourPackage.excluded.length > 3 && (
                    <div className="text-xs text-gray-500 pl-5">+{tourPackage.excluded.length - 3} more</div>
                  )}
                </div>
              </div>
            )}

            {/* Time Slot Selection */}
            {tour.time_slots && tour.time_slots.length > 0 && (
              <div className="animate-fadeIn">
                <h5 className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Select Time Slot:
                </h5>
                <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto p-2 bg-gray-50 rounded-lg">
                  {tour.time_slots.map((timeSlot: string, idx: number) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedTimeSlot(timeSlot)}
                      className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedTimeSlot === timeSlot
                          ? 'bg-orange-600 text-white shadow-md'
                          : 'bg-white border border-gray-300 text-gray-700 hover:border-orange-400 hover:bg-orange-50'
                      }`}
                    >
                      {timeSlot}
                    </button>
                  ))}
                </div>
                {!selectedTimeSlot && (
                  <p className="text-xs text-orange-600 mt-2">⚠️ Please select a time slot</p>
                )}
              </div>
            )}

            {/* Participants */}
            <div>
              <h5 className="text-xs font-semibold text-gray-700 mb-2">Participants:</h5>
              <div className="space-y-2">
                {/* Adults */}
                <div className="flex items-center justify-between bg-white rounded px-3 py-2 border border-gray-200">
                  <div>
                    <div className="text-xs font-medium text-gray-900">Adults</div>
                    <div className="text-xs text-gray-500">Age 13+</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setAdultCount(Math.max(1, adultCount - 1))}
                      className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:border-gray-400 transition"
                      disabled={adultCount <= 1}
                    >
                      <Minus className="w-3 h-3 text-gray-600" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold text-gray-900">{adultCount}</span>
                    <button
                      onClick={() => setAdultCount(adultCount + 1)}
                      className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:border-gray-400 transition"
                    >
                      <Plus className="w-3 h-3 text-gray-600" />
                    </button>
                  </div>
                </div>

                {/* Children */}
                <div className="flex items-center justify-between bg-white rounded px-3 py-2 border border-gray-200">
                  <div>
                    <div className="text-xs font-medium text-gray-900">Children</div>
                    <div className="text-xs text-gray-500">Age 3-12</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                      className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:border-gray-400 transition"
                      disabled={childrenCount <= 0}
                    >
                      <Minus className="w-3 h-3 text-gray-600" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold text-gray-900">{childrenCount}</span>
                    <button
                      onClick={() => setChildrenCount(childrenCount + 1)}
                      className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:border-gray-400 transition"
                    >
                      <Plus className="w-3 h-3 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Price Breakdown */}
              {(adultCount > 0 || childrenCount > 0) && (
                <div className="mt-3 p-3 bg-white border border-gray-200 rounded-lg">
                  <div className="space-y-1 text-xs">
                    {adultCount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">{adultCount} Adult(s):</span>
                        <span className="font-semibold text-gray-900">${adultPrice}</span>
                      </div>
                    )}
                    {childrenCount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">{childrenCount} Child(ren):</span>
                        <span className="font-semibold text-gray-900">${childrenPrice}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Price Summary & CTA */}
            <div className="pt-3 border-t border-gray-200">
              <div className="flex items-baseline justify-between mb-3">
                <div className="text-xs text-gray-600">Total</div>
                <div>
                  <span className="text-2xl font-bold text-gray-900">${totalPrice}</span>
                </div>
              </div>

              {tour.time_slots && tour.time_slots.length > 0 && !selectedTimeSlot ? (
                <button
                  disabled
                  className="block w-full py-3 bg-gray-400 text-white rounded-lg font-semibold text-center text-sm shadow-md cursor-not-allowed opacity-60"
                >
                  Select a Time Slot to Continue
                </button>
              ) : (
                <Link
                  to={`/booking/${tour.slug || tour.id}/addons?package=${tourPackage.name}&date=${selectedDate}&adults=${adultCount}&children=${childrenCount}${selectedTimeSlot ? `&time=${selectedTimeSlot}` : ''}`}
                  className="block w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-semibold transition text-center text-sm shadow-md hover:shadow-lg"
                >
                  Book Now
                </Link>
              )}
              
              <p className="text-xs text-center text-gray-500 mt-2">
                You won't be charged yet
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}