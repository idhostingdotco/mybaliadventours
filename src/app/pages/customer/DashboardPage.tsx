import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useCustomerAuth } from '../../../contexts/CustomerAuthContext';
import { CustomerLayout } from '../../components/customer/CustomerLayout';
import { supabase } from '../../../lib/supabase';
import { 
  Calendar, 
  Heart, 
  CheckCircle2, 
  Clock, 
  DollarSign,
  MapPin,
  Users,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { format } from 'date-fns';

interface Booking {
  id: string;
  tour_id: string;
  booking_date: string;
  number_of_adults: number;
  number_of_children: number;
  total_price: number;
  status: string;
  payment_status: string;
  created_at: string;
  tours: {
    title: string;
    image: string;
    location: string;
    duration: string;
  };
}

export default function DashboardPage() {
  const { customer, bookingStats, refreshBookingStats } = useCustomerAuth();
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUpcomingBookings();
    refreshBookingStats();
  }, []);

  const fetchUpcomingBookings = async () => {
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
            duration
          )
        `)
        .eq('user_id', customer.id)
        .gte('booking_date', new Date().toISOString().split('T')[0])
        .in('status', ['pending', 'confirmed'])
        .order('booking_date', { ascending: true })
        .limit(3);

      if (error) throw error;
      setUpcomingBookings(data || []);
    } catch (error) {
      console.error('Error fetching upcoming bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'refunded':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
        {/* Welcome Section */}
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {customer?.full_name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-600">
            Ready for your next adventure? Check out your upcoming trips below.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Bookings */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Total Bookings</p>
                <p className="text-3xl font-bold text-gray-900">
                  {bookingStats?.total_bookings || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-gray-600" />
              </div>
            </div>
          </div>

          {/* Upcoming Bookings */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Upcoming</p>
                <p className="text-3xl font-bold text-gray-900">
                  {bookingStats?.upcoming_bookings || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-gray-600" />
              </div>
            </div>
          </div>

          {/* Completed Trips */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Completed</p>
                <p className="text-3xl font-bold text-gray-900">
                  {bookingStats?.completed_bookings || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-gray-600" />
              </div>
            </div>
          </div>

          {/* Total Spent */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Total Spent</p>
                <p className="text-3xl font-bold text-gray-900">
                  ${bookingStats?.total_spent?.toFixed(0) || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Bookings */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Upcoming Trips</h2>
            <Link 
              to="/customer/bookings"
              className="text-orange-600 hover:text-orange-700 font-medium text-sm flex items-center gap-1"
            >
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {upcomingBookings.length > 0 ? (
            <div className="space-y-4">
              {upcomingBookings.map((booking) => (
                <div 
                  key={booking.id}
                  className="border border-gray-200 rounded-xl p-4 hover:border-orange-300 transition-colors"
                >
                  <div className="flex gap-4">
                    {/* Tour Image */}
                    <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                      {booking.tours.image ? (
                        <img 
                          src={booking.tours.image} 
                          alt={booking.tours.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <MapPin className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Booking Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 mb-2 truncate">
                        {booking.tours.title}
                      </h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          {format(new Date(booking.booking_date), 'MMM dd, yyyy')}
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-gray-400" />
                          {booking.number_of_adults} Adult{booking.number_of_adults > 1 ? 's' : ''}
                          {booking.number_of_children > 0 && `, ${booking.number_of_children} Child${booking.number_of_children > 1 ? 'ren' : ''}`}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          {booking.tours.location}
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-gray-400" />
                          ${booking.total_price.toFixed(2)}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(booking.payment_status)}`}>
                          {booking.payment_status.charAt(0).toUpperCase() + booking.payment_status.slice(1)}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2">
                      <Link
                        to={`/customer/bookings`}
                        className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium text-center whitespace-nowrap"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Upcoming Trips</h3>
              <p className="text-gray-600 mb-4">Start planning your next adventure!</p>
              <Link
                to="/tour"
                className="inline-flex items-center gap-2 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors font-medium"
              >
                Browse Tours
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Browse Tours */}
          <Link
            to="/tour"
            className="bg-white rounded-xl border border-gray-200 p-6 hover:border-orange-600 hover:bg-orange-50 transition-colors group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                <MapPin className="w-6 h-6 text-gray-600 group-hover:text-orange-600 transition-colors" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">Browse Tours</h3>
                <p className="text-sm text-gray-600">Discover amazing experiences</p>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-orange-600 transition-colors" />
            </div>
          </Link>

          {/* Wishlist */}
          <Link
            to="/customer/wishlist"
            className="bg-white rounded-xl border border-gray-200 p-6 hover:border-orange-600 hover:bg-orange-50 transition-colors group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                <Heart className="w-6 h-6 text-gray-600 group-hover:text-orange-600 transition-colors" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">My Wishlist</h3>
                <p className="text-sm text-gray-600">View your saved tours</p>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-orange-600 transition-colors" />
            </div>
          </Link>
        </div>
      </div>
    </CustomerLayout>
  );
}
