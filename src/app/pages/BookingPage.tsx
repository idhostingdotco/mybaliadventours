import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { PayPalCheckout } from "../components/PayPalCheckout";
import { useParams, useSearchParams, useNavigate } from "react-router";
import { 
  MapPin, 
  Calendar,
  Clock,
  Users,
  Check,
  ChevronLeft,
  CreditCard,
  Lock,
  AlertCircle,
  Building2,
  Loader2
} from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import type { Tour, TourPackage } from "../../lib/supabase";
import { toast } from "sonner";
import { getPaymentSettings, getEnabledPaymentMethods, getBankTransferDetails } from "../../lib/paymentSettings";
import { useCustomerAuth } from "../../contexts/CustomerAuthContext";
import { projectId, publicAnonKey } from '../../../utils/supabase/info';

type PaymentMethod = 'paypal' | 'bank_transfer' | 'stripe' | 'credit_card_direct';

export default function BookingPage() {
  const { tourId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { customer, isAuthenticated } = useCustomerAuth();

  // State for tour data
  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Payment settings
  const [paypalClientId, setPaypalClientId] = useState<string | null>(null);
  const [enabledMethods, setEnabledMethods] = useState({
    paypal: false,
    bank_transfer: false,
    stripe: false,
    credit_card_direct: false,
  });
  const [bankDetails, setBankDetails] = useState<any>(null);
  
  // Get URL parameters
  const packageType = searchParams.get('package') || 'standard';
  const date = searchParams.get('date') || '';
  const timeSlot = searchParams.get('time') || '';
  const adults = parseInt(searchParams.get('adults') || '2');
  const children = parseInt(searchParams.get('children') || '0');

  // Fetch tour and payment settings from database
  useEffect(() => {
    loadTour();
    loadPaymentSettings();
  }, [tourId]);

  // Autofill customer details if logged in
  useEffect(() => {
    if (customer && isAuthenticated) {
      const nameParts = customer.full_name.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';

      setFormData({
        firstName,
        lastName,
        email: customer.email,
        phone: customer.phone || '',
        country: customer.country || 'United States',
        specialRequests: '',
      });
    }
  }, [customer, isAuthenticated]);

  const loadPaymentSettings = async () => {
    try {
      const settings = await getPaymentSettings();
      const enabled = await getEnabledPaymentMethods();
      const bank = await getBankTransferDetails();

      setEnabledMethods({
        paypal: enabled.paypal,
        bank_transfer: enabled.bank_transfer,
        stripe: enabled.stripe,
        credit_card_direct: enabled.credit_card_direct,
      });

      if (settings) {
        setPaypalClientId(settings.paypal_client_id);
      }

      setBankDetails(bank);

      // Set default payment method to first enabled method
      if (enabled.paypal) {
        setPaymentMethod('paypal');
      } else if (enabled.bank_transfer) {
        setPaymentMethod('bank_transfer');
      } else if (enabled.stripe) {
        setPaymentMethod('stripe');
      } else if (enabled.credit_card_direct) {
        setPaymentMethod('credit_card_direct');
      }
    } catch (error) {
      console.error('Error loading payment settings:', error);
      // Default fallback
      setEnabledMethods({ paypal: true, bank_transfer: true, stripe: true, credit_card_direct: true });
    }
  };

  const loadTour = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('tours')
        .select('*')
        .eq('id', tourId)
        .single();

      if (error) throw error;
      setTour(data);
    } catch (error) {
      console.error('Error fetching tour:', error);
      toast.error('Failed to load tour details');
    } finally {
      setLoading(false);
    }
  };

  // Calculate pricing
  const selectedPackage = tour?.packages?.find(
    (p: TourPackage) => p.name.toLowerCase() === packageType.toLowerCase()
  ) || tour?.packages?.[0];

  const getTierPrice = (tiers: any[], count: number) => {
    const tier = tiers.find(t => count >= t.min && (t.max === null || count <= t.max));
    return tier ? tier.price : tiers[tiers.length - 1]?.price || 0;
  };

  const adultPrice = selectedPackage 
    ? getTierPrice(selectedPackage.pricing.adult, adults) * adults
    : tour?.price ? tour.price * adults : 0;

  const childPrice = selectedPackage && selectedPackage.pricing.children
    ? getTierPrice(selectedPackage.pricing.children, children) * children
    : tour?.price ? (tour.price * 0.7) * children : 0;

  const serviceFee = 5;
  const subtotal = adultPrice + childPrice;
  const total = subtotal + serviceFee;

  // Form states
  const [step, setStep] = useState<'details' | 'payment'>('details');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('paypal');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: 'United States',
    specialRequests: '',
  });

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading tour details...</p>
        </div>
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Tour Not Found</h1>
          <p className="text-gray-600 mb-8">The tour you're looking for doesn't exist.</p>
          <a href="/tour" className="inline-block bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition">
            Browse All Tours
          </a>
        </div>
        <Footer />
      </div>
    );
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      toast.error('Please fill in all required fields');
      return;
    }

    setStep('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const createBooking = async (paymentId?: string) => {
    if (isProcessing) return; // Prevent duplicate submissions
    
    try {
      setIsProcessing(true);
      
      let bookingStatus: 'pending' | 'confirmed' = 'pending';
      let paymentStatus: 'pending' | 'paid' = 'pending';

      if (paymentMethod === 'paypal' || paymentMethod === 'credit_card_direct') {
        bookingStatus = 'confirmed';
        paymentStatus = 'paid';
      }

      const bookingData = {
        tour_id: tourId!,
        user_id: customer?.id || null, // Use customer ID if logged in
        guest_name: `${formData.firstName} ${formData.lastName}`,
        guest_email: formData.email,
        guest_phone: formData.phone,
        guest_country: formData.country,
        booking_date: date,
        time_slot: timeSlot || null,
        number_of_adults: adults,
        number_of_children: children,
        total_price: total,
        status: bookingStatus,
        payment_status: paymentStatus,
        payment_method: paymentMethod,
        package_name: packageType,
        special_requests: formData.specialRequests || null,
        coupon_code: null,
        discount_amount: 0,
        addons_total: 0,
        group_discount_applied: 0,
        pricing_rule_applied: null,
      };

      const { data, error } = await supabase
        .from('bookings')
        .insert([bookingData])
        .select()
        .single();

      if (error) {
        console.error('Supabase booking error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        
        // Show user-friendly error message
        if (error.message.includes('column') || error.code === '42703') {
          toast.error('Database error: Missing columns. Please contact administrator.');
        } else if (error.message.includes('violates')) {
          toast.error('Validation error: ' + error.message);
        } else {
          toast.error('Error: ' + error.message);
        }
        
        throw error;
      }

      // Send email notifications
      try {
        const supabaseUrl = `https://${projectId}.supabase.co`;

        await fetch(`${supabaseUrl}/functions/v1/send-booking-email`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            type: 'booking_complete',
            data: {
              customer: {
                to: formData.email,
                bookingId: data.id,
                guestName: `${formData.firstName} ${formData.lastName}`,
                tourTitle: tour!.title,
                tourLocation: tour!.location,
                bookingDate: date,
                timeSlot: timeSlot || undefined,
                adults: adults,
                children: children,
                packageName: packageType,
                totalPrice: total,
                paymentMethod: paymentMethod,
                paymentStatus: paymentStatus,
                specialRequests: formData.specialRequests || undefined,
              },
              admin: {
                bookingId: data.id,
                guestName: `${formData.firstName} ${formData.lastName}`,
                guestEmail: formData.email,
                guestPhone: formData.phone,
                tourTitle: tour!.title,
                bookingDate: date,
                timeSlot: timeSlot || undefined,
                adults: adults,
                children: children,
                totalPrice: total,
                paymentMethod: paymentMethod,
                paymentStatus: paymentStatus,
              },
            },
          }),
        });
      } catch (emailError) {
        console.error('Failed to send email notifications:', emailError);
        // Don't fail the booking if email fails
        toast.error('Booking created but email notification failed');
      }

      // Navigate to success page
      navigate(`/booking-success/${data.id}`);
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error('Failed to create booking. Please try again.');
      setIsProcessing(false);
      throw error;
    }
  };

  const handleBankTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createBooking();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4">
            <div className={`flex items-center gap-2 ${step === 'details' ? 'text-orange-600' : 'text-green-600'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step === 'details' ? 'bg-orange-600' : 'bg-green-600'} text-white font-bold`}>
                {step === 'payment' ? <Check className="w-6 h-6" /> : '1'}
              </div>
              <span className="font-medium hidden sm:inline">Guest Details</span>
            </div>
            
            <div className="w-16 h-0.5 bg-gray-300"></div>
            
            <div className={`flex items-center gap-2 ${step === 'payment' ? 'text-orange-600' : 'text-gray-400'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step === 'payment' ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-600'} font-bold`}>
                2
              </div>
              <span className="font-medium hidden sm:inline">Payment</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {step === 'details' ? (
              <form onSubmit={handleContinueToPayment} className="bg-white rounded-2xl shadow-sm p-6 md:p-8 space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Guest Details</h2>
                  <p className="text-gray-600">Please fill in your information</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">First Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="John"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Last Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="Doe"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="john.doe@example.com"
                  />
                  <p className="text-xs text-gray-500 mt-1">Booking confirmation will be sent to this email</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Country *</label>
                    <select
                      required
                      value={formData.country}
                      onChange={(e) => handleInputChange('country', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option>United States</option>
                      <option>United Kingdom</option>
                      <option>Canada</option>
                      <option>Australia</option>
                      <option>Indonesia</option>
                      <option>Singapore</option>
                      <option>Malaysia</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Special Requests (Optional)</label>
                  <textarea
                    value={formData.specialRequests}
                    onChange={(e) => handleInputChange('specialRequests', e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                    placeholder="Any dietary restrictions, accessibility needs, or special requests..."
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-800">
                      <p className="font-semibold mb-1">Important Information</p>
                      <ul className="space-y-1 list-disc list-inside text-blue-700">
                        <li>Please arrive 15 minutes before the tour start time</li>
                        <li>Bring comfortable walking shoes and sun protection</li>
                        <li>Cancellations must be made 24 hours in advance for a full refund</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition font-medium"
                  >
                    Continue to Payment
                  </button>
                </div>
              </form>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Method</h2>
                    <p className="text-gray-600">Choose your preferred payment method</p>
                  </div>
                  <button
                    onClick={() => setStep('details')}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
                    disabled={isProcessing}
                  >
                    <ChevronLeft className="w-5 h-5" />
                    <span className="hidden sm:inline">Back</span>
                  </button>
                </div>

                {/* Payment Method Selection */}
                <div className="space-y-3">
                  {enabledMethods.paypal && paypalClientId && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('paypal')}
                      disabled={isProcessing}
                      className={`w-full flex items-center justify-between p-4 border-2 rounded-xl transition-all ${
                        paymentMethod === 'paypal' ? 'border-orange-600 bg-orange-50' : 'border-gray-200 hover:border-gray-300'
                      } disabled:opacity-50`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          paymentMethod === 'paypal' ? 'bg-orange-600' : 'bg-blue-100'
                        }`}>
                          <CreditCard className={`w-6 h-6 ${paymentMethod === 'paypal' ? 'text-white' : 'text-blue-600'}`} />
                        </div>
                        <div className="text-left">
                          <div className="font-semibold text-gray-900">PayPal</div>
                          <div className="text-sm text-gray-600">Pay with PayPal or credit card</div>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === 'paypal' ? 'border-orange-600 bg-orange-600' : 'border-gray-300'
                      }`}>
                        {paymentMethod === 'paypal' && <Check className="w-3 h-3 text-white" />}
                      </div>
                    </button>
                  )}

                  {enabledMethods.bank_transfer && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('bank_transfer')}
                      disabled={isProcessing}
                      className={`w-full flex items-center justify-between p-4 border-2 rounded-xl transition-all ${
                        paymentMethod === 'bank_transfer' ? 'border-orange-600 bg-orange-50' : 'border-gray-200 hover:border-gray-300'
                      } disabled:opacity-50`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          paymentMethod === 'bank_transfer' ? 'bg-orange-600' : 'bg-green-100'
                        }`}>
                          <Building2 className={`w-6 h-6 ${paymentMethod === 'bank_transfer' ? 'text-white' : 'text-green-600'}`} />
                        </div>
                        <div className="text-left">
                          <div className="font-semibold text-gray-900">Bank Transfer</div>
                          <div className="text-sm text-gray-600">Manual bank transfer (requires verification)</div>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === 'bank_transfer' ? 'border-orange-600 bg-orange-600' : 'border-gray-300'
                      }`}>
                        {paymentMethod === 'bank_transfer' && <Check className="w-3 h-3 text-white" />}
                      </div>
                    </button>
                  )}

                  {enabledMethods.stripe && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('stripe')}
                      disabled={isProcessing}
                      className={`w-full flex items-center justify-between p-4 border-2 rounded-xl transition-all ${
                        paymentMethod === 'stripe' ? 'border-orange-600 bg-orange-50' : 'border-gray-200 hover:border-gray-300'
                      } disabled:opacity-50`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          paymentMethod === 'stripe' ? 'bg-orange-600' : 'bg-purple-100'
                        }`}>
                          <CreditCard className={`w-6 h-6 ${paymentMethod === 'stripe' ? 'text-white' : 'text-purple-600'}`} />
                        </div>
                        <div className="text-left">
                          <div className="font-semibold text-gray-900">Stripe</div>
                          <div className="text-sm text-gray-600">Secure card payments via Stripe</div>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === 'stripe' ? 'border-orange-600 bg-orange-600' : 'border-gray-300'
                      }`}>
                        {paymentMethod === 'stripe' && <Check className="w-3 h-3 text-white" />}
                      </div>
                    </button>
                  )}

                  {enabledMethods.credit_card_direct && paypalClientId && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('credit_card_direct')}
                      disabled={isProcessing}
                      className={`w-full flex items-center justify-between p-4 border-2 rounded-xl transition-all ${
                        paymentMethod === 'credit_card_direct' ? 'border-orange-600 bg-orange-50' : 'border-gray-200 hover:border-gray-300'
                      } disabled:opacity-50`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          paymentMethod === 'credit_card_direct' ? 'bg-orange-600' : 'bg-orange-100'
                        }`}>
                          <CreditCard className={`w-6 h-6 ${paymentMethod === 'credit_card_direct' ? 'text-white' : 'text-orange-600'}`} />
                        </div>
                        <div className="text-left">
                          <div className="font-semibold text-gray-900">Credit Card (Direct)</div>
                          <div className="text-sm text-gray-600">Process credit card directly via PayPal</div>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === 'credit_card_direct' ? 'border-orange-600 bg-orange-600' : 'border-gray-300'
                      }`}>
                        {paymentMethod === 'credit_card_direct' && <Check className="w-3 h-3 text-white" />}
                      </div>
                    </button>
                  )}
                </div>

                {/* PayPal Payment */}
                {paymentMethod === 'paypal' && paypalClientId && (
                  <div className="space-y-4 pt-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-start gap-2">
                        <Lock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-blue-800">
                          <p className="font-semibold mb-1">Secure PayPal Payment</p>
                          <p>Your payment will be processed securely through PayPal.</p>
                        </div>
                      </div>
                    </div>

                    <label className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        disabled={isProcessing}
                        className="w-5 h-5 text-orange-600 border-gray-300 rounded focus:ring-orange-500 mt-0.5"
                      />
                      <span className="text-sm text-gray-700">
                        I agree to the <a href="/terms" className="text-orange-600 hover:underline">Terms & Conditions</a> and <a href="/privacy" className="text-orange-600 hover:underline">Privacy Policy</a>
                      </span>
                    </label>

                    <PayPalCheckout
                      amount={total}
                      description={`${tour?.title} - ${packageType} package`}
                      disabled={!agreedToTerms || isProcessing}
                      onSuccess={async (transactionId) => {
                        await createBooking(transactionId);
                      }}
                      onError={(error) => {
                        console.error('PayPal payment error:', error);
                        toast.error('Payment failed. Please try again.');
                        setIsProcessing(false);
                      }}
                    />
                  </div>
                )}

                {/* Credit Card Direct Payment */}
                {paymentMethod === 'credit_card_direct' && paypalClientId && (
                  <div className="space-y-4 pt-4">
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                      <div className="flex items-start gap-2">
                        <Lock className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-orange-800">
                          <p className="font-semibold mb-1">Credit Card Payment (Demo Mode)</p>
                          <p>This is a demonstration booking. No real payment will be processed.</p>
                        </div>
                      </div>
                    </div>

                    <label className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        disabled={isProcessing}
                        className="w-5 h-5 text-orange-600 border-gray-300 rounded focus:ring-orange-500 mt-0.5"
                      />
                      <span className="text-sm text-gray-700">
                        I agree to the <a href="/terms" className="text-orange-600 hover:underline">Terms & Conditions</a> and <a href="/privacy" className="text-orange-600 hover:underline">Privacy Policy</a>
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={() => createBooking('DEMO_CC_' + Date.now())}
                      disabled={isProcessing || !agreedToTerms}
                      className="w-full bg-orange-600 text-white py-4 rounded-lg hover:bg-orange-700 transition font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Processing...
                        </>
                      ) : 'Complete Booking with Credit Card'}
                    </button>
                  </div>
                )}

                {/* Stripe Payment */}
                {paymentMethod === 'stripe' && (
                  <div className="space-y-4 pt-4">
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <div className="flex items-start gap-2">
                        <Lock className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-purple-800">
                          <p className="font-semibold mb-1">Secure Payment via Stripe</p>
                          <p>Pay securely with credit or debit card. Stripe integration coming soon!</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                      <p className="text-sm text-yellow-800">Stripe integration is currently being set up. Please select another payment method.</p>
                    </div>
                  </div>
                )}

                {/* Bank Transfer Payment */}
                {paymentMethod === 'bank_transfer' && (
                  <form onSubmit={handleBankTransferSubmit} className="space-y-4 pt-4">
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-yellow-800">
                          <p className="font-semibold mb-2">Bank Transfer Instructions</p>
                          {bankDetails && (
                            <div className="space-y-1">
                              {bankDetails.bank_name && <p><strong>Bank:</strong> {bankDetails.bank_name}</p>}
                              {bankDetails.account_name && <p><strong>Account Name:</strong> {bankDetails.account_name}</p>}
                              {bankDetails.account_number && <p><strong>Account Number:</strong> {bankDetails.account_number}</p>}
                              {bankDetails.swift_code && <p><strong>SWIFT:</strong> {bankDetails.swift_code}</p>}
                              {bankDetails.branch && <p><strong>Branch:</strong> {bankDetails.branch}</p>}
                              {bankDetails.instructions && <p className="mt-2 pt-2 border-t border-yellow-300">{bankDetails.instructions}</p>}
                            </div>
                          )}
                          <p className="mt-3 font-semibold">After transferring, email payment proof to: info@baliadventours.com</p>
                        </div>
                      </div>
                    </div>

                    <label className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        required
                        disabled={isProcessing}
                        className="w-5 h-5 text-orange-600 border-gray-300 rounded focus:ring-orange-500 mt-0.5"
                      />
                      <span className="text-sm text-gray-700">
                        I agree to the <a href="/terms" className="text-orange-600 hover:underline">Terms & Conditions</a> and understand my booking will be confirmed after admin verification
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={isProcessing || !agreedToTerms}
                      className="w-full bg-orange-600 text-white py-4 rounded-lg hover:bg-orange-700 transition font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Processing...
                        </>
                      ) : 'Submit Booking'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Booking Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Booking Summary</h3>
              
              {tour.image && (
                <img src={tour.image} alt={tour.title} className="w-full h-40 object-cover rounded-lg mb-4" />
              )}

              <div className="space-y-3 mb-4 pb-4 border-b border-gray-200">
                <h4 className="font-bold text-gray-900">{tour.title}</h4>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{tour.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
                </div>
                {timeSlot && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>Time: {timeSlot}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="w-4 h-4" />
                  <span>{adults} Adult{adults !== 1 ? 's' : ''}{children > 0 && `, ${children} Child${children !== 1 ? 'ren' : ''}`}</span>
                </div>
                <div className="bg-orange-50 rounded-lg px-3 py-2">
                  <div className="text-xs text-orange-800 font-medium">Package</div>
                  <div className="font-bold text-orange-900 capitalize">{packageType}</div>
                </div>
              </div>

              <div className="space-y-3 mb-4 pb-4 border-b border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{adults} Adult{adults !== 1 ? 's' : ''}</span>
                  <span className="font-medium text-gray-900">${adultPrice.toFixed(2)}</span>
                </div>
                {children > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">{children} Child{children !== 1 ? 'ren' : ''}</span>
                    <span className="font-medium text-gray-900">${childPrice.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Service Fee</span>
                  <span className="font-medium text-gray-900">${serviceFee.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-orange-600">${total.toFixed(2)}</span>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
                <Lock className="w-4 h-4" />
                <span>Secure payment processing</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}