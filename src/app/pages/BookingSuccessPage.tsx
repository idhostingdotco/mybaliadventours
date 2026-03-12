import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { PricingBreakdown } from '../components/PricingBreakdown';
import { supabase } from '../../lib/supabase';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import type { Booking, Tour } from '../../lib/supabase';
import { 
  CheckCircle, 
  Calendar, 
  MapPin, 
  Users, 
  Mail, 
  Phone, 
  Download,
  MessageCircle,
  AlertCircle,
  Clock,
  CreditCard,
  ChevronRight,
  Sparkles,
  Gift,
  ArrowRight,
  Home
} from 'lucide-react';

export default function BookingSuccessPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [tour, setTour] = useState<Tour | null>(null);
  const [addons, setAddons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBookingDetails();
  }, [bookingId]);

  const loadBookingDetails = async () => {
    try {
      setLoading(true);

      // Fetch booking
      const { data: bookingData, error: bookingError } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', bookingId)
        .single();

      if (bookingError) throw bookingError;
      setBooking(bookingData);

      // Fetch tour
      const { data: tourData, error: tourError } = await supabase
        .from('tours')
        .select('*')
        .eq('id', bookingData.tour_id)
        .single();

      if (tourError) throw tourError;
      setTour(tourData);

      // Fetch booking add-ons via SERVER endpoint (uses service-role key, bypasses RLS)
      try {
        const addonsRes = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/bookings/${bookingId}/addons`,
          { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }
        );
        const addonsJson = await addonsRes.json();
        console.log('🎁 Add-ons for booking:', addonsJson);
        if (addonsJson.data) {
          setAddons(addonsJson.data);
        }
      } catch (addonsError) {
        console.error('Error fetching booking add-ons:', addonsError);
      }
    } catch (error) {
      console.error('Error loading booking details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (!booking || !tour) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Booking Not Found</h1>
          <p className="text-gray-600 mb-8">The booking you're looking for doesn't exist.</p>
          <Link to="/" className="inline-block bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition">
            Go to Homepage
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const isPending = booking.status === 'pending';
  const isBankTransfer = booking.payment_method === 'bank_transfer';

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Clean Success Banner */}
      <div className="relative bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-50 rounded-full mb-6">
              <CheckCircle className="w-12 h-12 text-green-600" strokeWidth={2} />
            </div>
            
            {isPending && isBankTransfer ? (
              <>
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                  Booking Submitted
                </h1>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  We've received your booking request. Please complete the bank transfer to confirm.
                </p>
              </>
            ) : (
              <>
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                  Booking Confirmed!
                </h1>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Your adventure is confirmed. We've sent a confirmation email to <span className="text-gray-900 font-medium">{booking.guest_email}</span>
                </p>
              </>
            )}
            
            <div className="mt-8 inline-flex items-center gap-6 bg-gray-50 border border-gray-200 rounded-xl px-8 py-5">
              <div className="text-left">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Booking Reference</p>
                <p className="text-2xl font-bold text-gray-900">{booking.id.slice(0, 8).toUpperCase()}</p>
              </div>
              <div className="w-px h-12 bg-gray-300"></div>
              <div className="text-left">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Status</p>
                <p className="text-2xl font-bold text-orange-600">
                  {booking.status === 'confirmed' ? 'Confirmed' : 'Pending'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Bank Transfer Alert */}
        {isPending && isBankTransfer && (
          <div className="mb-8 bg-orange-50 border border-orange-200 rounded-xl p-8">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-orange-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-3">Complete Your Payment</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">1</div>
                    <p className="text-gray-700">Transfer <span className="font-bold text-gray-900">${booking.total_price}</span> to our bank account</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">2</div>
                    <p className="text-gray-700">Email transfer proof to <span className="font-medium text-gray-900">info@baliadventours.com</span></p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">3</div>
                    <p className="text-gray-700">We'll confirm within 24 hours</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Tour & Trip Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tour Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="relative h-48 md:h-64">
                <img
                  src={tour.image}
                  alt={tour.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">{tour.title}</h2>
                  <div className="flex items-center gap-2 text-white/90">
                    <MapPin className="w-5 h-5" />
                    <span className="text-lg">{tour.location}</span>
                  </div>
                </div>
              </div>

              {/* Trip Details Grid */}
              <div className="p-6 md:p-8">
                <h3 className="text-lg font-bold text-gray-900 mb-5">Trip Details</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-orange-600 mt-0.5" />
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-1">Date</p>
                        <p className="text-sm text-gray-900 font-medium">
                          {new Date(booking.booking_date).toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Users className="w-5 h-5 text-orange-600 mt-0.5" />
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-1">Participants</p>
                        <p className="text-sm text-gray-900 font-medium">
                          {booking.number_of_adults} Adult{booking.number_of_adults > 1 ? 's' : ''}
                          {booking.number_of_children > 0 && `, ${booking.number_of_children} Child${booking.number_of_children > 1 ? 'ren' : ''}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Gift className="w-5 h-5 text-orange-600 mt-0.5" />
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-1">Package</p>
                        <p className="text-sm text-gray-900 font-medium capitalize">{booking.package_name}</p>
                      </div>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <CreditCard className="w-5 h-5 text-orange-600 mt-0.5" />
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-1">Payment</p>
                        <p className="text-sm text-gray-900 font-medium capitalize">
                          {booking.payment_method === 'bank_transfer' ? 'Bank Transfer' : 'PayPal'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Guest Information */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
              <h3 className="text-lg font-bold text-gray-900 mb-5">Guest Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1">Full Name</p>
                  <p className="text-sm text-gray-900 font-medium">{booking.guest_name}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1">Email Address</p>
                  <p className="text-sm text-gray-900 font-medium">{booking.guest_email}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1">Phone Number</p>
                  <p className="text-sm text-gray-900 font-medium">{booking.guest_phone}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1">Country</p>
                  <p className="text-sm text-gray-900 font-medium">{booking.guest_country}</p>
                </div>
              </div>

              {booking.special_requests && (
                <div className="mt-5 pt-5 border-t border-gray-200">
                  <p className="text-xs font-medium text-gray-500 mb-2">Special Requests</p>
                  <p className="text-sm text-gray-900 bg-gray-50 rounded-lg p-4">{booking.special_requests}</p>
                </div>
              )}
            </div>

            {/* Add-ons */}
            {addons.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
                <h3 className="text-lg font-bold text-gray-900 mb-5">Selected Add-ons</h3>
                <div className="space-y-3">
                  {addons.map((bookingAddon) => (
                    <div key={bookingAddon.id} className="flex items-start justify-between border border-gray-200 rounded-lg p-4">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 mb-1">{bookingAddon.addon.name}</p>
                        {bookingAddon.addon.description && (
                          <p className="text-sm text-gray-600">{bookingAddon.addon.description}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-2">
                          Quantity: {bookingAddon.quantity} × ${bookingAddon.price_at_booking.toFixed(2)}
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="font-bold text-gray-900">
                          ${(bookingAddon.price_at_booking * bookingAddon.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Payment & Actions */}
          <div className="lg:col-span-1 space-y-6">
            {/* Payment Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8 sticky top-6">
              <h3 className="text-lg font-bold text-gray-900 mb-5">Payment Summary</h3>
              {(() => {
                const addonsFromRecords = addons.reduce((s, a) => s + (a.price_at_booking * a.quantity), 0);
                const addonsTotal = addonsFromRecords > 0 ? addonsFromRecords : (booking.addons_total || 0);
                const packagePrice = booking.total_price - addonsTotal;
                const addonLines = addons.map((a) => ({
                  id: a.id,
                  name: a.addon?.name ?? 'Add-on',
                  quantity: a.quantity,
                  lineTotal: a.price_at_booking * a.quantity,
                }));
                return (
                  <PricingBreakdown
                    packageName={booking.package_name || 'Standard'}
                    packagePrice={packagePrice}
                    addonLines={addonLines}
                    addonsTotal={addonsTotal}
                    totalPrice={booking.total_price}
                    compact
                    paymentMethod={booking.payment_method}
                    paymentStatus={booking.payment_status}
                  />
                );
              })()}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  to="/customer/dashboard"
                  className="flex items-center justify-between border border-gray-200 hover:border-orange-600 hover:bg-orange-50 rounded-lg p-4 transition group"
                >
                  <div className="flex items-center gap-3">
                    <Home className="w-5 h-5 text-gray-600 group-hover:text-orange-600" />
                    <span className="font-medium text-gray-900">My Dashboard</span>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-orange-600 group-hover:translate-x-1 transition" />
                </Link>

                <Link
                  to="/tour"
                  className="flex items-center justify-between border border-gray-200 hover:border-orange-600 hover:bg-orange-50 rounded-lg p-4 transition group"
                >
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-gray-600 group-hover:text-orange-600" />
                    <span className="font-medium text-gray-900">Browse More Tours</span>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-orange-600 group-hover:translate-x-1 transition" />
                </Link>

                <button
                  onClick={() => window.print()}
                  className="w-full flex items-center justify-between border border-gray-200 hover:border-orange-600 hover:bg-orange-50 rounded-lg p-4 transition group"
                >
                  <div className="flex items-center gap-3">
                    <Download className="w-5 h-5 text-gray-600 group-hover:text-orange-600" />
                    <span className="font-medium text-gray-900">Print Confirmation</span>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-orange-600 group-hover:translate-x-1 transition" />
                </button>
              </div>
            </div>

            {/* Contact Support */}
            <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
              <h3 className="text-sm font-bold text-gray-900 mb-3">Need Help?</h3>
              <p className="text-xs text-gray-600 mb-4">
                Our team is available 24/7
              </p>
              <div className="space-y-2">
                <a
                  href="mailto:info@baliadventours.com"
                  className="flex items-center gap-2 text-xs text-gray-700 hover:text-orange-600 transition"
                >
                  <Mail className="w-4 h-4" />
                  <span>info@baliadventours.com</span>
                </a>
                <a
                  href="tel:+62123456789"
                  className="flex items-center gap-2 text-xs text-gray-700 hover:text-orange-600 transition"
                >
                  <Phone className="w-4 h-4" />
                  <span>+62 123 456 789</span>
                </a>
                <a
                  href="https://wa.me/62123456789"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs text-gray-700 hover:text-orange-600 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Chat</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}