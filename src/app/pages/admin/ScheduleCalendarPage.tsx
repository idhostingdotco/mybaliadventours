import { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../../lib/supabase';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Users, DollarSign, MapPin, X, Mail, Phone, Clock, Package, CheckCircle, XCircle, Edit, Trash2, AlertCircle, CreditCard, Banknote, Building2 } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek, isToday } from 'date-fns';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { projectId, publicAnonKey } from '../../../../utils/supabase/info';
import { PricingBreakdown } from '../../components/PricingBreakdown';
import type { Booking } from '../../../lib/supabase';

interface BookingWithTour extends Booking {
  tour: {
    id: string;
    title: string;
    image: string;
    location: string;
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

interface SimpleBooking {
  id: string;
  guest_name: string;
  guest_email: string;
  booking_date: string;
  total_price: number;
  number_of_adults: number;
  number_of_children: number;
  status: string;
  tour: {
    id: string;
    title: string;
    image: string;
    location: string;
  };
}

interface DayBookings {
  date: Date;
  bookings: SimpleBooking[];
  totalPeople: number;
  totalRevenue: number;
}

export default function ScheduleCalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [bookings, setBookings] = useState<SimpleBooking[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<BookingWithTour | null>(null);
  const [selectedBookingAddons, setSelectedBookingAddons] = useState<BookingAddon[]>([]);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, [currentMonth]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const start = format(startOfMonth(currentMonth), 'yyyy-MM-dd');
      const end = format(endOfMonth(currentMonth), 'yyyy-MM-dd');

      console.log('Fetching bookings for date range:', start, 'to', end);

      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          tours(id, title, image, location)
        `)
        .gte('booking_date', start)
        .lte('booking_date', end)
        .order('booking_date', { ascending: true });

      if (error) {
        console.error('Supabase error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        throw error;
      }
      
      console.log('Successfully fetched bookings:', data);
      console.log('Number of bookings:', data?.length || 0);
      
      // Transform the data to match our expected interface
      const transformedData = (data || []).map(booking => ({
        id: booking.id,
        guest_name: booking.guest_name,
        guest_email: booking.guest_email,
        booking_date: booking.booking_date,
        total_price: booking.total_price,
        number_of_adults: booking.number_of_adults,
        number_of_children: booking.number_of_children,
        status: booking.status,
        tour: booking.tours ? {
          id: booking.tours.id,
          title: booking.tours.title,
          image: booking.tours.image,
          location: booking.tours.location
        } : { id: '', title: 'Unknown Tour', image: '', location: '' }
      }));
      
      setBookings(transformedData);
    } catch (error: any) {
      console.error('Error fetching bookings:', error);
      console.error('Full error object:', JSON.stringify(error, null, 2));
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPaymentMethodIcon = (method?: string) => {
    switch (method) {
      case 'credit_card':
        return <CreditCard className="w-4 h-4 text-blue-600" />;
      case 'paypal':
        return <Banknote className="w-4 h-4 text-purple-600" />;
      case 'bank_transfer':
        return <Building2 className="w-4 h-4 text-green-600" />;
      default:
        return <DollarSign className="w-4 h-4 text-gray-600" />;
    }
  };

  const getPaymentMethodLabel = (method?: string) => {
    switch (method) {
      case 'credit_card':
        return 'Credit Card';
      case 'paypal':
        return 'PayPal';
      case 'bank_transfer':
        return 'Bank Transfer';
      default:
        return 'Unknown';
    }
  };

  const fetchBookingDetails = async (bookingId: string) => {
    setModalLoading(true);
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          tours(id, title, location, image)
        `)
        .eq('id', bookingId)
        .single();

      if (error) throw error;

      const detailedBooking: BookingWithTour = {
        ...data,
        tour: {
          id: data.tours.id,
          title: data.tours.title,
          image: data.tours.image,
          location: data.tours.location,
        }
      };

      setSelectedBooking(detailedBooking);
      
      // Fetch add-ons via server endpoint (bypasses RLS)
      try {
        const res = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/bookings/${bookingId}/addons`,
          { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }
        );
        const json = await res.json();
        setSelectedBookingAddons(json.data || []);
      } catch (error) {
        console.error('Error loading add-ons:', error);
        setSelectedBookingAddons([]);
      }
    } catch (error) {
      console.error('Error fetching booking details:', error);
      toast.error('Failed to load booking details');
    } finally {
      setModalLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedBooking(null);
    setSelectedBookingAddons([]);
  };

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  // Group bookings by date
  const bookingsByDate = new Map<string, DayBookings>();
  calendarDays.forEach(day => {
    const dateKey = format(day, 'yyyy-MM-dd');
    const dayBookings = bookings.filter(b => b.booking_date === dateKey);
    bookingsByDate.set(dateKey, {
      date: day,
      bookings: dayBookings,
      totalPeople: dayBookings.reduce((sum, b) => sum + (b.number_of_adults || 0) + (b.number_of_children || 0), 0),
      totalRevenue: dayBookings.reduce((sum, b) => sum + Number(b.total_price || 0), 0),
    });
  });

  const selectedDayData = selectedDate ? bookingsByDate.get(format(selectedDate, 'yyyy-MM-dd')) : null;

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const handleToday = () => {
    const today = new Date();
    setCurrentMonth(today);
    setSelectedDate(today);
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading calendar...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Tour Schedule Calendar</h1>
              <p className="text-gray-600">View and manage your tour bookings by date</p>
            </div>
            <Link
              to="/admin/bookings"
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              View All Bookings
            </Link>
          </div>
        </div>

        {/* Calendar Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <button
                onClick={handlePrevMonth}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
              <h2 className="text-xl font-semibold text-gray-900 min-w-[200px] text-center">
                {format(currentMonth, 'MMMM yyyy')}
              </h2>
              <button
                onClick={handleNextMonth}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <button
              onClick={handleToday}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center gap-2"
            >
              <CalendarIcon className="w-4 h-4" />
              Today
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Day headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
                {day}
              </div>
            ))}

            {/* Calendar days */}
            {calendarDays.map(day => {
              const dateKey = format(day, 'yyyy-MM-dd');
              const dayData = bookingsByDate.get(dateKey);
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const isTodayDate = isToday(day);
              const hasBookings = dayData && dayData.bookings.length > 0;

              return (
                <button
                  key={dateKey}
                  onClick={() => setSelectedDate(day)}
                  className={`
                    min-h-[100px] p-2 rounded-lg border-2 transition-all text-left
                    ${!isCurrentMonth ? 'bg-gray-50 opacity-40' : 'bg-white'}
                    ${isSelected ? 'border-orange-500 shadow-md' : 'border-gray-200'}
                    ${hasBookings && isCurrentMonth ? 'hover:border-orange-300' : 'hover:border-gray-300'}
                    ${isTodayDate ? 'ring-2 ring-orange-200' : ''}
                  `}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`
                      text-sm font-semibold
                      ${!isCurrentMonth ? 'text-gray-400' : isTodayDate ? 'text-orange-600' : 'text-gray-900'}
                    `}>
                      {format(day, 'd')}
                    </span>
                    {isTodayDate && (
                      <span className="w-2 h-2 bg-orange-600 rounded-full"></span>
                    )}
                  </div>
                  
                  {hasBookings && isCurrentMonth && (
                    <div className="space-y-1">
                      <div className="text-xs font-medium text-gray-900">
                        {dayData.bookings.length} {dayData.bookings.length === 1 ? 'booking' : 'bookings'}
                      </div>
                      <div className="text-xs text-gray-600 flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {dayData.totalPeople} people
                      </div>
                      {/* Show status indicators */}
                      <div className="flex gap-1 flex-wrap">
                        {dayData.bookings.slice(0, 3).map(booking => (
                          <div
                            key={booking.id}
                            className={`w-2 h-2 rounded-full ${
                              booking.status === 'confirmed' ? 'bg-green-500' :
                              booking.status === 'pending' ? 'bg-yellow-500' :
                              booking.status === 'cancelled' ? 'bg-red-500' :
                              'bg-blue-500'
                            }`}
                            title={booking.status}
                          />
                        ))}
                        {dayData.bookings.length > 3 && (
                          <div className="text-[10px] text-gray-500">+{dayData.bookings.length - 3}</div>
                        )}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Details */}
        {selectedDayData && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  {format(selectedDayData.date, 'EEEE, MMMM d, yyyy')}
                </h3>
                <p className="text-gray-600 mt-1">
                  {selectedDayData.bookings.length} {selectedDayData.bookings.length === 1 ? 'booking' : 'bookings'} scheduled
                </p>
              </div>
              
              {selectedDayData.bookings.length > 0 && (
                <div className="flex gap-4">
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Total Guests</div>
                    <div className="text-2xl font-bold text-gray-900">{selectedDayData.totalPeople}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Total Revenue</div>
                    <div className="text-2xl font-bold text-green-600">
                      ${selectedDayData.totalRevenue.toLocaleString()}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {selectedDayData.bookings.length === 0 ? (
              <div className="text-center py-12">
                <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No bookings scheduled for this date</p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayData.bookings.map(booking => (
                  <div
                    key={booking.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Link
                            to={`/tours/${booking.tour.id}`}
                            target="_blank"
                            className="font-semibold text-gray-900 hover:text-orange-600 transition-colors flex items-center gap-2"
                          >
                            <MapPin className="w-4 h-4" />
                            {booking.tour.title}
                          </Link>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(booking.status)}`}>
                            {booking.status}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Guest:</span>{' '}
                            <span className="font-medium text-gray-900">{booking.guest_name}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Email:</span>{' '}
                            <span className="font-medium text-gray-900">{booking.guest_email}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">Guests:</span>{' '}
                            <span className="font-medium text-gray-900">{booking.number_of_adults + booking.number_of_children}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">Total:</span>{' '}
                            <span className="font-medium text-gray-900">${booking.total_price.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => fetchBookingDetails(booking.id)}
                        className="ml-4 px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quick Stats */}
        {!selectedDate && bookings.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm border-2 border-dashed border-gray-300 p-12 text-center">
            <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Bookings in {format(currentMonth, 'MMMM yyyy')}
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              There are no tour bookings scheduled for this month. Try navigating to a different month or check the bookings page.
            </p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={handleToday}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Go to Current Month
              </button>
              <Link
                to="/admin/bookings"
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
              >
                View All Bookings
              </Link>
            </div>
          </div>
        )}
        
        {/* Quick Stats */}
        {!selectedDate && bookings.length > 0 && (
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 border border-orange-200">
            <div className="flex items-center gap-3 mb-4">
              <CalendarIcon className="w-6 h-6 text-orange-600" />
              <h3 className="text-lg font-semibold text-gray-900">
                {format(currentMonth, 'MMMM yyyy')} Overview
              </h3>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-lg p-4 border border-orange-200">
                <div className="text-sm text-gray-600 mb-1">Total Bookings</div>
                <div className="text-2xl font-bold text-gray-900">{bookings.length}</div>
              </div>
              <div className="bg-white rounded-lg p-4 border border-orange-200">
                <div className="text-sm text-gray-600 mb-1">Total Guests</div>
                <div className="text-2xl font-bold text-gray-900">
                  {bookings.reduce((sum, b) => sum + (b.number_of_adults || 0) + (b.number_of_children || 0), 0)}
                </div>
              </div>
              <div className="bg-white rounded-lg p-4 border border-orange-200">
                <div className="text-sm text-gray-600 mb-1">Total Revenue</div>
                <div className="text-2xl font-bold text-green-600">
                  ${bookings.reduce((sum, b) => sum + Number(b.total_price || 0), 0).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4" onClick={closeModal}>
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            {modalLoading ? (
              <div className="p-8 text-center">
                <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading booking details...</p>
              </div>
            ) : (
              <>
                {/* Modal Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Booking Details</h2>
                    <p className="text-sm text-gray-600 mt-1">ID: {selectedBooking.id.slice(0, 8)}</p>
                  </div>
                  <button
                    onClick={closeModal}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-600" />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="p-6 space-y-6">
                  {/* Tour Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-orange-600" />
                      Tour Information
                    </h3>
                    <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                      <div>
                        <span className="text-sm text-gray-600">Tour Name:</span>
                        <Link
                          to={`/tours/${selectedBooking.tour.id}`}
                          target="_blank"
                          className="block font-semibold text-orange-600 hover:text-orange-700"
                        >
                          {selectedBooking.tour.title}
                        </Link>
                      </div>
                      {selectedBooking.tour.location && (
                        <div>
                          <span className="text-sm text-gray-600">Location:</span>
                          <p className="font-medium text-gray-900">{selectedBooking.tour.location}</p>
                        </div>
                      )}
                      {selectedBooking.package_name && (
                        <div>
                          <span className="text-sm text-gray-600">Package:</span>
                          <p className="font-medium text-gray-900 capitalize">{selectedBooking.package_name}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Guest Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Users className="w-5 h-5 text-orange-600" />
                      Guest Information
                    </h3>
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                      <div>
                        <span className="text-sm text-gray-600">Name:</span>
                        <p className="font-semibold text-gray-900">{selectedBooking.guest_name}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <div className="flex-1">
                          <span className="text-sm text-gray-600">Email:</span>
                          <a
                            href={`mailto:${selectedBooking.guest_email}`}
                            className="block font-medium text-blue-600 hover:text-blue-700"
                          >
                            {selectedBooking.guest_email}
                          </a>
                        </div>
                      </div>
                      {selectedBooking.guest_phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <div className="flex-1">
                            <span className="text-sm text-gray-600">Phone:</span>
                            <a
                              href={`tel:${selectedBooking.guest_phone}`}
                              className="block font-medium text-blue-600 hover:text-blue-700"
                            >
                              {selectedBooking.guest_phone}
                            </a>
                          </div>
                        </div>
                      )}
                      <div>
                        <span className="text-sm text-gray-600">Number of Guests:</span>
                        <p className="font-semibold text-gray-900">{selectedBooking.number_of_adults + selectedBooking.number_of_children} {selectedBooking.number_of_adults + selectedBooking.number_of_children === 1 ? 'person' : 'people'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Booking Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <CalendarIcon className="w-5 h-5 text-orange-600" />
                      Booking Information
                    </h3>
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-sm text-gray-600">Tour Date:</span>
                          <p className="font-semibold text-gray-900">
                            {format(new Date(selectedBooking.booking_date), 'MMMM d, yyyy')}
                          </p>
                        </div>
                        <div>
                          <span className="text-sm text-gray-600">Booking Status:</span>
                          <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium border mt-1 ${getStatusColor(selectedBooking.status)}`}>
                            {selectedBooking.status}
                          </span>
                        </div>
                      </div>
                      {selectedBooking.created_at && (
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <div>
                            <span className="text-sm text-gray-600">Booked on:</span>
                            <p className="font-medium text-gray-900">
                              {format(new Date(selectedBooking.created_at), 'MMMM d, yyyy \'at\' h:mm a')}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Payment Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-orange-600" />
                      Payment Information
                    </h3>
                    <div className="bg-orange-50 rounded-xl p-4">
                      {(() => {
                        // Calculate add-ons total from fetched records
                        const addonsTotal = selectedBookingAddons.reduce((sum, addon) => sum + (addon.price_at_booking * addon.quantity), 0);
                        const packagePrice = selectedBooking.total_price - addonsTotal;
                        const addonLines = selectedBookingAddons.map(a => ({
                          id: a.id,
                          name: a.addon.name,
                          quantity: a.quantity,
                          lineTotal: a.price_at_booking * a.quantity,
                        }));
                        return (
                          <div className="space-y-3">
                            <PricingBreakdown
                              packageName={selectedBooking.package_name || 'Standard'}
                              packagePrice={packagePrice}
                              addonLines={addonLines}
                              addonsTotal={addonsTotal}
                              totalPrice={selectedBooking.total_price}
                              compact
                            />
                            <div className="pt-3 border-t border-orange-300 space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  {getPaymentMethodIcon(selectedBooking.payment_method)}
                                  <span className="text-sm font-medium text-gray-700">Payment Method</span>
                                </div>
                                <span className="text-sm font-bold text-gray-900">
                                  {getPaymentMethodLabel(selectedBooking.payment_method)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-gray-700">Payment Status</span>
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  selectedBooking.payment_status === 'paid' 
                                    ? 'bg-green-100 text-green-800'
                                    : selectedBooking.payment_status === 'pending'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-gray-100 text-gray-800'
                                }`}>
                                  {selectedBooking.payment_status?.charAt(0).toUpperCase() + selectedBooking.payment_status?.slice(1)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-gray-700">Booking Status</span>
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedBooking.status)}`}>
                                  {selectedBooking.status.charAt(0).toUpperCase() + selectedBooking.status.slice(1)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Add-ons */}
                  {selectedBookingAddons.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <Package className="w-5 h-5 text-orange-600" />
                        Add-ons
                      </h3>
                      <div className="bg-gray-50 rounded-xl p-4">
                        <ul className="space-y-3">
                          {selectedBookingAddons.map(addon => (
                            <li key={addon.id} className="pb-3 border-b border-gray-200 last:border-0 last:pb-0">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <span className="font-medium text-gray-900">{addon.addon.name}</span>
                                  {addon.addon.description && (
                                    <p className="text-sm text-gray-500 mt-1">{addon.addon.description}</p>
                                  )}
                                </div>
                                <div className="text-right ml-4">
                                  <div className="font-semibold text-gray-900">
                                    ${(addon.price_at_booking * addon.quantity).toFixed(2)}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {addon.quantity} × ${addon.price_at_booking.toFixed(2)}
                                  </div>
                                </div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Special Requests */}
                  {selectedBooking.special_requests && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Special Requests</h3>
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <p className="text-gray-800 whitespace-pre-wrap">{selectedBooking.special_requests}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Modal Footer */}
                <div className="p-6 border-t border-gray-200 bg-gray-50 flex items-center justify-end gap-3">
                  <button
                    onClick={closeModal}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Close
                  </button>
                  <Link
                    to="/admin/bookings"
                    className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                  >
                    Manage in Bookings
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}