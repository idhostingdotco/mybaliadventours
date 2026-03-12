import { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../../lib/supabase';
import { DollarSign, Calendar, Star, Compass, ArrowUpRight, ArrowDownRight, CalendarDays } from 'lucide-react';
import { Link } from 'react-router';

interface DashboardStats {
  totalBookings: number;
  totalRevenue: number;
  totalTours: number;
  totalReviews: number;
  pendingBookings: number;
  avgRating: number;
}

interface RecentBooking {
  id: string;
  guest_name: string;
  guest_email: string;
  booking_date: string;
  total_price: number;
  status: string;
  tour: { title: string };
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalBookings: 0,
    totalRevenue: 0,
    totalTours: 0,
    totalReviews: 0,
    pendingBookings: 0,
    avgRating: 0,
  });
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch all stats in parallel
      const [bookingsData, toursData, reviewsData, recentData] = await Promise.all([
        supabase.from('bookings').select('total_price, status'),
        supabase.from('tours').select('id'),
        supabase.from('reviews').select('rating, status'),
        supabase
          .from('bookings')
          .select('id, guest_name, guest_email, booking_date, total_price, status, tour:tours(title)')
          .order('created_at', { ascending: false })
          .limit(5),
      ]);

      // Calculate stats
      const bookings = bookingsData.data || [];
      const totalRevenue = bookings.reduce((sum, b) => sum + Number(b.total_price), 0);
      const pendingBookings = bookings.filter((b) => b.status === 'pending').length;

      const reviews = reviewsData.data || [];
      const approvedReviews = reviews.filter((r) => r.status === 'approved');
      const avgRating =
        approvedReviews.length > 0
          ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length
          : 0;

      setStats({
        totalBookings: bookings.length,
        totalRevenue,
        totalTours: toursData.data?.length || 0,
        totalReviews: approvedReviews.length,
        pendingBookings,
        avgRating,
      });

      setRecentBookings(recentData.data as any || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const statCards = [
    {
      title: 'Total revenue',
      value: `$${stats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      trend: 2.5,
      trendLabel: '2.5%',
      iconBg: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      title: 'Total bookings',
      value: stats.totalBookings.toString(),
      icon: Calendar,
      trend: 0.5,
      trendLabel: '0.5%',
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      title: 'Active tours',
      value: stats.totalTours.toString(),
      icon: Compass,
      trend: -0.2,
      trendLabel: '0.2%',
      iconBg: 'bg-purple-50',
      iconColor: 'text-purple-600',
    },
    {
      title: 'Total reviews',
      value: stats.totalReviews.toString(),
      icon: Star,
      trend: 0.12,
      trendLabel: '0.12%',
      iconBg: 'bg-orange-50',
      iconColor: 'text-orange-600',
    },
  ];

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card, index) => {
            const Icon = card.icon;
            const isPositive = card.trend >= 0;
            const TrendIcon = isPositive ? ArrowUpRight : ArrowDownRight;
            
            return (
              <div key={index} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-11 h-11 ${card.iconBg} rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${card.iconColor}`} />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-medium ${
                    isPositive ? 'text-green-600' : 'text-red-600'
                  }`}>
                    <TrendIcon className="w-3.5 h-3.5" />
                    {card.trendLabel}
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-1">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              </div>
            );
          })}
        </div>

        {/* Schedule Calendar Quick Access */}
        <Link to="/admin/schedule-calendar" className="block">
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 hover:shadow-lg transition-all border-2 border-orange-400 group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <CalendarDays className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-1">View Schedule Calendar</h3>
                  <p className="text-orange-100 text-sm">See all your tour bookings organized by date</p>
                </div>
              </div>
              <ArrowUpRight className="w-6 h-6 text-white group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </div>
          </div>
        </Link>

        {/* Recent Bookings */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Recent Bookings</h2>
              <Link
                to="/admin/bookings"
                className="text-sm text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1"
              >
                View All
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {recentBookings.length === 0 ? (
            <div className="p-12 text-center">
              <CalendarDays className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No bookings yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Guest
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tour
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {recentBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{booking.guest_name}</p>
                          <p className="text-xs text-gray-500">{booking.guest_email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {booking.tour?.title || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(booking.booking_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        ${booking.total_price}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${
                            booking.status === 'confirmed'
                              ? 'bg-green-50 text-green-700'
                              : booking.status === 'pending'
                              ? 'bg-yellow-50 text-yellow-700'
                              : booking.status === 'cancelled'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-gray-50 text-gray-700'
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}