import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useCustomerAuth } from '../../../contexts/CustomerAuthContext';
import { CustomerLayout } from '../../components/customer/CustomerLayout';
import { supabase } from '../../../lib/supabase';
import { 
  Calendar, 
  MapPin, 
  Users, 
  DollarSign,
  Search,
  Filter,
  Download,
  RefreshCcw,
  X,
  Eye,
  Clock,
  CreditCard,
  FileText,
  Mail,
  Phone,
  Globe,
  Package
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { projectId, publicAnonKey } from '../../../../utils/supabase/info';
import { PricingBreakdown } from '../../components/PricingBreakdown';

interface Booking {
  id: string;
  tour_id: string;
  booking_date: string;
  time_slot?: string;
  number_of_adults: number;
  number_of_children: number;
  total_price: number;
  status: string;
  payment_status: string;
  payment_method?: string;
  package_name?: string;
  special_requests?: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  guest_country?: string;
  created_at: string;
  tours: {
    title: string;
    image: string;
    location: string;
    duration: string;
    slug: string;
  };
}

interface BookingAddon {
  id: string;
  quantity: number;
  price_at_booking: number;
  addon: {
    name: string;
    description?: string;
  };
}

type FilterType = 'all' | 'upcoming' | 'completed' | 'cancelled';

export default function BookingsPage() {
  const { customer } = useCustomerAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterType>('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [selectedBookingAddons, setSelectedBookingAddons] = useState<BookingAddon[]>([]);

  useEffect(() => {
    fetchBookings();
  }, [customer]);

  useEffect(() => {
    filterBookings();
  }, [bookings, searchQuery, statusFilter]);

  const fetchBookings = async () => {
    if (!customer) return;

    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          tours (
            title,
            image,
            location,
            duration,
            slug
          )
        `)
        .or(`user_id.eq.${customer.id},guest_email.eq.${customer.email}`)
        .order('booking_date', { ascending: false });

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const filterBookings = () => {
    let filtered = [...bookings];

    // Filter by status
    if (statusFilter !== 'all') {
      const today = new Date().toISOString().split('T')[0];
      
      switch (statusFilter) {
        case 'upcoming':
          filtered = filtered.filter(b => 
            b.booking_date >= today && 
            (b.status === 'confirmed' || b.status === 'pending')
          );
          break;
        case 'completed':
          filtered = filtered.filter(b => b.status === 'completed');
          break;
        case 'cancelled':
          filtered = filtered.filter(b => b.status === 'cancelled');
          break;
      }
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(b =>
        b.tours.title.toLowerCase().includes(query) ||
        b.tours.location.toLowerCase().includes(query) ||
        b.id.toLowerCase().includes(query)
      );
    }

    setFilteredBookings(filtered);
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('bookings')
        .update({ 
          status: 'cancelled',
          updated_at: new Date().toISOString()
        })
        .eq('id', bookingId);

      if (error) throw error;

      toast.success('Booking cancelled successfully');
      fetchBookings();
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast.error('Failed to cancel booking');
    }
  };

  const handleViewBookingDetails = async (booking: Booking) => {
    setSelectedBooking(booking);
    
    // Fetch add-ons via server endpoint (bypasses RLS)
    try {
      const res = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/bookings/${booking.id}/addons`,
        { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }
      );
      const json = await res.json();
      setSelectedBookingAddons(json.data || []);
      console.log('✅ Fetched add-ons for booking:', json.data);
    } catch (error) {
      console.error('Error loading add-ons:', error);
      setSelectedBookingAddons([]);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'refunded':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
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
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Bookings</h1>
          <p className="text-gray-600">View and manage all your tour bookings</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by tour name, location, or booking ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Status Filter */}
            <div className="flex gap-2">
              {(['all', 'upcoming', 'completed', 'cancelled'] as FilterType[]).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-4 py-2.5 rounded-lg font-medium transition-colors capitalize ${
                    statusFilter === filter
                      ? 'bg-orange-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            {filteredBookings.length} {filteredBookings.length === 1 ? 'booking' : 'bookings'} found
          </p>
        </div>

        {/* Bookings List */}
        {filteredBookings.length > 0 ? (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-orange-300 transition-colors"
              >
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Tour Image */}
                    <div className="w-full lg:w-48 h-48 lg:h-32 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                      {booking.tours.image ? (
                        <img 
                          src={booking.tours.image} 
                          alt={booking.tours.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <MapPin className="w-12 h-12 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Booking Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900 mb-1">
                            {booking.tours.title}
                          </h3>
                          <p className="text-sm text-gray-500">
                            Booking ID: {booking.id.slice(0, 8)}...
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(booking.status)}`}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPaymentStatusColor(booking.payment_status)}`}>
                            {booking.payment_status.charAt(0).toUpperCase() + booking.payment_status.slice(1)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span>{format(new Date(booking.booking_date), 'MMM dd, yyyy')}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Users className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span>
                            {booking.number_of_adults} Adult{booking.number_of_adults > 1 ? 's' : ''}
                            {booking.number_of_children > 0 && `, ${booking.number_of_children} Child${booking.number_of_children > 1 ? 'ren' : ''}`}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span>{booking.tours.location}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <DollarSign className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span className="font-semibold">${booking.total_price.toFixed(2)}</span>
                        </div>
                      </div>

                      {booking.special_requests && (
                        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-700">
                            <span className="font-medium">Special Requests:</span> {booking.special_requests}
                          </p>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={() => handleViewBookingDetails(booking)}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium"
                        >
                          <Eye className="w-4 h-4" />
                          View Details
                        </button>

                        <Link
                          to={`/tour/${booking.tours.slug}`}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium"
                        >
                          View Tour
                        </Link>
                        
                        {booking.status === 'completed' && (
                          <Link
                            to={`/tour/${booking.tours.slug}?leave_review=true`}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                          >
                            Leave Review
                          </Link>
                        )}

                        <Link
                          to={`/tour/${booking.tours.slug}`}
                          className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                        >
                          <RefreshCcw className="w-4 h-4" />
                          Book Again
                        </Link>

                        {(booking.status === 'pending' || booking.status === 'confirmed') && (
                          <button
                            onClick={() => handleCancelBooking(booking.id)}
                            className="inline-flex items-center gap-2 px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium"
                          >
                            <X className="w-4 h-4" />
                            Cancel Booking
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Bookings Found</h3>
            <p className="text-gray-600 mb-6">
              {searchQuery || statusFilter !== 'all'
                ? 'Try adjusting your filters to see more results'
                : "You haven't made any bookings yet. Start exploring!"}
            </p>
            <Link
              to="/tour"
              className="inline-flex items-center gap-2 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors font-medium"
            >
              Browse Tours
            </Link>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Booking Details</h2>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Tour Info */}
              <div>
                <img 
                  src={selectedBooking.tours.image} 
                  alt={selectedBooking.tours.title}
                  className="w-full h-64 object-cover rounded-xl mb-4"
                />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{selectedBooking.tours.title}</h3>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-5 h-5" />
                  <span>{selectedBooking.tours.location}</span>
                </div>
              </div>

              {/* Booking ID & Status */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="text-sm text-gray-500 mb-1">Booking ID</div>
                  <div className="font-mono text-sm font-semibold text-gray-900">{selectedBooking.id}</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="text-sm text-gray-500 mb-1">Booking Status</div>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(selectedBooking.status)}`}>
                    {selectedBooking.status.charAt(0).toUpperCase() + selectedBooking.status.slice(1)}
                  </span>
                </div>
              </div>

              {/* Trip Details */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-orange-600" />
                  Trip Details
                </h4>
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date</span>
                    <span className="font-medium text-gray-900">
                      {format(new Date(selectedBooking.booking_date), 'EEEE, MMMM dd, yyyy')}
                    </span>
                  </div>
                  {selectedBooking.time_slot && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Time</span>
                      <span className="font-medium text-gray-900">{selectedBooking.time_slot}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Duration</span>
                    <span className="font-medium text-gray-900">{selectedBooking.tours.duration}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Adults</span>
                    <span className="font-medium text-gray-900">{selectedBooking.number_of_adults}</span>
                  </div>
                  {selectedBooking.number_of_children > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Children</span>
                      <span className="font-medium text-gray-900">{selectedBooking.number_of_children}</span>
                    </div>
                  )}
                  {selectedBooking.package_name && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Package</span>
                      <span className="font-medium text-gray-900 capitalize">{selectedBooking.package_name}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Contact Information */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-orange-600" />
                  Contact Information
                </h4>
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <Users className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div className="flex-1">
                      <div className="text-sm text-gray-500">Name</div>
                      <div className="font-medium text-gray-900">{selectedBooking.guest_name}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div className="flex-1">
                      <div className="text-sm text-gray-500">Email</div>
                      <div className="font-medium text-gray-900">{selectedBooking.guest_email}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div className="flex-1">
                      <div className="text-sm text-gray-500">Phone</div>
                      <div className="font-medium text-gray-900">{selectedBooking.guest_phone}</div>
                    </div>
                  </div>
                  {selectedBooking.guest_country && (
                    <div className="flex items-start gap-3">
                      <Globe className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div className="flex-1">
                        <div className="text-sm text-gray-500">Country</div>
                        <div className="font-medium text-gray-900">{selectedBooking.guest_country}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Information */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-orange-600" />
                  Payment Summary
                </h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  {(() => {
                    // Use DB records when available; fall back to booking.addons_total column
                    const addonsFromRecords = selectedBookingAddons.reduce((sum, addon) => sum + (addon.price_at_booking * addon.quantity), 0);
                    const addonsTotal = addonsFromRecords > 0 ? addonsFromRecords : (selectedBooking.addons_total || 0);
                    const packagePrice = selectedBooking.total_price - addonsTotal;
                    const addonLines = selectedBookingAddons.map(a => ({
                      id: a.id,
                      name: a.addon.name,
                      quantity: a.quantity,
                      lineTotal: a.price_at_booking * a.quantity,
                    }));
                    return (
                      <PricingBreakdown
                        packageName={selectedBooking.package_name || 'Standard'}
                        packagePrice={packagePrice}
                        addonLines={addonLines}
                        addonsTotal={addonsTotal}
                        totalPrice={selectedBooking.total_price}
                        compact
                        paymentMethod={selectedBooking.payment_method}
                        paymentStatus={selectedBooking.payment_status}
                      />
                    );
                  })()}
                </div>
              </div>

              {/* Special Requests */}
              {selectedBooking.special_requests && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-orange-600" />
                    Special Requests
                  </h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-700">{selectedBooking.special_requests}</p>
                  </div>
                </div>
              )}

              {/* Booking Date */}
              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>Booked on</span>
                  <span>{format(new Date(selectedBooking.created_at), 'MMMM dd, yyyy \'at\' h:mm a')}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Link
                  to={`/tour/${selectedBooking.tours.slug}`}
                  onClick={() => setSelectedBooking(null)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
                >
                  View Tour Page
                </Link>
                {selectedBooking.status === 'completed' && (
                  <Link
                    to={`/tour/${selectedBooking.tours.slug}?leave_review=true`}
                    onClick={() => setSelectedBooking(null)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Leave Review
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </CustomerLayout>
  );
}