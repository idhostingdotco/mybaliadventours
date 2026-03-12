import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Plus, Edit, Trash2, Package, DollarSign, Tag, ToggleLeft, ToggleRight, Search } from 'lucide-react';
import { projectId, publicAnonKey } from '../../../../utils/supabase/info';
import { AdminLayout } from '../../components/admin/AdminLayout';

interface Addon {
  id: string;
  tour_id: string | null;
  name: string;
  description: string;
  category: string;
  price: number;
  price_type: string;
  is_active: boolean;
  is_required: boolean;
  max_quantity: number | null;
  image_url: string | null;
  sort_order: number;
}

interface Tour {
  id: string;
  title: string;
}

export default function AddonsManagementPage() {
  const navigate = useNavigate();
  const [addons, setAddons] = useState<Addon[]>([]);
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterActive, setFilterActive] = useState('all');
  
  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingAddon, setEditingAddon] = useState<Addon | null>(null);
  const [formData, setFormData] = useState({
    tour_id: '',
    name: '',
    description: '',
    category: 'transport',
    price: '',
    price_type: 'per_person',
    is_active: true,
    is_required: false,
    max_quantity: '',
    image_url: '',
    sort_order: '0'
  });

  useEffect(() => {
    fetchAddons();
    fetchTours();
  }, []);

  const fetchAddons = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/addons`,
        { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }
      );
      const result = await response.json();
      if (result.data) {
        setAddons(result.data);
      }
    } catch (error) {
      console.error('Error fetching add-ons:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTours = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/tours`,
        { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }
      );
      const result = await response.json();
      if (result.data) {
        setTours(result.data);
      }
    } catch (error) {
      console.error('Error fetching tours:', error);
    }
  };

  const handleCreate = () => {
    setEditingAddon(null);
    setFormData({
      tour_id: '',
      name: '',
      description: '',
      category: 'transport',
      price: '',
      price_type: 'per_person',
      is_active: true,
      is_required: false,
      max_quantity: '',
      image_url: '',
      sort_order: '0'
    });
    setShowModal(true);
  };

  const handleEdit = (addon: Addon) => {
    setEditingAddon(addon);
    setFormData({
      tour_id: addon.tour_id || '',
      name: addon.name,
      description: addon.description,
      category: addon.category,
      price: addon.price.toString(),
      price_type: addon.price_type,
      is_active: addon.is_active,
      is_required: addon.is_required,
      max_quantity: addon.max_quantity?.toString() || '',
      image_url: addon.image_url || '',
      sort_order: addon.sort_order.toString()
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const payload = {
        tour_id: formData.tour_id || null,
        name: formData.name,
        description: formData.description,
        category: formData.category,
        price: parseFloat(formData.price),
        price_type: formData.price_type,
        is_active: formData.is_active,
        is_required: formData.is_required,
        max_quantity: formData.max_quantity ? parseInt(formData.max_quantity) : null,
        image_url: formData.image_url || null,
        sort_order: parseInt(formData.sort_order)
      };

      const url = editingAddon
        ? `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/addons/${editingAddon.id}`
        : `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/addons`;
      
      const response = await fetch(url, {
        method: editingAddon ? 'PUT' : 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setShowModal(false);
        fetchAddons();
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error saving add-on:', error);
      alert('Failed to save add-on');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this add-on?')) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/addons/${id}`,
        {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      );

      if (response.ok) {
        fetchAddons();
      }
    } catch (error) {
      console.error('Error deleting add-on:', error);
      alert('Failed to delete add-on');
    }
  };

  const handleToggleActive = async (addon: Addon) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/addons/${addon.id}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ...addon, is_active: !addon.is_active })
        }
      );

      if (response.ok) {
        fetchAddons();
      }
    } catch (error) {
      console.error('Error toggling add-on:', error);
    }
  };

  const filteredAddons = addons.filter(addon => {
    const matchesSearch = addon.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         addon.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || addon.category === filterCategory;
    const matchesActive = filterActive === 'all' || 
                         (filterActive === 'active' && addon.is_active) ||
                         (filterActive === 'inactive' && !addon.is_active);
    
    return matchesSearch && matchesCategory && matchesActive;
  });

  const getCategoryBadgeColor = (category: string) => {
    const colors: Record<string, string> = {
      transport: 'bg-blue-100 text-blue-800',
      insurance: 'bg-purple-100 text-purple-800',
      equipment: 'bg-green-100 text-green-800',
      meal: 'bg-orange-100 text-orange-800',
      other: 'bg-gray-100 text-gray-800'
    };
    return colors[category] || colors.other;
  };

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Package className="w-6 h-6 text-orange-600" />
            Add-ons & Extras Management
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage additional services and products that customers can add to their bookings
          </p>
        </div>

        {/* Actions Bar */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex-1 w-full md:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search add-ons..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
            
            <div className="flex gap-3 w-full md:w-auto">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="all">All Categories</option>
                <option value="transport">Transport</option>
                <option value="insurance">Insurance</option>
                <option value="equipment">Equipment</option>
                <option value="meal">Meal</option>
                <option value="other">Other</option>
              </select>
              
              <select
                value={filterActive}
                onChange={(e) => setFilterActive(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              
              <button
                onClick={handleCreate}
                className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
              >
                <Plus className="w-5 h-5" />
                Add New
              </button>
            </div>
          </div>
        </div>

        {/* Add-ons Grid */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-500 text-sm">Loading add-ons...</p>
            </div>
          </div>
        ) : filteredAddons.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Add-ons Found</h3>
            <p className="text-gray-600 mb-6">Get started by creating your first add-on</p>
            <button
              onClick={handleCreate}
              className="inline-flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
            >
              <Plus className="w-5 h-5" />
              Create Add-on
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAddons.map(addon => (
              <div key={addon.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-sm transition-shadow">
                {/* Image */}
                {addon.image_url && (
                  <div className="h-48 bg-gray-200 overflow-hidden">
                    <img
                      src={addon.image_url}
                      alt={addon.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                
                <div className="p-4">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{addon.name}</h3>
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${getCategoryBadgeColor(addon.category)}`}>
                          {addon.category}
                        </span>
                        {addon.is_required && (
                          <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-800">
                            Required
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleToggleActive(addon)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      {addon.is_active ? (
                        <ToggleRight className="w-8 h-8 text-green-600" />
                      ) : (
                        <ToggleLeft className="w-8 h-8 text-gray-400" />
                      )}
                    </button>
                  </div>
                  
                  {/* Description */}
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{addon.description}</p>
                  
                  {/* Price */}
                  <div className="flex items-center gap-2 mb-3">
                    <DollarSign className="w-5 h-5 text-orange-600" />
                    <span className="text-xl font-bold text-gray-900">${addon.price.toFixed(2)}</span>
                    <span className="text-sm text-gray-500">/ {addon.price_type.replace('_', ' ')}</span>
                  </div>
                  
                  {/* Tour Association */}
                  {addon.tour_id ? (
                    <p className="text-xs text-gray-500 mb-3">
                      Specific to: {tours.find(t => t.id === addon.tour_id)?.title || 'Unknown Tour'}
                    </p>
                  ) : (
                    <p className="text-xs text-green-600 mb-3">Available for all tours</p>
                  )}
                  
                  {/* Actions */}
                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => handleEdit(addon)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(addon.id)}
                      className="flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {editingAddon ? 'Edit Add-on' : 'Create New Add-on'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Add-on Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      required
                    />
                  </div>
                  
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category *
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      required
                    >
                      <option value="transport">Transport</option>
                      <option value="insurance">Insurance</option>
                      <option value="equipment">Equipment</option>
                      <option value="meal">Meal</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tour Association
                    </label>
                    <select
                      value={formData.tour_id}
                      onChange={(e) => setFormData({ ...formData, tour_id: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="">All Tours</option>
                      {tours.map(tour => (
                        <option key={tour.id} value={tour.id}>{tour.title}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price (USD) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price Type *
                    </label>
                    <select
                      value={formData.price_type}
                      onChange={(e) => setFormData({ ...formData, price_type: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      required
                    >
                      <option value="per_person">Per Person</option>
                      <option value="per_booking">Per Booking</option>
                      <option value="per_day">Per Day</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Max Quantity (optional)
                    </label>
                    <input
                      type="number"
                      value={formData.max_quantity}
                      onChange={(e) => setFormData({ ...formData, max_quantity: e.target.value })}
                      placeholder="Unlimited"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Sort Order
                    </label>
                    <input
                      type="number"
                      value={formData.sort_order}
                      onChange={(e) => setFormData({ ...formData, sort_order: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Image URL
                    </label>
                    <input
                      type="text"
                      value={formData.image_url}
                      onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  
                  <div className="col-span-2 flex gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        className="w-4 h-4 text-orange-600 rounded"
                      />
                      <span className="text-sm text-gray-700">Active</span>
                    </label>
                    
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.is_required}
                        onChange={(e) => setFormData({ ...formData, is_required: e.target.checked })}
                        className="w-4 h-4 text-orange-600 rounded"
                      />
                      <span className="text-sm text-gray-700">Required (auto-include)</span>
                    </label>
                  </div>
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                  >
                    {editingAddon ? 'Update Add-on' : 'Create Add-on'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}