import { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../../lib/supabase';
import type { Tour } from '../../../lib/supabase';
import { Plus, Search, Edit, Trash2, Eye, EyeOff, Copy, Calendar } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';

export default function ToursPage() {
  const navigate = useNavigate();
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'archived'>('all');

  useEffect(() => {
    fetchTours();
  }, []);

  const fetchTours = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('tours')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTours(data || []);
    } catch (error) {
      console.error('Error fetching tours:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTourStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'published' ? 'draft' : 'published';

    try {
      const { error } = await supabase
        .from('tours')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;
      
      // Refresh tours list
      fetchTours();
    } catch (error) {
      console.error('Error updating tour status:', error);
      alert('Failed to update tour status. Please try again.');
    }
  };

  const deleteTour = (id: string, title: string) => {
    toast.warning(`Delete "${title}"?`, {
      description: 'This action cannot be undone.',
      action: {
        label: 'Yes, Delete',
        onClick: async () => {
          try {
            const { error } = await supabase.from('tours').delete().eq('id', id);
            if (error) throw error;
            toast.success('Tour deleted successfully');
            fetchTours();
          } catch (err: any) {
            console.error('Error deleting tour:', err);
            toast.error('Failed to delete tour', { description: err.message });
          }
        },
      },
      cancel: {
        label: 'Cancel',
        onClick: () => {},
      },
      duration: 8000,
    });
  };

  const duplicateTour = async (id: string) => {
    try {
      const { data: originalTour, error: fetchError } = await supabase
        .from('tours')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      // Build a clean copy without system-generated fields
      const tourData = { ...originalTour };
      delete tourData.id;
      delete tourData.created_at;
      delete tourData.updated_at;

      const { data: newTour, error: insertError } = await supabase
        .from('tours')
        .insert({
          ...tourData,
          title: `${originalTour.title} (Copy)`,
          slug: `${originalTour.slug}-copy-${Date.now()}`,
          status: 'draft',
        })
        .select('id')
        .single();

      if (insertError) throw insertError;
      if (!newTour) throw new Error('Duplicate failed: no data returned');

      toast.success('Tour duplicated! Opening draft…');
      navigate(`/admin/tours/edit/${newTour.id}`);
    } catch (err: any) {
      console.error('Error duplicating tour:', err);
      toast.error('Failed to duplicate tour', { description: err.message });
    }
  };

  const filteredTours = tours.filter((tour) => {
    const matchesSearch = tour.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tour.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || tour.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading tours...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Manage your tour listings</p>
          </div>
          <Link
            to="/admin/tours/new"
            className="flex items-center gap-2 bg-orange-600 text-white px-5 py-2.5 rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Add New Tour
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search tours..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Tours Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {filteredTours.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-base font-medium text-gray-900 mb-2">No tours found</h3>
              <p className="text-sm text-gray-500 mb-6">
                {searchQuery || statusFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Get started by creating your first tour'}
              </p>
              <Link
                to="/admin/tours/new"
                className="inline-flex items-center gap-2 bg-orange-600 text-white px-5 py-2.5 rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add New Tour
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tour
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rating
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {filteredTours.map((tour) => (
                    <tr key={tour.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {tour.image && (
                            <img
                              src={tour.image}
                              alt={tour.title}
                              className="w-14 h-14 object-cover rounded-lg"
                            />
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900 line-clamp-1">{tour.title}</p>
                            <p className="text-xs text-gray-500">{tour.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{tour.location}</td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">${tour.price}</p>
                          {tour.original_price && (
                            <p className="text-xs text-gray-400 line-through">
                              ${tour.original_price}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-medium text-gray-900">{tour.rating}</span>
                          <span className="text-xs text-gray-500">({tour.review_count})</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${
                            tour.status === 'published'
                              ? 'bg-green-50 text-green-700'
                              : tour.status === 'draft'
                              ? 'bg-yellow-50 text-yellow-700'
                              : 'bg-gray-50 text-gray-700'
                          }`}
                        >
                          {tour.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/admin/tours/${tour.id}/availability`}
                            className="p-2 hover:bg-orange-50 rounded-lg transition-colors"
                            title="Manage Availability"
                          >
                            <Calendar className="w-4 h-4 text-orange-600" />
                          </Link>
                          <button
                            onClick={() => toggleTourStatus(tour.id, tour.status)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title={tour.status === 'published' ? 'Unpublish' : 'Publish'}
                          >
                            {tour.status === 'published' ? (
                              <EyeOff className="w-4 h-4 text-gray-600" />
                            ) : (
                              <Eye className="w-4 h-4 text-gray-600" />
                            )}
                          </button>
                          <Link
                            to={`/admin/tours/edit/${tour.id}`}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4 text-gray-600" />
                          </Link>
                          <button
                            onClick={() => duplicateTour(tour.id)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Duplicate"
                          >
                            <Copy className="w-4 h-4 text-gray-600" />
                          </button>
                          <button
                            onClick={() => deleteTour(tour.id, tour.title)}
                            className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Stats Footer */}
        <div className="flex items-center justify-between text-sm text-gray-600 px-2">
          <p>Showing {filteredTours.length} of {tours.length} tours</p>
        </div>
      </div>
    </AdminLayout>
  );
}