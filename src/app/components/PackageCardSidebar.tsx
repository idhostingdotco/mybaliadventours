import { useState } from "react";
import { Link } from "react-router";
import { Check, ChevronDown, Calendar, Plus, Minus } from "lucide-react";

interface PackageCardSidebarProps {
  tour: any;
  packageType: 'economy' | 'standard' | 'premium' | 'vip';
  selectedDateTab: string;
  isActive?: boolean;
  onSelect?: () => void;
}

export function PackageCardSidebar({ tour, packageType, selectedDateTab, isActive = false, onSelect }: PackageCardSidebarProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [adultCount, setAdultCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);

  // Get formatted date based on selectedDateTab
  const getFormattedDate = () => {
    if (selectedDateTab === 'tomorrow') return 'Sat 8 Mar 2026';
    if (selectedDateTab === 'sun') return 'Sun 9 Mar 2026';
    if (selectedDateTab === 'mon') return 'Mon 10 Mar 2026';
    return selectedDateTab; // custom date
  };

  const selectedDate = getFormattedDate();

  const packageConfig = {
    economy: {
      title: "Economy",
      badge: "Budget Friendly",
      price: tour.price - 15,
      originalPrice: tour.originalPrice! - 20,
      description: "Join group tour",
      features: [
        "Shared transportation",
        "English-speaking guide",
        "Main entrance fees",
        "Basic refreshments"
      ]
    },
    standard: {
      title: "Standard",
      badge: "Most Popular",
      price: tour.price,
      originalPrice: tour.originalPrice!,
      description: "Min 2 persons",
      features: [
        "Hotel pickup & drop-off",
        "Professional guide",
        "All entrance fees",
        "Bottled water",
        "Lunch included"
      ]
    },
    premium: {
      title: "Premium",
      badge: "Best Value",
      price: tour.price + 20,
      originalPrice: tour.originalPrice! + 30,
      description: "Enhanced experience",
      features: [
        "Everything in Standard",
        "Sunset dinner included",
        "Priority access",
        "Premium photographer"
      ]
    },
    vip: {
      title: "VIP Luxury",
      badge: "Ultimate",
      price: tour.price + 45,
      originalPrice: tour.originalPrice! + 60,
      description: "Private experience",
      features: [
        "Private luxury vehicle",
        "Expert private guide",
        "Gourmet lunch",
        "Professional photos",
        "Skip-the-line access",
        "Premium gifts"
      ]
    }
  };

  const config = packageConfig[packageType];
  const savePercent = Math.round(((config.originalPrice - config.price) / config.originalPrice) * 100);
  const totalPrice = (adultCount * config.price) + (childrenCount * Math.round(config.price * 0.7));

  const handleToggle = () => {
    if (!isExpanded && onSelect) {
      onSelect();
    }
    setIsExpanded(!isExpanded);
  };

  return (
    <div className={`bg-white border rounded-lg overflow-hidden transition-all ${
      isExpanded 
        ? 'border-orange-500 shadow-lg' 
        : isActive
        ? 'border-orange-300'
        : 'border-gray-200 hover:border-gray-300'
    }`}>
      {/* Collapsed Header */}
      <button
        onClick={handleToggle}
        className={`w-full px-4 py-3 flex items-center justify-between transition ${
          isExpanded ? 'bg-orange-50' : 'hover:bg-gray-50'
        }`}
      >
        <div className="flex-1 text-left">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-bold text-gray-900 text-sm">{config.title}</h4>
            {packageType === 'standard' && (
              <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs font-semibold rounded">
                Popular
              </span>
            )}
            {packageType === 'premium' && (
              <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs font-semibold rounded">
                ⭐
              </span>
            )}
          </div>
          <p className="text-xs text-gray-600">{config.description}</p>
        </div>
        
        <div className="flex items-center gap-3 ml-3">
          <div className="text-right">
            <div className="text-xs text-gray-400 line-through">${config.originalPrice}</div>
            <div className="font-bold text-gray-900">${config.price}</div>
            <div className="text-xs text-green-600 font-semibold">-{savePercent}%</div>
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
            {/* Features */}
            <div>
              <h5 className="text-xs font-semibold text-gray-700 mb-2">Included:</h5>
              <div className="space-y-1.5">
                {config.features.slice(0, 4).map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-xs text-gray-700">{feature}</span>
                  </div>
                ))}
                {config.features.length > 4 && (
                  <div className="text-xs text-gray-500 pl-5">+{config.features.length - 4} more</div>
                )}
              </div>
            </div>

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
            </div>

            {/* Price Summary & CTA */}
            <div className="pt-3 border-t border-gray-200">
              <div className="flex items-baseline justify-between mb-3">
                <div className="text-xs text-gray-600">Total</div>
                <div>
                  <span className="text-2xl font-bold text-gray-900">${totalPrice}</span>
                </div>
              </div>

              <Link
                to={`/booking/${tour.id}?package=${packageType}&date=${selectedDate}&adults=${adultCount}&children=${childrenCount}`}
                className="block w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-semibold transition text-center text-sm shadow-md hover:shadow-lg"
              >
                Continue
              </Link>
              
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