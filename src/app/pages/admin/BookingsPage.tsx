import { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../../lib/supabase';
import type { Booking } from '../../../lib/supabase';
import { Calendar, DollarSign, Users, Mail, Phone, MapPin, Filter, Download, CreditCard, Banknote, Building2, X, CheckCircle, XCircle, Eye, Clock, AlertCircle, ChevronDown, ArrowUpDown, Edit, Trash2, Save, Search, Package } from 'lucide-react';
import { toast } from 'sonner';
import { projectId, publicAnonKey } from '../../../../utils/supabase/info';
import { PricingBreakdown } from '../../components/PricingBreakdown';

interface BookingWithTour extends Booking {
  tour: {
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

export default function BookingsPage() {
  const [bookings, setBookings] = useState<BookingWithTour[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'cancelled' | 'completed'>('all');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<'all' | 'credit_card' | 'paypal' | 'bank_transfer'>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'all' | 'pending' | 'paid' | 'refunded'>('all');
  const [sortBy, setSortBy] = useState<'booking_date_desc' | 'booking_date_asc' | 'tour_date_desc' | 'tour_date_asc'>('booking_date_desc');
  const [selectedBooking, setSelectedBooking] = useState<BookingWithTour | null>(null);
  const [selectedBookingAddons, setSelectedBookingAddons] = useState<BookingAddon[]>([]);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedBooking, setEditedBooking] = useState<Partial<BookingWithTour>>({});

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          tour:tours(title, image, location)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (id: string, status: Booking['status']) => {
    try {
      // Get the current booking details BEFORE updating (to get old status)
      const currentBooking = bookings.find(b => b.id === id);
      const oldStatus = currentBooking?.status || 'pending';

      // Update the booking status in database
      const { error } = await supabase
        .from('bookings')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      // Fetch the updated booking with full details for email
      const { data: updatedBooking, error: fetchError } = await supabase
        .from('bookings')
        .select(`
          *,
          tours (
            title,
            location
          ),
          packages (
            name
          )
        `)
        .eq('id', id)
        .single();

      if (fetchError) {
        console.error('Error fetching booking for email:', fetchError);
      }

      // Send status change email notification
      if (updatedBooking) {
        try {
          const { error: emailError } = await supabase.functions.invoke('send-booking-email', {
            body: {
              type: 'status_change',
              data: {
                to: updatedBooking.guest_email,
                guestName: updatedBooking.guest_name,
                bookingId: updatedBooking.id,
                tourTitle: updatedBooking.tours?.title || 'Tour',
                bookingDate: updatedBooking.booking_date,
                timeSlot: updatedBooking.time_slot,
                adults: updatedBooking.adults,
                children: updatedBooking.children,
                totalPrice: updatedBooking.total_price,
                oldStatus: oldStatus,
                newStatus: status,
                cancellationReason: updatedBooking.cancellation_reason
              }
            }
          });

          if (emailError) {
            console.error('Failed to send status change email:', emailError);
            // Don't show error to user - booking status update still succeeded
          } else {
            console.log('✅ Status change email sent to:', updatedBooking.guest_email);
          }
        } catch (emailError) {
          console.error('Error sending email:', emailError);
          // Continue - email is not critical
        }
      }
      
      toast.success(`Booking ${status} successfully!`);
      fetchBookings();
      setShowDetailsModal(false);
    } catch (error) {
      console.error('Error updating booking:', error);
      toast.error('Failed to update booking status');
    }
  };

  const verifyPayment = async (booking: BookingWithTour) => {
    try {
      const oldStatus = booking.status;
      
      const { error } = await supabase
        .from('bookings')
        .update({ 
          payment_status: 'paid',
          status: 'confirmed',
          updated_at: new Date().toISOString() 
        })
        .eq('id', booking.id);

      if (error) throw error;

      // Fetch the updated booking with full details for email
      const { data: updatedBooking, error: fetchError } = await supabase
        .from('bookings')
        .select(`
          *,
          tours (
            title,
            location
          ),
          packages (
            name
          )
        `)
        .eq('id', booking.id)
        .single();

      if (fetchError) {
        console.error('Error fetching booking for email:', fetchError);
      }

      // Send status change email notification
      if (updatedBooking) {
        try {
          const { error: emailError } = await supabase.functions.invoke('send-booking-email', {
            body: {
              type: 'status_change',
              data: {
                to: updatedBooking.guest_email,
                guestName: updatedBooking.guest_name,
                bookingId: updatedBooking.id,
                tourTitle: updatedBooking.tours?.title || 'Tour',
                bookingDate: updatedBooking.booking_date,
                timeSlot: updatedBooking.time_slot,
                adults: updatedBooking.adults,
                children: updatedBooking.children,
                totalPrice: updatedBooking.total_price,
                oldStatus: oldStatus,
                newStatus: 'confirmed',
                cancellationReason: updatedBooking.cancellation_reason
              }
            }
          });

          if (emailError) {
            console.error('Failed to send status change email:', emailError);
          } else {
            console.log('✅ Payment verification email sent to:', updatedBooking.guest_email);
          }
        } catch (emailError) {
          console.error('Error sending email:', emailError);
        }
      }
      
      toast.success('Payment verified and booking confirmed!');
      fetchBookings();
      setShowDetailsModal(false);
    } catch (error) {
      console.error('Error verifying payment:', error);
      toast.error('Failed to verify payment');
    }
  };

  const rejectPayment = async (booking: BookingWithTour) => {
    if (!confirm('Are you sure you want to reject this payment? The booking will be cancelled.')) {
      return;
    }

    try {
      const oldStatus = booking.status;
      
      const { error } = await supabase
        .from('bookings')
        .update({ 
          payment_status: 'refunded',
          status: 'cancelled',
          updated_at: new Date().toISOString() 
        })
        .eq('id', booking.id);

      if (error) throw error;

      // Fetch the updated booking with full details for email
      const { data: updatedBooking, error: fetchError } = await supabase
        .from('bookings')
        .select(`
          *,
          tours (
            title,
            location
          ),
          packages (
            name
          )
        `)
        .eq('id', booking.id)
        .single();

      if (fetchError) {
        console.error('Error fetching booking for email:', fetchError);
      }

      // Send cancellation email notification
      if (updatedBooking) {
        try {
          const { error: emailError } = await supabase.functions.invoke('send-booking-email', {
            body: {
              type: 'status_change',
              data: {
                to: updatedBooking.guest_email,
                guestName: updatedBooking.guest_name,
                bookingId: updatedBooking.id,
                tourTitle: updatedBooking.tours?.title || 'Tour',
                bookingDate: updatedBooking.booking_date,
                timeSlot: updatedBooking.time_slot,
                adults: updatedBooking.adults,
                children: updatedBooking.children,
                totalPrice: updatedBooking.total_price,
                oldStatus: oldStatus,
                newStatus: 'cancelled',
                cancellationReason: 'Payment rejected by admin'
              }
            }
          });

          if (emailError) {
            console.error('Failed to send cancellation email:', emailError);
          } else {
            console.log('✅ Payment rejection email sent to:', updatedBooking.guest_email);
          }
        } catch (emailError) {
          console.error('Error sending email:', emailError);
        }
      }
      
      toast.success('Payment rejected and booking cancelled');
      fetchBookings();
      setShowDetailsModal(false);
    } catch (error) {
      console.error('Error rejecting payment:', error);
      toast.error('Failed to reject payment');
    }
  };

  const saveEditedBooking = async () => {
    if (!selectedBooking) return;

    try {
      const { error } = await supabase
        .from('bookings')
        .update({ 
          ...editedBooking,
          updated_at: new Date().toISOString() 
        })
        .eq('id', selectedBooking.id);

      if (error) throw error;

      toast.success('Booking updated successfully!');
      fetchBookings();
      setShowDetailsModal(false);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating booking:', error);
      toast.error('Failed to update booking');
    }
  };

  const deleteBooking = async (id: string) => {
    if (!confirm('Are you sure you want to delete this booking?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Booking deleted successfully!');
      fetchBookings();
      setShowDetailsModal(false);
    } catch (error) {
      console.error('Error deleting booking:', error);
      toast.error('Failed to delete booking');
    }
  };

  // Apply all filters
  let filteredBookings = bookings;

  // Apply search filter
  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase().trim();
    filteredBookings = filteredBookings.filter(booking => {
      // Search by Booking ID
      if (booking.id.toLowerCase().includes(query)) return true;
      
      // Search by Guest Email
      if (booking.guest_email?.toLowerCase().includes(query)) return true;
      
      // Search by Guest Name
      if (booking.guest_name?.toLowerCase().includes(query)) return true;
      
      // Search by Phone
      if (booking.guest_phone?.toLowerCase().includes(query)) return true;
      
      // Search by Date (formatted as shown in UI)
      const formattedDate = new Date(booking.booking_date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }).toLowerCase();
      if (formattedDate.includes(query)) return true;
      
      // Search by Date (ISO format)
      if (booking.booking_date?.toLowerCase().includes(query)) return true;
      
      // Search by Tour Title
      if (booking.tour?.title?.toLowerCase().includes(query)) return true;
      
      return false;
    });
  }

  if (statusFilter !== 'all') {
    filteredBookings = filteredBookings.filter(b => b.status === statusFilter);
  }

  if (paymentMethodFilter !== 'all') {
    filteredBookings = filteredBookings.filter(b => b.payment_method === paymentMethodFilter);
  }

  if (paymentStatusFilter !== 'all') {
    filteredBookings = filteredBookings.filter(b => b.payment_status === paymentStatusFilter);
  }

  // Apply sorting
  const sortedBookings = [...filteredBookings].sort((a, b) => {
    switch (sortBy) {
      case 'booking_date_desc':
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case 'booking_date_asc':
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case 'tour_date_desc':
        return new Date(b.booking_date).getTime() - new Date(a.booking_date).getTime();
      case 'tour_date_asc':
        return new Date(a.booking_date).getTime() - new Date(b.booking_date).getTime();
      default:
        return 0;
    }
  });

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    completed: bookings.filter(b => b.status === 'completed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
    pendingPayments: bookings.filter(b => b.payment_status === 'pending').length,
    totalRevenue: bookings
      .filter(b => b.status !== 'cancelled')
      .reduce((sum, b) => sum + b.total_price, 0),
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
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

  const exportToCSV = () => {
    const headers = ['Date', 'Guest Name', 'Email', 'Phone', 'Tour', 'Package', 'Adults', 'Children', 'Total Price', 'Payment Method', 'Payment Status', 'Status'];
    const rows = filteredBookings.map(booking => [
      new Date(booking.booking_date).toLocaleDateString(),
      booking.guest_name,
      booking.guest_email,
      booking.guest_phone,
      booking.tour?.title || 'N/A',
      booking.package_name || 'N/A',
      booking.number_of_adults,
      booking.number_of_children,
      `$${booking.total_price}`,
      booking.payment_method || 'N/A',
      booking.payment_status || 'N/A',
      booking.status
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mt-1">
              Manage customer bookings and reservations
              {(searchQuery || statusFilter !== 'all' || paymentMethodFilter !== 'all' || paymentStatusFilter !== 'all') && (
                <span className="ml-2 text-orange-600 font-medium">
                  • Showing {sortedBookings.length} of {bookings.length} bookings
                </span>
              )}
            </p>
          </div>
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 mb-1">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5 text-gray-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 mb-1">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <div className="w-10 h-10 bg-yellow-50 rounded-xl flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 mb-1">Confirmed</p>
                <p className="text-2xl font-bold text-blue-600">{stats.confirmed}</p>
              </div>
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 mb-1">Completed</p>
                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
                <Calendar className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 mb-1">Awaiting Payment</p>
                <p className="text-2xl font-bold text-orange-600">{stats.pendingPayments}</p>
              </div>
              <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 mb-1">Revenue</p>
                <p className="text-xl font-bold text-green-600">${stats.totalRevenue.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by Booking ID, Email, Guest Name, Phone, or Date..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          {searchQuery && (
            <div className="mt-2 text-sm text-gray-600">
              Found {filteredBookings.length} booking{filteredBookings.length !== 1 ? 's' : ''} matching "{searchQuery}"
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-semibold text-gray-700">Filter & Sort Bookings</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Booking Status
              </label>
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none bg-white text-sm font-medium text-gray-900"
                >
                  <option value="all">All Bookings ({stats.total})</option>
                  <option value="pending">Pending ({stats.pending})</option>
                  <option value="confirmed">Confirmed ({stats.confirmed})</option>
                  <option value="completed">Completed ({stats.completed})</option>
                  <option value="cancelled">Cancelled ({stats.cancelled})</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Payment Method Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Method
              </label>
              <div className="relative">
                <select
                  value={paymentMethodFilter}
                  onChange={(e) => setPaymentMethodFilter(e.target.value as any)}
                  className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none bg-white text-sm font-medium text-gray-900"
                >
                  <option value="all">All Methods</option>
                  <option value="credit_card">Credit Card</option>
                  <option value="paypal">PayPal</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Payment Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Status
              </label>
              <div className="relative">
                <select
                  value={paymentStatusFilter}
                  onChange={(e) => setPaymentStatusFilter(e.target.value as any)}
                  className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none bg-white text-sm font-medium text-gray-900"
                >
                  <option value="all">All Payments</option>
                  <option value="pending">Pending ({stats.pendingPayments})</option>
                  <option value="paid">Paid</option>
                  <option value="refunded">Refunded</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center gap-2">
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  <span>Sort By</span>
                </div>
              </label>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none bg-white text-sm font-medium text-gray-900"
                >
                  <option value="booking_date_desc">Booking Date (Newest)</option>
                  <option value="booking_date_asc">Booking Date (Oldest)</option>
                  <option value="tour_date_desc">Tour Date (Latest)</option>
                  <option value="tour_date_asc">Tour Date (Earliest)</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Bookings List */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading bookings...</p>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="p-8 text-center">
              {searchQuery ? (
                <>
                  <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 font-medium">No bookings match your search</p>
                  <p className="text-sm text-gray-500 mt-2">Try searching with a different keyword</p>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="mt-4 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm"
                  >
                    Clear Search
                  </button>
                </>
              ) : (
                <>
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No bookings found</p>
                </>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Booking Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Guest Information
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tour & Package
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Payment
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sortedBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">
                            {new Date(booking.booking_date).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                          <Users className="w-4 h-4" />
                          <span>
                            {booking.number_of_adults} adult{booking.number_of_adults !== 1 ? 's' : ''}
                            {booking.number_of_children > 0 && `, ${booking.number_of_children} child${booking.number_of_children !== 1 ? 'ren' : ''}`}
                          </span>
                        </div>
                        <div className="text-lg font-bold text-orange-600 mt-1">
                          ${booking.total_price.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{booking.guest_name}</div>
                        <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                          <Mail className="w-3 h-3" />
                          <span className="truncate max-w-[200px]">{booking.guest_email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                          <Phone className="w-3 h-3" />
                          <span>{booking.guest_phone}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {booking.tour?.title || 'Unknown Tour'}
                        </div>
                        <div className="text-xs text-gray-500 mt-1 capitalize">
                          Package: {booking.package_name || 'N/A'}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          Booked: {new Date(booking.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm mb-1">
                          {getPaymentMethodIcon(booking.payment_method)}
                          <span className="font-medium text-gray-700">
                            {getPaymentMethodLabel(booking.payment_method)}
                          </span>
                        </div>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          booking.payment_status === 'paid' 
                            ? 'bg-green-100 text-green-800'
                            : booking.payment_status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {booking.payment_status?.charAt(0).toUpperCase() + booking.payment_status?.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={async () => {
                            setSelectedBooking(booking);
                            setShowDetailsModal(true);
                            // Fetch add-ons via server endpoint (bypasses RLS)
                            try {
                              const res = await fetch(
                                `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/bookings/${booking.id}/addons`,
                                { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }
                              );
                              const json = await res.json();
                              setSelectedBookingAddons(json.data || []);
                            } catch (error) {
                              console.error('Error loading add-ons:', error);
                              setSelectedBookingAddons([]);
                            }
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 text-xs bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                        >
                          <Eye className="w-3 h-3" />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Booking Details Modal */}
      {showDetailsModal && selectedBooking && !isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Booking Details</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  ID: {selectedBooking.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Tour Information */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="text-sm font-bold text-gray-900 mb-3">Tour Information</h3>
                <div className="flex gap-4">
                  {selectedBooking.tour?.image && (
                    <img
                      src={selectedBooking.tour.image}
                      alt={selectedBooking.tour.title}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900 mb-2">
                      {selectedBooking.tour?.title || 'Unknown Tour'}
                    </h4>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                      <MapPin className="w-4 h-4" />
                      <span>{selectedBooking.tour?.location || 'N/A'}</span>
                    </div>
                    <div className="text-sm text-gray-600 capitalize">
                      Package: <span className="font-semibold">{selectedBooking.package_name || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Booking Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 mb-3">Booking Details</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Tour Date</p>
                        <p className="font-medium text-gray-900">
                          {new Date(selectedBooking.booking_date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>

                    {selectedBooking.time_slot && (
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-500">Time Slot</p>
                          <p className="font-medium text-gray-900">{selectedBooking.time_slot}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-3">
                      <Users className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Participants</p>
                        <p className="font-medium text-gray-900">
                          {selectedBooking.number_of_adults} Adult{selectedBooking.number_of_adults !== 1 ? 's' : ''}
                          {selectedBooking.number_of_children > 0 && 
                            `, ${selectedBooking.number_of_children} Child${selectedBooking.number_of_children !== 1 ? 'ren' : ''}`
                          }
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <AlertCircle className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Booked On</p>
                        <p className="font-medium text-gray-900">
                          {new Date(selectedBooking.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Guest Information */}
                <div>
                  <h3 className="text-sm font-bold text-gray-900 mb-3">Guest Information</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-gray-500">Full Name</p>
                      <p className="font-medium text-gray-900">{selectedBooking.guest_name}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <div className="flex-1">
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="font-medium text-gray-900 break-all">{selectedBooking.guest_email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <div className="flex-1">
                        <p className="text-xs text-gray-500">Phone</p>
                        <p className="font-medium text-gray-900">{selectedBooking.guest_phone}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <div className="flex-1">
                        <p className="text-xs text-gray-500">Country</p>
                        <p className="font-medium text-gray-900">{selectedBooking.guest_country}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Special Requests */}
              {selectedBooking.special_requests && (
                <div>
                  <h3 className="text-sm font-bold text-gray-900 mb-2">Special Requests</h3>
                  <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">
                    {selectedBooking.special_requests}
                  </p>
                </div>
              )}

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

              {/* Payment Information */}
              <div className="bg-orange-50 rounded-xl p-4">
                <h3 className="text-sm font-bold text-gray-900 mb-3">Payment Information</h3>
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

              {/* Bank Transfer Warning */}
              {selectedBooking.payment_method === 'bank_transfer' && selectedBooking.payment_status === 'pending' && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-yellow-800">
                      <p className="font-semibold mb-1">Bank Transfer - Awaiting Verification</p>
                      <p>This booking is waiting for payment verification. Please verify the bank transfer before confirming the booking.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-3 pt-4 border-t border-gray-200">
                {/* Primary Actions Row */}
                <div className="flex flex-col sm:flex-row gap-3">
                  {selectedBooking.payment_method === 'bank_transfer' && 
                   selectedBooking.payment_status === 'pending' && 
                   selectedBooking.status === 'pending' && (
                    <>
                      <button
                        onClick={() => verifyPayment(selectedBooking)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                      >
                        <CheckCircle className="w-5 h-5" />
                        Verify Payment & Confirm
                      </button>
                      <button
                        onClick={() => rejectPayment(selectedBooking)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                      >
                        <XCircle className="w-5 h-5" />
                        Reject Payment
                      </button>
                    </>
                  )}

                  {selectedBooking.status === 'pending' && selectedBooking.payment_status === 'paid' && (
                    <>
                      <button
                        onClick={() => updateBookingStatus(selectedBooking.id, 'confirmed')}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Confirm Booking
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Are you sure you want to cancel this booking?')) {
                            updateBookingStatus(selectedBooking.id, 'cancelled');
                          }
                        }}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                      >
                        <XCircle className="w-4 h-4" />
                        Cancel Booking
                      </button>
                    </>
                  )}

                  {selectedBooking.status === 'confirmed' && (
                    <>
                      <button
                        onClick={() => updateBookingStatus(selectedBooking.id, 'completed')}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Mark as Completed
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Are you sure you want to cancel this booking?')) {
                            updateBookingStatus(selectedBooking.id, 'cancelled');
                          }
                        }}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                      >
                        <XCircle className="w-4 h-4" />
                        Cancel Booking
                      </button>
                    </>
                  )}
                </div>

                {/* Management Actions Row */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      setEditedBooking(selectedBooking);
                      setIsEditing(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
                  >
                    <Edit className="w-4 h-4" />
                    Edit Booking
                  </button>
                  
                  <button
                    onClick={() => {
                      if (confirm('Are you sure you want to permanently delete this booking? This action cannot be undone.')) {
                        deleteBooking(selectedBooking.id);
                      }
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete Booking
                  </button>

                  <button
                    onClick={() => setShowDetailsModal(false)}
                    className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Booking Modal */}
      {showDetailsModal && selectedBooking && isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Edit Booking</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  ID: {selectedBooking.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditedBooking({});
                }}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content - Edit Form */}
            <div className="p-6 space-y-6">
              {/* Tour Information (Read-only) */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="text-sm font-bold text-gray-900 mb-3">Tour Information</h3>
                <div className="flex gap-4">
                  {selectedBooking.tour?.image && (
                    <img
                      src={selectedBooking.tour.image}
                      alt={selectedBooking.tour.title}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900 mb-2">
                      {selectedBooking.tour?.title || 'Unknown Tour'}
                    </h4>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                      <MapPin className="w-4 h-4" />
                      <span>{selectedBooking.tour?.location || 'N/A'}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      Tour details cannot be changed
                    </div>
                  </div>
                </div>
              </div>

              {/* Editable Booking Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tour Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tour Date *
                  </label>
                  <input
                    type="date"
                    value={editedBooking.booking_date || selectedBooking.booking_date}
                    onChange={(e) => setEditedBooking({ ...editedBooking, booking_date: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                {/* Time Slot */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Time Slot
                  </label>
                  <input
                    type="text"
                    value={editedBooking.time_slot || selectedBooking.time_slot || ''}
                    onChange={(e) => setEditedBooking({ ...editedBooking, time_slot: e.target.value })}
                    placeholder="e.g., 09:00 AM - 12:00 PM"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                {/* Number of Adults */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Adults *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editedBooking.number_of_adults ?? selectedBooking.number_of_adults}
                    onChange={(e) => setEditedBooking({ ...editedBooking, number_of_adults: parseInt(e.target.value) })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                {/* Number of Children */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Children
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editedBooking.number_of_children ?? selectedBooking.number_of_children}
                    onChange={(e) => setEditedBooking({ ...editedBooking, number_of_children: parseInt(e.target.value) })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                {/* Package Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Package
                  </label>
                  <select
                    value={editedBooking.package_name || selectedBooking.package_name || ''}
                    onChange={(e) => setEditedBooking({ ...editedBooking, package_name: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    <option value="">No Package</option>
                    <option value="basic">Basic</option>
                    <option value="standard">Standard</option>
                    <option value="premium">Premium</option>
                    <option value="vip">VIP</option>
                  </select>
                </div>

                {/* Total Price */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Price ($) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editedBooking.total_price ?? selectedBooking.total_price}
                    onChange={(e) => setEditedBooking({ ...editedBooking, total_price: parseFloat(e.target.value) })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Guest Information */}
              <div>
                <h3 className="text-sm font-bold text-gray-900 mb-3">Guest Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Guest Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={editedBooking.guest_name || selectedBooking.guest_name}
                      onChange={(e) => setEditedBooking({ ...editedBooking, guest_name: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  {/* Guest Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={editedBooking.guest_email || selectedBooking.guest_email}
                      onChange={(e) => setEditedBooking({ ...editedBooking, guest_email: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  {/* Guest Phone */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      value={editedBooking.guest_phone || selectedBooking.guest_phone}
                      onChange={(e) => setEditedBooking({ ...editedBooking, guest_phone: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  {/* Guest Country */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Country
                    </label>
                    <input
                      type="text"
                      value={editedBooking.guest_country || selectedBooking.guest_country || ''}
                      onChange={(e) => setEditedBooking({ ...editedBooking, guest_country: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Special Requests */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Requests
                </label>
                <textarea
                  rows={3}
                  value={editedBooking.special_requests || selectedBooking.special_requests || ''}
                  onChange={(e) => setEditedBooking({ ...editedBooking, special_requests: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Any special requests or notes..."
                />
              </div>

              {/* Status and Payment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Booking Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Booking Status *
                  </label>
                  <select
                    value={editedBooking.status || selectedBooking.status}
                    onChange={(e) => setEditedBooking({ ...editedBooking, status: e.target.value as any })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                {/* Payment Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Status *
                  </label>
                  <select
                    value={editedBooking.payment_status || selectedBooking.payment_status}
                    onChange={(e) => setEditedBooking({ ...editedBooking, payment_status: e.target.value as any })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={saveEditedBooking}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditedBooking({});
                  }}
                  className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}