import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Calendar, ArrowLeft, Check, X, Users, Save, Info } from 'lucide-react';
import { projectId, publicAnonKey } from '../../../../utils/supabase/info';

interface Tour {
  id: string;
  title: string;
  duration: string;
}

interface AvailabilityRecord {
  id: string;
  tour_id: string;
  date: string;
  is_available: boolean;
  capacity: number | null;
  booked_count: number;
  notes: string | null;
}

export default function AvailabilityCalendarPage() {
  const { tourId } = useParams();
  const navigate = useNavigate();
  
  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [availability, setAvailability] = useState<Record<string, AvailabilityRecord>>({});
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set());
  
  // Bulk edit state
  const [bulkEditMode, setBulkEditMode] = useState(false);
  const [bulkAvailable, setBulkAvailable] = useState(true);
  const [bulkCapacity, setBulkCapacity] = useState('');
  const [bulkNotes, setBulkNotes] = useState('');

  useEffect(() => {
    if (tourId) {
      fetchTour();
      fetchAvailability();
    }
  }, [tourId, currentMonth]);

  const fetchTour = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/tours/${tourId}`, {
        headers: { 'Authorization': `Bearer ${publicAnonKey}` }
      });
      const result = await response.json();
      if (result.data) {
        setTour(result.data);
      }
    } catch (error) {
      console.error('Error fetching tour:', error);
    }
  };

  const fetchAvailability = async () => {
    try {
      setLoading(true);
      const startDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
      const endDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/tours/${tourId}/availability?start_date=${startDate.toISOString().split('T')[0]}&end_date=${endDate.toISOString().split('T')[0]}`,
        { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }
      );
      
      const result = await response.json();
      if (result.data) {
        const availabilityMap: Record<string, AvailabilityRecord> = {};
        result.data.forEach((record: AvailabilityRecord) => {
          availabilityMap[record.date] = record;
        });
        setAvailability(availabilityMap);
      }
    } catch (error) {
      console.error('Error fetching availability:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add actual days
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  const handleDateClick = (date: Date) => {
    const dateStr = formatDate(date);
    
    if (bulkEditMode) {
      const newSelected = new Set(selectedDates);
      if (newSelected.has(dateStr)) {
        newSelected.delete(dateStr);
      } else {
        newSelected.add(dateStr);
      }
      setSelectedDates(newSelected);
    } else {
      // Single date edit - open modal or inline edit
      const current = availability[dateStr];
      const newAvailable = current ? !current.is_available : false;
      updateSingleDate(dateStr, newAvailable);
    }
  };

  const updateSingleDate = async (dateStr: string, isAvailable: boolean) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/tours/${tourId}/availability`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            date: dateStr,
            is_available: isAvailable
          })
        }
      );
      
      const result = await response.json();
      if (result.data) {
        setAvailability(prev => ({
          ...prev,
          [dateStr]: result.data
        }));
      }
    } catch (error) {
      console.error('Error updating availability:', error);
      alert('Failed to update availability');
    }
  };

  const handleBulkUpdate = async () => {
    if (selectedDates.size === 0) {
      alert('Please select at least one date');
      return;
    }

    try {
      setSaving(true);
      const dates = Array.from(selectedDates);
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/tours/${tourId}/availability/bulk`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            dates,
            is_available: bulkAvailable,
            capacity: bulkCapacity ? parseInt(bulkCapacity) : null,
            notes: bulkNotes || null
          })
        }
      );
      
      const result = await response.json();
      if (result.data) {
        // Update local state
        const newAvailability = { ...availability };
        result.data.forEach((record: AvailabilityRecord) => {
          newAvailability[record.date] = record;
        });
        setAvailability(newAvailability);
        
        // Reset
        setSelectedDates(new Set());
        setBulkEditMode(false);
        setBulkCapacity('');
        setBulkNotes('');
        
        alert(`Successfully updated ${result.count} dates`);
      }
    } catch (error) {
      console.error('Error bulk updating availability:', error);
      alert('Failed to update availability');
    } finally {
      setSaving(false);
    }
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const getDateStatus = (date: Date) => {
    const dateStr = formatDate(date);
    const record = availability[dateStr];
    const isPast = date < new Date(new Date().setHours(0, 0, 0, 0));
    
    if (isPast) return 'past';
    if (!record) return 'default';
    if (!record.is_available) return 'blocked';
    if (record.capacity && record.booked_count >= record.capacity) return 'full';
    if (record.booked_count > 0) return 'partial';
    return 'available';
  };

  const getDateColor = (status: string, isSelected: boolean) => {
    if (isSelected) return 'bg-blue-500 text-white';
    
    switch (status) {
      case 'past': return 'bg-gray-100 text-gray-400 cursor-not-allowed';
      case 'blocked': return 'bg-red-100 text-red-800 hover:bg-red-200';
      case 'full': return 'bg-orange-100 text-orange-800';
      case 'partial': return 'bg-yellow-100 text-yellow-800';
      case 'available': return 'bg-green-100 text-green-800 hover:bg-green-200';
      default: return 'bg-white hover:bg-gray-50';
    }
  };

  const days = getDaysInMonth();
  const monthYear = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });

  if (loading && !tour) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/admin/tours')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Tours
          </button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Calendar className="w-8 h-8 text-orange-600" />
                Availability Calendar
              </h1>
              {tour && (
                <p className="text-gray-600 mt-2">
                  Managing: <span className="font-semibold">{tour.title}</span> ({tour.duration})
                </p>
              )}
            </div>
            
            <button
              onClick={() => {
                setBulkEditMode(!bulkEditMode);
                setSelectedDates(new Set());
              }}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                bulkEditMode
                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  : 'bg-orange-600 text-white hover:bg-orange-700'
              }`}
            >
              {bulkEditMode ? 'Cancel Bulk Edit' : 'Bulk Edit Mode'}
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Info className="w-4 h-4" />
            Legend
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white border-2 border-gray-300 rounded"></div>
              <span className="text-sm text-gray-600">No Setting</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-green-100 rounded"></div>
              <span className="text-sm text-gray-600">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-yellow-100 rounded"></div>
              <span className="text-sm text-gray-600">Partial Bookings</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-orange-100 rounded"></div>
              <span className="text-sm text-gray-600">Fully Booked</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-red-100 rounded"></div>
              <span className="text-sm text-gray-600">Blocked</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gray-100 rounded"></div>
              <span className="text-sm text-gray-600">Past Date</span>
            </div>
          </div>
          {!bulkEditMode && (
            <p className="text-sm text-gray-500 mt-3">
              💡 Click on any future date to quickly toggle availability
            </p>
          )}
        </div>

        {/* Bulk Edit Panel */}
        {bulkEditMode && (
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">
              Bulk Edit Mode - Select Dates Below
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={bulkAvailable ? 'available' : 'blocked'}
                  onChange={(e) => setBulkAvailable(e.target.value === 'available')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="available">Available</option>
                  <option value="blocked">Blocked</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacity (optional)
                </label>
                <input
                  type="number"
                  value={bulkCapacity}
                  onChange={(e) => setBulkCapacity(e.target.value)}
                  placeholder="Unlimited"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  value={bulkNotes}
                  onChange={(e) => setBulkNotes(e.target.value)}
                  placeholder="e.g., Holiday, Maintenance"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                <strong>{selectedDates.size}</strong> dates selected
              </p>
              <button
                onClick={handleBulkUpdate}
                disabled={selectedDates.size === 0 || saving}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Apply to Selected Dates'}
              </button>
            </div>
          </div>
        )}

        {/* Calendar */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={handlePrevMonth}
              className="px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
            >
              ← Previous
            </button>
            <h2 className="text-2xl font-bold text-gray-900">{monthYear}</h2>
            <button
              onClick={handleNextMonth}
              className="px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
            >
              Next →
            </button>
          </div>

          {/* Days of Week */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center font-semibold text-gray-700 text-sm py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {days.map((date, index) => {
              if (!date) {
                return <div key={`empty-${index}`} className="aspect-square" />;
              }

              const dateStr = formatDate(date);
              const status = getDateStatus(date);
              const record = availability[dateStr];
              const isSelected = selectedDates.has(dateStr);
              const isPast = status === 'past';

              return (
                <button
                  key={dateStr}
                  onClick={() => !isPast && handleDateClick(date)}
                  disabled={isPast}
                  className={`aspect-square p-2 rounded-lg border-2 transition-all ${
                    isSelected ? 'border-blue-500' : 'border-transparent'
                  } ${getDateColor(status, isSelected)} ${
                    !isPast ? 'cursor-pointer' : ''
                  }`}
                >
                  <div className="flex flex-col items-center justify-center h-full">
                    <span className="font-semibold text-sm">{date.getDate()}</span>
                    
                    {record && (
                      <div className="mt-1 text-xs">
                        {record.capacity && (
                          <div className="flex items-center gap-1 justify-center">
                            <Users className="w-3 h-3" />
                            <span>{record.booked_count}/{record.capacity}</span>
                          </div>
                        )}
                        {!record.is_available && (
                          <X className="w-4 h-4 mx-auto" />
                        )}
                        {record.is_available && !record.booked_count && (
                          <Check className="w-4 h-4 mx-auto" />
                        )}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
