import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { Check, ArrowRight, ArrowLeft, User, Mail, Phone, MapPin } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { fetchTourBySlug } from "../../lib/supabase-helper";

export default function BookingCustomerPage() {
  const { tourId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tour, setTour] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [customerData, setCustomerData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    country: "",
    specialRequests: ""
  });

  // Get booking details from URL params
  const packageName = searchParams.get("package");
  const date = searchParams.get("date");
  const adults = parseInt(searchParams.get("adults") || "2");
  const children = parseInt(searchParams.get("children") || "0");
  const timeSlot = searchParams.get("time");
  
  // Get add-ons from URL
  const addonsParam = searchParams.getAll("addon");

  useEffect(() => {
    loadData();
  }, [tourId]);

  const loadData = async () => {
    if (!tourId) return;

    try {
      setLoading(true);
      
      // Check if user is logged in
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setIsLoggedIn(true);
        
        // Fetch customer profile
        const { data: profile, error } = await supabase
          .from('customers')
          .select('*')
          .eq('id', session.user.id)
          .single();
        
        if (profile && !error) {
          setCustomerData({
            firstName: profile.first_name || "",
            lastName: profile.last_name || "",
            email: profile.email || session.user.email || "",
            phone: profile.phone || "",
            country: profile.country || "",
            specialRequests: ""
          });
        } else {
          // Use email from auth even if profile doesn't exist
          setCustomerData(prev => ({
            ...prev,
            email: session.user.email || ""
          }));
        }
      }
      
      // Fetch tour
      const tourData = await fetchTourBySlug(tourId);
      if (tourData) {
        setTour(tourData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCustomerData(prev => ({ ...prev, [name]: value }));
  };

  // Calculate pricing
  const calculatePackagePrice = () => {
    if (!tour) return 0;
    
    // Handle legacy single price
    if (!tour.packages || tour.packages.length === 0) {
      const basePrice = tour.price || 0;
      return basePrice * (adults + children);
    }
    
    // Find package (case-insensitive)
    const pkg = tour.packages.find((p: any) => 
      p.name.toLowerCase() === packageName?.toLowerCase()
    );
    
    if (!pkg) {
      const fallbackPkg = tour.packages[0];
      if (fallbackPkg) {
        if (fallbackPkg.pricing?.adult) {
          const adultTier = fallbackPkg.pricing.adult.find((t: any) => 
            adults >= t.min && (t.max === null || adults <= t.max)
          );
          const adultPrice = adultTier ? adultTier.price : (fallbackPkg.pricing.adult[0]?.price || 0);
          let childPrice = 0;
          if (children > 0 && fallbackPkg.pricing?.children) {
            const childTier = fallbackPkg.pricing.children.find((t: any) => 
              children >= t.min && (t.max === null || children <= t.max)
            );
            childPrice = childTier ? childTier.price : (adultPrice * 0.7);
          }
          return (adultPrice * adults) + (childPrice * children);
        }
        const adultPrice = fallbackPkg.adult_price || fallbackPkg.price || tour.price || 0;
        const childPrice = fallbackPkg.child_price || (adultPrice * 0.7);
        return (adultPrice * adults) + (childPrice * children);
      }
      return (tour.price || 0) * (adults + children);
    }
    
    // Check if package uses tiered pricing
    if (pkg.pricing?.adult) {
      const adultTier = pkg.pricing.adult.find((t: any) => 
        adults >= t.min && (t.max === null || adults <= t.max)
      );
      const adultPricePerPerson = adultTier ? adultTier.price : (pkg.pricing.adult[pkg.pricing.adult.length - 1]?.price || 0);
      const adultTotal = adultPricePerPerson * adults;
      
      let childTotal = 0;
      if (children > 0) {
        if (pkg.pricing.children && pkg.pricing.children.length > 0) {
          const childTier = pkg.pricing.children.find((t: any) => 
            children >= t.min && (t.max === null || children <= t.max)
          );
          const childPricePerPerson = childTier ? childTier.price : (pkg.pricing.children[pkg.pricing.children.length - 1]?.price || 0);
          childTotal = childPricePerPerson * children;
        } else {
          childTotal = (adultPricePerPerson * 0.7) * children;
        }
      }
      
      return adultTotal + childTotal;
    }
    
    // Fallback to simple adult_price/child_price
    const adultPrice = pkg.adult_price || pkg.price || tour.price || 0;
    const childPrice = pkg.child_price || (adultPrice * 0.7);
    return (adultPrice * adults) + (childPrice * children);
  };

  const packagePrice = calculatePackagePrice();
  const totalPrice = packagePrice; // Add-ons price not calculated here, just noted as selected

  const handleContinue = () => {
    // Build URL params
    const params = new URLSearchParams();
    params.set('package', packageName || 'standard');
    params.set('date', date || '');
    params.set('adults', adults.toString());
    params.set('children', children.toString());
    if (timeSlot) params.set('time', timeSlot);
    
    // Add selected add-ons
    addonsParam.forEach(addon => params.append('addon', addon));
    
    // Add customer data
    params.set('firstName', customerData.firstName);
    params.set('lastName', customerData.lastName);
    params.set('email', customerData.email);
    params.set('phone', customerData.phone);
    params.set('country', customerData.country);
    if (customerData.specialRequests) params.set('specialRequests', customerData.specialRequests);

    navigate(`/booking/${tourId}/payment?${params.toString()}`);
  };

  const isFormValid = () => {
    return customerData.firstName && 
           customerData.lastName && 
           customerData.email && 
           customerData.phone;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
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
              <span className="text-sm font-medium text-gray-900 hidden sm:inline">Tour Selected</span>
            </div>
            <div className="h-0.5 flex-1 bg-orange-600 mx-4"></div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-orange-600 text-white flex items-center justify-center font-semibold text-sm">
                <Check className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium text-gray-900 hidden sm:inline">Add-ons</span>
            </div>
            <div className="h-0.5 flex-1 bg-orange-600 mx-4"></div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-orange-600 text-white flex items-center justify-center font-semibold text-sm">
                3
              </div>
              <span className="text-sm font-medium text-orange-600 hidden sm:inline">Customer Info</span>
            </div>
            <div className="h-0.5 flex-1 bg-gray-200 mx-4"></div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-semibold text-sm">
                4
              </div>
              <span className="text-sm font-medium text-gray-600 hidden sm:inline">Payment</span>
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
            
            <div className="border-t border-gray-200 pt-3 mt-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Package Price:</span>
                <span className="font-semibold text-gray-900">${packagePrice.toFixed(2)}</span>
              </div>
              {addonsParam.length > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Add-ons:</span>
                  <span className="font-medium text-gray-900">{addonsParam.length} selected</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold pt-2 border-t border-gray-300">
                <span className="text-gray-900">Estimated Total:</span>
                <span className="text-orange-600">${totalPrice.toFixed(2)}</span>
              </div>
              <p className="text-xs text-gray-500 italic">
                {addonsParam.length > 0 ? 'Final price will be calculated on the next page with add-ons included.' : 'This is your total price for the package.'}
              </p>
            </div>
          </div>
        </div>

        {/* Customer Information Form */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Customer Information</h1>
            {isLoggedIn ? (
              <p className="text-green-600 text-sm flex items-center gap-2">
                <Check className="w-4 h-4" />
                Logged in - Information auto-filled from your profile
              </p>
            ) : (
              <p className="text-gray-600">
                Please fill in your contact information. 
                <Link to="/customer/login" className="text-orange-600 hover:underline ml-1">
                  Already have an account? Login
                </Link>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                First Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="firstName"
                  value={customerData.firstName}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="John"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Last Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="lastName"
                  value={customerData.lastName}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Doe"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={customerData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="john@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Phone Number *
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="tel"
                  name="phone"
                  value={customerData.phone}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Country
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="country"
                  value={customerData.country}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="United States"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Special Requests (Optional)
              </label>
              <textarea
                name="specialRequests"
                value={customerData.specialRequests}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Any dietary restrictions, accessibility needs, or special requests..."
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-4">
          <Link
            to={`/booking/${tourId}/addons?${searchParams.toString()}`}
            className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </Link>
          
          <button
            onClick={handleContinue}
            disabled={!isFormValid()}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue to Payment
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}