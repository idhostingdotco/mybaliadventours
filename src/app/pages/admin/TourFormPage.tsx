import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ImageUploader } from '../../components/admin/ImageUploader';
import { BulkImageUploader } from '../../components/admin/BulkImageUploader';
import { TextareaListInput } from '../../components/admin/TextareaListInput';
import { supabase } from '../../../lib/supabase';
import type { Tour, TourPackage, PricingTier, ImportantInfo, FAQ, TourReview, ContactInfo, LocationDetails } from '../../../lib/supabase';
import { ArrowLeft, Save, Loader, Plus, Trash2, Info, Package, FileText, MessageCircle, Phone, MapPin, Globe, Star, Copy, ChevronDown } from 'lucide-react';
import { Link } from 'react-router';
import { toast } from 'sonner';

type TabType = 'basic' | 'content' | 'packages' | 'additional' | 'reviews' | 'contact';

export default function TourFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('basic');
  
  // Accordion states for collapsible sections
  const [expandedItineraryIndex, setExpandedItineraryIndex] = useState<number>(0); // First day expanded by default
  const [expandedPackageIndex, setExpandedPackageIndex] = useState<number>(0); // First package expanded by default

  // Form fields
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    short_description: '',
    long_description: '',
    location: '',
    category: 'Adventure',
    duration: '',
    group_size: '',
    price: '',
    original_price: '',
    rating: '5.0',
    review_count: '0',
    image: '',
    images: [''],
    time_slots: [] as string[],
    highlights: [''],
    included: [''],
    excluded: [''],
    itinerary: [{ day: 1, title: '', description: '', activities: [''], image: '' }],
    packages: [] as TourPackage[],
    important_info: [] as ImportantInfo[],
    what_we_do: [''] as string[],
    languages: [''] as string[],
    location_details: {
      meeting_point: '',
      meeting_point_details: '',
      pickup_available: false,
      pickup_details: '',
      map_url: '',
    } as LocationDetails,
    faqs: [] as FAQ[],
    reviews: [] as TourReview[],
    contact_info: {
      email: '',
      phone: '',
      whatsapp: '',
      support_hours: '',
    } as ContactInfo,
    status: 'published' as 'draft' | 'published' | 'archived',
  });

  useEffect(() => {
    if (isEditMode && id) {
      fetchTour();
    }
  }, [id, isEditMode]);

  const fetchTour = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('tours')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (data) {
        console.log('📥 Fetched tour data from database:', data);
        console.log('📋 New fields status:', {
          important_info: data.important_info,
          what_we_do: data.what_we_do,
          languages: data.languages,
          location_details: data.location_details,
          faqs: data.faqs,
          reviews: data.reviews,
          contact_info: data.contact_info,
        });
        setFormData({
          title: data.title || '',
          slug: data.slug || '',
          description: data.description || '',
          short_description: data.short_description || '',
          long_description: data.long_description || '',
          location: data.location || '',
          category: data.category || 'Adventure',
          duration: data.duration || '',
          group_size: data.group_size || '',
          price: String(data.price || ''),
          original_price: data.original_price ? String(data.original_price) : '',
          rating: String(data.rating || '5.0'),
          review_count: String(data.review_count || '0'),
          image: data.image || '',
          images: Array.isArray(data.images) && data.images.length > 0 ? data.images : [''],
          time_slots: Array.isArray(data.time_slots) && data.time_slots.length > 0 ? data.time_slots : [],
          highlights: Array.isArray(data.highlights) && data.highlights.length > 0 ? data.highlights : [''],
          included: Array.isArray(data.included) && data.included.length > 0 ? data.included : [''],
          excluded: Array.isArray(data.excluded) && data.excluded.length > 0 ? data.excluded : [''],
          itinerary: Array.isArray(data.itinerary) && data.itinerary.length > 0 
            ? data.itinerary.map(day => ({
                day: day.day || 1,
                title: day.title || '',
                description: day.description || '',
                activities: Array.isArray(day.activities) ? day.activities : [''],
                image: day.image || ''
              }))
            : [{ day: 1, title: '', description: '', activities: [''], image: '' }],
          packages: Array.isArray(data.packages) ? data.packages : [],
          important_info: Array.isArray(data.important_info) && data.important_info ? 
            data.important_info
              .filter(info => info && typeof info === 'object' && 'title' in info && 'description' in info)
              .map(info => ({
                title: info.title || '',
                description: info.description || ''
              })) 
            : [],
          what_we_do: Array.isArray(data.what_we_do) && data.what_we_do.length > 0 ? data.what_we_do : [''],
          languages: Array.isArray(data.languages) && data.languages.length > 0 ? data.languages : [''],
          location_details: data.location_details && typeof data.location_details === 'object' ? {
            meeting_point: data.location_details.meeting_point || '',
            meeting_point_details: data.location_details.meeting_point_details || '',
            pickup_available: data.location_details.pickup_available || false,
            pickup_details: data.location_details.pickup_details || '',
            map_url: data.location_details.map_url || '',
          } : {
            meeting_point: '',
            meeting_point_details: '',
            pickup_available: false,
            pickup_details: '',
            map_url: '',
          },
          faqs: Array.isArray(data.faqs) && data.faqs ? 
            data.faqs
              .filter(faq => faq && typeof faq === 'object' && 'question' in faq && 'answer' in faq)
              .map(faq => ({
                question: faq.question || '',
                answer: faq.answer || ''
              }))
            : [],
          reviews: Array.isArray(data.reviews) && data.reviews ? 
            data.reviews
              .filter(review => review && typeof review === 'object' && 'name' in review)
              .map(review => ({
                name: review.name || '',
                country: review.country || '',
                rating: review.rating || 5,
                date: review.date || '',
                title: review.title || '',
                comment: review.comment || '',
                verified: review.verified || false,
                avatar: review.avatar || ''
              }))
            : [],
          contact_info: data.contact_info && typeof data.contact_info === 'object' ? {
            email: data.contact_info.email || '',
            phone: data.contact_info.phone || '',
            whatsapp: data.contact_info.whatsapp || '',
            support_hours: data.contact_info.support_hours || '',
          } : {
            email: '',
            phone: '',
            whatsapp: '',
            support_hours: '',
          },
          status: data.status || 'draft',
        });
      }
    } catch (error) {
      console.error('Error fetching tour:', error);
      setError('Failed to load tour. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Auto-generate slug from title
    if (field === 'title' && !isEditMode) {
      setFormData((prev) => ({
        ...prev,
        slug: generateSlug(value),
      }));
    }
  };

  const handleArrayChange = (field: 'images' | 'highlights' | 'included' | 'excluded' | 'what_we_do' | 'languages', index: number, value: string) => {
    const newArray = [...formData[field]];
    newArray[index] = value;
    setFormData((prev) => ({ ...prev, [field]: newArray }));
  };

  const addArrayItem = (field: 'images' | 'highlights' | 'included' | 'excluded' | 'what_we_do' | 'languages') => {
    setFormData((prev) => ({
      ...prev,
      [field]: [...prev[field], ''],
    }));
  };

  const removeArrayItem = (field: 'images' | 'highlights' | 'included' | 'excluded' | 'what_we_do' | 'languages', index: number) => {
    const newArray = formData[field].filter((_, i) => i !== index);
    setFormData((prev) => ({
      ...prev,
      [field]: newArray.length > 0 ? newArray : [''],
    }));
  };

  // Itinerary handlers
  const handleItineraryChange = (index: number, field: string, value: any) => {
    const newItinerary = [...formData.itinerary];
    newItinerary[index] = { ...newItinerary[index], [field]: value };
    setFormData((prev) => ({ ...prev, itinerary: newItinerary }));
  };

  const addItineraryDay = () => {
    setFormData((prev) => ({
      ...prev,
      itinerary: [
        ...prev.itinerary,
        { day: prev.itinerary.length + 1, title: '', description: '', activities: [''], image: '' },
      ],
    }));
  };

  const removeItineraryDay = (index: number) => {
    const newItinerary = formData.itinerary.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, itinerary: newItinerary }));
  };

  const handleItineraryActivityChange = (dayIndex: number, activityIndex: number, value: string) => {
    const newItinerary = [...formData.itinerary];
    const activities = [...newItinerary[dayIndex].activities];
    activities[activityIndex] = value;
    newItinerary[dayIndex] = { ...newItinerary[dayIndex], activities };
    setFormData((prev) => ({ ...prev, itinerary: newItinerary }));
  };

  const addItineraryActivity = (dayIndex: number) => {
    const newItinerary = [...formData.itinerary];
    newItinerary[dayIndex] = {
      ...newItinerary[dayIndex],
      activities: [...newItinerary[dayIndex].activities, ''],
    };
    setFormData((prev) => ({ ...prev, itinerary: newItinerary }));
  };

  const removeItineraryActivity = (dayIndex: number, activityIndex: number) => {
    const newItinerary = [...formData.itinerary];
    const activities = newItinerary[dayIndex].activities.filter((_, i) => i !== activityIndex);
    newItinerary[dayIndex] = {
      ...newItinerary[dayIndex],
      activities: activities.length > 0 ? activities : [''],
    };
    setFormData((prev) => ({ ...prev, itinerary: newItinerary }));
  };

  // Package handlers
  const addPackage = () => {
    const newPackage: TourPackage = {
      name: '',
      description: '',
      pricing: {
        adult: [{ min: 1, max: 1, price: 0 }],
        children: [{ min: 1, max: null, price: 0 }],
      },
      included: [''],
      excluded: [''],
      ribbon_label: '',
    };
    setFormData((prev) => ({
      ...prev,
      packages: [...prev.packages, newPackage],
    }));
  };

  const removePackage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      packages: prev.packages.filter((_, i) => i !== index),
    }));
  };

  const clonePackage = (index: number) => {
    const packageToClone = formData.packages[index];
    // Deep clone to avoid reference sharing
    const clonedPackage: TourPackage = {
      name: `${packageToClone.name} (Copy)`,
      description: packageToClone.description,
      pricing: {
        adult: packageToClone.pricing.adult.map(tier => ({ ...tier })),
        children: packageToClone.pricing.children.map(tier => ({ ...tier })),
      },
      included: [...packageToClone.included],
      excluded: [...packageToClone.excluded],
      ribbon_label: packageToClone.ribbon_label || '',
    };
    setFormData((prev) => ({
      ...prev,
      packages: [...prev.packages, clonedPackage],
    }));
    toast.success('Package duplicated successfully!');
  };

  const updatePackage = (index: number, field: string, value: any) => {
    const newPackages = [...formData.packages];
    newPackages[index] = { ...newPackages[index], [field]: value };
    setFormData((prev) => ({ ...prev, packages: newPackages }));
  };

  const addPricingTier = (packageIndex: number, category: 'adult' | 'children') => {
    const newPackages = formData.packages.map((pkg, idx) => {
      if (idx !== packageIndex) return pkg;
      
      const existingTiers = pkg.pricing[category];
      
      // Calculate the next min value based on the last tier's max value
      let nextMin = 1;
      if (existingTiers.length > 0) {
        const lastTier = existingTiers[existingTiers.length - 1];
        if (lastTier.max !== null && lastTier.max !== undefined) {
          nextMin = lastTier.max + 1;
        } else {
          // If last tier has no max (infinity), suggest starting after its min
          nextMin = lastTier.min + 1;
        }
      }
      
      return {
        ...pkg,
        pricing: {
          ...pkg.pricing,
          [category]: [...pkg.pricing[category], { min: nextMin, max: null, price: 0 }]
        }
      };
    });
    
    setFormData((prev) => ({ ...prev, packages: newPackages }));
  };

  const removePricingTier = (packageIndex: number, category: 'adult' | 'children', tierIndex: number) => {
    const newPackages = formData.packages.map((pkg, idx) => {
      if (idx !== packageIndex) return pkg;
      
      return {
        ...pkg,
        pricing: {
          ...pkg.pricing,
          [category]: pkg.pricing[category].filter((_, i) => i !== tierIndex)
        }
      };
    });
    
    setFormData((prev) => ({ ...prev, packages: newPackages }));
  };

  const updatePricingTier = (packageIndex: number, category: 'adult' | 'children', tierIndex: number, field: string, value: any) => {
    const newPackages = formData.packages.map((pkg, idx) => {
      if (idx !== packageIndex) return pkg;
      
      return {
        ...pkg,
        pricing: {
          ...pkg.pricing,
          [category]: pkg.pricing[category].map((tier, tIdx) => 
            tIdx === tierIndex ? { ...tier, [field]: value } : tier
          )
        }
      };
    });
    
    setFormData((prev) => ({ ...prev, packages: newPackages }));
  };

  const addPackageArrayItem = (packageIndex: number, field: 'included' | 'excluded') => {
    const newPackages = formData.packages.map((pkg, idx) => {
      if (idx !== packageIndex) return pkg;
      
      return {
        ...pkg,
        [field]: [...pkg[field], '']
      };
    });
    
    setFormData((prev) => ({ ...prev, packages: newPackages }));
  };

  const removePackageArrayItem = (packageIndex: number, field: 'included' | 'excluded', itemIndex: number) => {
    const newPackages = formData.packages.map((pkg, idx) => {
      if (idx !== packageIndex) return pkg;
      
      const newArray = pkg[field].filter((_, i) => i !== itemIndex);
      
      return {
        ...pkg,
        [field]: newArray.length === 0 ? [''] : newArray
      };
    });
    
    setFormData((prev) => ({ ...prev, packages: newPackages }));
  };

  const updatePackageArrayItem = (packageIndex: number, field: 'included' | 'excluded', itemIndex: number, value: string) => {
    const newPackages = formData.packages.map((pkg, idx) => {
      if (idx !== packageIndex) return pkg;
      
      return {
        ...pkg,
        [field]: pkg[field].map((item, iIdx) => iIdx === itemIndex ? value : item)
      };
    });
    
    setFormData((prev) => ({ ...prev, packages: newPackages }));
  };

  // Important Info handlers
  const addImportantInfo = () => {
    setFormData((prev) => ({
      ...prev,
      important_info: [...prev.important_info, { title: '', description: '' }],
    }));
  };

  const removeImportantInfo = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      important_info: prev.important_info.filter((_, i) => i !== index),
    }));
  };

  const updateImportantInfo = (index: number, field: 'title' | 'description', value: string) => {
    const newInfo = [...formData.important_info];
    newInfo[index] = { ...newInfo[index], [field]: value };
    setFormData((prev) => ({ ...prev, important_info: newInfo }));
  };

  // FAQ handlers
  const addFAQ = () => {
    setFormData((prev) => ({
      ...prev,
      faqs: [...prev.faqs, { question: '', answer: '' }],
    }));
  };

  const removeFAQ = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, i) => i !== index),
    }));
  };

  const updateFAQ = (index: number, field: 'question' | 'answer', value: string) => {
    const newFAQs = [...formData.faqs];
    newFAQs[index] = { ...newFAQs[index], [field]: value };
    setFormData((prev) => ({ ...prev, faqs: newFAQs }));
  };

  // Review handlers
  const addReview = () => {
    setFormData((prev) => ({
      ...prev,
      reviews: [...prev.reviews, {
        name: '',
        country: '',
        rating: 5,
        date: new Date().toISOString().split('T')[0],
        title: '',
        comment: '',
        verified: true,
      }],
    }));
  };

  const removeReview = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((_, i) => i !== index),
    }));
  };

  const updateReview = (index: number, field: keyof TourReview, value: any) => {
    const newReviews = [...formData.reviews];
    newReviews[index] = { ...newReviews[index], [field]: value };
    setFormData((prev) => ({ ...prev, reviews: newReviews }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      // Clean arrays - safely handle undefined/null values
      const cleanedImages = formData.images.filter((img) => img && typeof img === 'string' && img.trim() !== '');
      const cleanedHighlights = formData.highlights.filter((h) => h && typeof h === 'string' && h.trim() !== '');
      const cleanedIncluded = formData.included.filter((i) => i && typeof i === 'string' && i.trim() !== '');
      const cleanedExcluded = formData.excluded.filter((e) => e && typeof e === 'string' && e.trim() !== '');
      const cleanedWhatWeDo = formData.what_we_do.filter((w) => w && typeof w === 'string' && w.trim() !== '');
      const cleanedLanguages = formData.languages.filter((l) => l && typeof l === 'string' && l.trim() !== '');
      
      const cleanedItinerary = formData.itinerary.map((day) => ({
        day: day.day,
        title: day.title,
        description: day.description,
        activities: day.activities.filter((a) => a && typeof a === 'string' && a.trim() !== ''),
        image: day.image || '', // Include the image field
      }));
      
      console.log('🔍 CLEANED ITINERARY:', JSON.stringify(cleanedItinerary, null, 2));
      
      const cleanedPackages = formData.packages.map((pkg) => ({
        name: pkg.name,
        description: pkg.description,
        ribbon_label: pkg.ribbon_label || '',
        pricing: pkg.pricing,
        included: pkg.included.filter((i) => i && typeof i === 'string' && i.trim() !== ''),
        excluded: pkg.excluded.filter((e) => e && typeof e === 'string' && e.trim() !== ''),
      }));

      const cleanedImportantInfo = formData.important_info.filter((info) => 
        info && 
        typeof info === 'object' &&
        'title' in info &&
        'description' in info &&
        // Keep if at least one field has content (matches loading logic)
        (
          (info.title && typeof info.title === 'string' && info.title.trim() !== '') ||
          (info.description && typeof info.description === 'string' && info.description.trim() !== '')
        )
      );
      
      console.log('🔍 IMPORTANT INFO DEBUG:', {
        raw: formData.important_info,
        cleaned: cleanedImportantInfo,
        count: cleanedImportantInfo.length
      });
      
      const cleanedFAQs = formData.faqs.filter((faq) => 
        faq && 
        typeof faq === 'object' &&
        'question' in faq &&
        'answer' in faq &&
        // Keep if at least one field has content (consistent with loading logic)
        (
          (faq.question && typeof faq.question === 'string' && faq.question.trim() !== '') ||
          (faq.answer && typeof faq.answer === 'string' && faq.answer.trim() !== '')
        )
      );
      const cleanedReviews = formData.reviews.filter((review) => 
        review && 
        typeof review === 'object' &&
        'name' in review &&
        'comment' in review &&
        // Keep if at least one field has content (matches loading logic)
        (
          (review.name && typeof review.name === 'string' && review.name.trim() !== '') ||
          (review.comment && typeof review.comment === 'string' && review.comment.trim() !== '')
        )
      );

      // Prepare data for database
      const tourData: any = {
        title: formData.title,
        slug: formData.slug,
        description: formData.description,
        location: formData.location,
        category: formData.category,
        duration: formData.duration,
        price: parseFloat(formData.price) || 0,
        rating: parseFloat(formData.rating) || 5.0,
        review_count: parseInt(formData.review_count) || 0,
        image: formData.image,
        status: formData.status,
        highlights: cleanedHighlights,
        included: cleanedIncluded,
        excluded: cleanedExcluded,
        itinerary: cleanedItinerary,
        packages: cleanedPackages,
      };

      // Add optional fields
      if (formData.short_description) tourData.short_description = formData.short_description;
      if (formData.long_description) tourData.long_description = formData.long_description;
      if (formData.group_size) tourData.group_size = formData.group_size;
      if (formData.original_price) tourData.original_price = parseFloat(formData.original_price);
      if (cleanedImages.length > 0) tourData.images = cleanedImages;
      
      // Always save these fields, even if empty, to allow clearing data
      tourData.important_info = cleanedImportantInfo;
      tourData.what_we_do = cleanedWhatWeDo;
      tourData.languages = cleanedLanguages;
      tourData.location_details = formData.location_details;
      tourData.faqs = cleanedFAQs;
      tourData.reviews = cleanedReviews;
      tourData.contact_info = formData.contact_info;
      
      if (formData.time_slots && formData.time_slots.length > 0) tourData.time_slots = formData.time_slots;

      if (isEditMode && id) {
        console.log('🔄 Updating tour with ID:', id);
        console.log('🔄 Update payload:', tourData);
        console.log('🔍 Important Info in payload:', tourData.important_info);
        
        const { data: updatedData, error } = await supabase
          .from('tours')
          .update(tourData)
          .eq('id', id)
          .select();

        if (error) throw error;
        console.log('✅ Tour updated successfully:', updatedData);
        console.log('✅ Important Info after save:', updatedData?.[0]?.important_info);
        
        // Show success notification
        toast.success('Tour updated successfully!', {
          description: `"${formData.title}" has been updated.`,
          duration: 3000,
        });
      } else {
        const { error } = await supabase
          .from('tours')
          .insert([tourData]);

        if (error) throw error;
        
        // Show success notification and navigate for new tours
        toast.success('Tour created successfully!', {
          description: `"${formData.title}" has been created.`,
          duration: 3000,
        });
        
        // Only navigate for new tours
        navigate('/admin/tours');
      }

      // Don't navigate for updates, stay on the page
    } catch (error: any) {
      console.error('Error saving tour:', error);
      setError(error.message || 'Failed to save tour. Please try again.');
      
      // Show error notification
      toast.error('Failed to save tour', {
        description: error.message || 'Please check your inputs and try again.',
        duration: 4000,
      });
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'basic' as TabType, label: 'Basic Info', icon: Info },
    { id: 'content' as TabType, label: 'Content & Media', icon: FileText },
    { id: 'packages' as TabType, label: 'Packages & Pricing', icon: Package },
    { id: 'additional' as TabType, label: 'Additional Details', icon: MapPin },
    { id: 'reviews' as TabType, label: 'Reviews', icon: Star },
    { id: 'contact' as TabType, label: 'Contact Info', icon: Phone },
  ];

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading tour...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Link
              to="/admin/tours"
              className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-3 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Tours
            </Link>
            <h1 className="text-2xl font-semibold text-gray-900">
              {isEditMode ? 'Edit Tour' : 'Create New Tour'}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {isEditMode ? 'Update tour information and settings' : 'Add a new tour to your platform'}
            </p>
          </div>
          <button
            type="submit"
            form="tour-form"
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm font-medium"
          >
            {saving ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Tour
              </>
            )}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
            {error}
          </div>
        )}

        {/* Tabs Navigation & Form */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="flex overflow-x-auto border-b border-gray-200">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-3.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-orange-600 text-orange-600 bg-orange-50'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* Form */}
          <form id="tour-form" onSubmit={handleSubmit}>
            <div className="p-8">
            {/* Tab Content */}
            {activeTab === 'basic' && <BasicInfoTab formData={formData} handleInputChange={handleInputChange} />}
            {activeTab === 'content' && (
              <ContentTab
                formData={formData}
                handleInputChange={handleInputChange}
                handleArrayChange={handleArrayChange}
                addArrayItem={addArrayItem}
                removeArrayItem={removeArrayItem}
                handleItineraryChange={handleItineraryChange}
                addItineraryDay={addItineraryDay}
                removeItineraryDay={removeItineraryDay}
                handleItineraryActivityChange={handleItineraryActivityChange}
                addItineraryActivity={addItineraryActivity}
                removeItineraryActivity={removeItineraryActivity}
                expandedItineraryIndex={expandedItineraryIndex}
                setExpandedItineraryIndex={setExpandedItineraryIndex}
              />
            )}
            {activeTab === 'packages' && (
              <PackagesTab
                formData={formData}
                addPackage={addPackage}
                removePackage={removePackage}
                clonePackage={clonePackage}
                updatePackage={updatePackage}
                addPricingTier={addPricingTier}
                removePricingTier={removePricingTier}
                updatePricingTier={updatePricingTier}
                addPackageArrayItem={addPackageArrayItem}
                removePackageArrayItem={removePackageArrayItem}
                updatePackageArrayItem={updatePackageArrayItem}
                expandedPackageIndex={expandedPackageIndex}
                setExpandedPackageIndex={setExpandedPackageIndex}
              />
            )}
            {activeTab === 'additional' && (
              <AdditionalDetailsTab
                formData={formData}
                handleInputChange={handleInputChange}
                handleArrayChange={handleArrayChange}
                addArrayItem={addArrayItem}
                removeArrayItem={removeArrayItem}
                addImportantInfo={addImportantInfo}
                removeImportantInfo={removeImportantInfo}
                updateImportantInfo={updateImportantInfo}
                addFAQ={addFAQ}
                removeFAQ={removeFAQ}
                updateFAQ={updateFAQ}
              />
            )}
            {activeTab === 'reviews' && (
              <ReviewsTab
                formData={formData}
                addReview={addReview}
                removeReview={removeReview}
                updateReview={updateReview}
              />
            )}
            {activeTab === 'contact' && <ContactTab formData={formData} handleInputChange={handleInputChange} />}
          </div>
        </form>
      </div>
    </div>
    </AdminLayout>
  );
}

// Tab Components with Modern Styling

function BasicInfoTab({ formData, handleInputChange }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tour Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            required
            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="Enter tour title"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            URL Slug <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="slug"
            value={formData.slug}
            onChange={(e) => handleInputChange('slug', e.target.value)}
            required
            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="tour-url-slug"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Short Description <span className="text-red-500">*</span>
        </label>
        <textarea
          name="short_description"
          value={formData.short_description}
          onChange={(e) => handleInputChange('short_description', e.target.value)}
          required
          rows={3}
          className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          placeholder="Brief description for tour cards"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={(e) => handleInputChange('category', e.target.value)}
            required
            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="Adventure">Adventure</option>
            <option value="Cultural">Cultural</option>
            <option value="Beach">Beach</option>
            <option value="Nature">Nature</option>
            <option value="Wellness">Wellness</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Duration <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="duration"
            value={formData.duration}
            onChange={(e) => handleInputChange('duration', e.target.value)}
            required
            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="e.g., 3 Days 2 Nights"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Group Size
          </label>
          <input
            type="text"
            name="group_size"
            value={formData.group_size}
            onChange={(e) => handleInputChange('group_size', e.target.value)}
            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="e.g., Up to 12 people"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Price <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={(e) => handleInputChange('price', e.target.value)}
              required
              className="w-full pl-8 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Original Price (Optional)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
            <input
              type="number"
              name="original_price"
              value={formData.original_price}
              onChange={(e) => handleInputChange('original_price', e.target.value)}
              className="w-full pl-8 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Location <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="location"
          value={formData.location}
          onChange={(e) => handleInputChange('location', e.target.value)}
          required
          className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          placeholder="e.g., Ubud, Bali"
        />
      </div>

      {/* Time Slots */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Available Time Slots
        </label>
        <p className="text-xs text-gray-500 mb-3">Select the time slots available for this tour (30-minute intervals)</p>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-2 max-h-96 overflow-y-auto p-2 bg-gray-50 rounded-lg">
          {(() => {
            const slots = [];
            for (let hour = 0; hour < 24; hour++) {
              for (let minute = 0; minute < 60; minute += 30) {
                const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                slots.push(timeStr);
              }
            }
            return slots.map((time) => {
              const isSelected = formData.time_slots && formData.time_slots.includes(time);
              return (
                <button
                  key={time}
                  type="button"
                  onClick={() => {
                    const currentSlots = formData.time_slots || [];
                    const newSlots = isSelected
                      ? currentSlots.filter((t: string) => t !== time)
                      : [...currentSlots, time].sort();
                    handleInputChange('time_slots', newSlots);
                  }}
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-orange-600 text-white shadow-md'
                      : 'bg-white border border-gray-300 text-gray-700 hover:border-orange-400 hover:bg-orange-50'
                  }`}
                >
                  {time}
                </button>
              )
            })
          })()}
        </div>
        {formData.time_slots && formData.time_slots.length > 0 && (
          <p className="text-xs text-green-600 mt-2">
            ✓ {formData.time_slots.length} time slot(s) selected
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Status <span className="text-red-500">*</span>
        </label>
        <select
          name="status"
          value={formData.status}
          onChange={(e) => handleInputChange('status', e.target.value)}
          required
          className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </div>
    </div>
  );
}

// Tab component implementations below

function ContentTab({ formData, handleInputChange, handleArrayChange, addArrayItem, removeArrayItem, handleItineraryChange, addItineraryDay, removeItineraryDay, handleItineraryActivityChange, addItineraryActivity, removeItineraryActivity, expandedItineraryIndex, setExpandedItineraryIndex }: any) {
  return (
    <div className="space-y-8">
      {/* Images */}
      <div className="bg-gradient-to-br from-orange-50 to-white p-6 rounded-xl border border-orange-200">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          🖼️ Images
        </h2>
        <div className="space-y-6">
          <ImageUploader
            value={formData.image}
            onChange={(url) => handleInputChange('image', url)}
            label="Main Tour Image"
            required
          />

          <div className="border-t border-orange-200 pt-6">
            <BulkImageUploader
              onImagesUploaded={(urls) => {
                // Add all uploaded URLs to the images array
                const currentImages = formData.images || [];
                const newImages = [...currentImages.filter(img => img && img.trim() !== ''), ...urls];
                handleInputChange('images', newImages);
              }}
              label="Bulk Upload Gallery Images"
            />
            
            {formData.images && formData.images.filter((img: string) => img && img.trim()).length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Current Gallery Images ({formData.images.filter((img: string) => img && img.trim()).length})</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {formData.images.map((image: string, index: number) => 
                    image && image.trim() && (
                      <div key={index} className="relative group">
                        <img 
                          src={image} 
                          alt={`Gallery ${index + 1}`} 
                          className="w-full h-32 object-cover rounded-lg border border-gray-300"
                        />
                        <button
                          type="button"
                          onClick={() => removeArrayItem('images', index)}
                          className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/70 text-white text-xs rounded">
                          #{index + 1}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Basic Information */}
      <div className="bg-gradient-to-br from-orange-50 to-white p-6 rounded-xl border border-orange-200">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          ℹ️ Basic Information
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Duration <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.duration}
              onChange={(e) => handleInputChange('duration', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="e.g., 3 Days 2 Nights"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Group Size
            </label>
            <input
              type="text"
              value={formData.group_size}
              onChange={(e) => handleInputChange('group_size', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="e.g., Max 15 people"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mt-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Price (USD) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                step="0.01"
                value={formData.price}
                onChange={(e) => handleInputChange('price', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="299.00"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Original Price
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.original_price}
                onChange={(e) => handleInputChange('original_price', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="399.00"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Rating <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                step="0.1"
                min="0"
                max="5"
                value={formData.rating}
                onChange={(e) => handleInputChange('rating', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="5.0"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Review Count
              </label>
              <input
                type="number"
                value={formData.review_count}
                onChange={(e) => handleInputChange('review_count', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="152"
              />
            </div>
          </div>
      </div>

      <div className="border-t border-gray-200 pt-8">
        <h3 className="text-lg font-bold text-gray-900 mb-6">Descriptions</h3>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Short Description <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Brief description for tour cards and listings (50-100 characters recommended)"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              About Activity Description
            </label>
            <textarea
              rows={3}
              value={formData.short_description}
              onChange={(e) => handleInputChange('short_description', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Introduction shown at the top of 'About this activity' section"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Detailed Description
            </label>
            <textarea
              rows={8}
              value={formData.long_description}
              onChange={(e) => handleInputChange('long_description', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Full detailed description with all tour information (can use multiple paragraphs)"
            />
          </div>
        </div>
      </div>

      {/* Itinerary Section */}
      <div className="bg-gradient-to-br from-orange-50 to-white p-6 rounded-xl border border-orange-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            🗓️ Itinerary
          </h2>
          <button
            type="button"
            onClick={addItineraryDay}
            className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Day
          </button>
        </div>

        <div className="space-y-3">
          {formData.itinerary && formData.itinerary.map((day: any, dayIndex: number) => {
            const isExpanded = expandedItineraryIndex === dayIndex;
            
            return (
              <div key={dayIndex} className={`border-2 rounded-lg bg-white transition-all ${
                isExpanded ? 'border-orange-500 shadow-lg' : 'border-gray-300 hover:border-gray-400'
              }`}>
              {/* Collapsible Header */}
              <div className="flex items-center gap-3 p-4">
                <button
                  type="button"
                  onClick={() => setExpandedItineraryIndex(isExpanded ? -1 : dayIndex)}
                  className="flex-1 flex items-center gap-3 text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-sm">
                    {day.day || dayIndex + 1}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">
                      {day.title || `Day ${day.day || dayIndex + 1}`}
                    </h3>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${
                    isExpanded ? 'rotate-180' : ''
                  }`} />
                </button>
                <button
                  type="button"
                  onClick={() => removeItineraryDay(dayIndex)}
                  className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-gray-200 p-6 animate-fadeIn">
                  <div className="grid md:grid-cols-4 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Day Number
                  </label>
                  <input
                    type="number"
                    value={day.day}
                    onChange={(e) => handleItineraryChange(dayIndex, 'day', parseInt(e.target.value) || 1)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={day.title}
                    onChange={(e) => handleItineraryChange(dayIndex, 'title', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="e.g., Arrive in Paris"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={day.description}
                  onChange={(e) => handleItineraryChange(dayIndex, 'description', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Describe what happens on this day"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Day Image
                </label>
                <ImageUploader
                  value={day.image || ''}
                  onChange={(url) => handleItineraryChange(dayIndex, 'image', url)}
                  label="Upload Day Image"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-semibold text-gray-900">
                    Activities
                  </label>
                  <button
                    type="button"
                    onClick={() => addItineraryActivity(dayIndex)}
                    className="text-sm flex items-center gap-1 px-3 py-1 text-orange-600 hover:bg-orange-50 rounded-lg"
                  >
                    <Plus className="w-3 h-3" />
                    Add Activity
                  </button>
                </div>
                <div className="space-y-2">
                  {day.activities && day.activities.map((activity: string, activityIndex: number) => (
                    <div key={activityIndex} className="flex gap-2">
                      <input
                        type="text"
                        value={activity}
                        onChange={(e) => handleItineraryActivityChange(dayIndex, activityIndex, e.target.value)}
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="Activity description"
                      />
                      <button
                        type="button"
                        onClick={() => removeItineraryActivity(dayIndex, activityIndex)}
                        className="p-3 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>

    {/* Highlights, Included, Excluded */}
    <div className="bg-gradient-to-br from-orange-50 to-white p-6 rounded-xl border border-orange-200">
      <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        ✨ Highlights & Details
      </h2>
        <div className="space-y-6">
          <TextareaListInput
            label="Highlights"
            value={formData.highlights || []}
            onChange={(items) => handleInputChange('highlights', items)}
            placeholder="Tour highlight"
          />
          <TextareaListInput
            label="What's Included"
            value={formData.included || []}
            onChange={(items) => handleInputChange('included', items)}
            placeholder="Included item"
          />
          <TextareaListInput
            label="What's Not Included"
            value={formData.excluded || []}
            onChange={(items) => handleInputChange('excluded', items)}
            placeholder="Excluded item"
          />
        </div>
      </div>
    </div>
  );
}

function PackagesTab({ formData, addPackage, removePackage, clonePackage, updatePackage, addPricingTier, removePricingTier, updatePricingTier, addPackageArrayItem, removePackageArrayItem, updatePackageArrayItem, expandedPackageIndex, setExpandedPackageIndex }: any) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Package-Based Tiered Pricing</h2>
          <p className="text-sm text-gray-600 mt-1">
            Create packages with different pricing for various group sizes
          </p>
        </div>
        <button
          type="button"
          onClick={addPackage}
          className="flex items-center gap-2 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
        >
          <Plus className="w-5 h-5" />
          Add Package
        </button>
      </div>

      {formData.packages.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">No packages created yet</p>
          <p className="text-sm text-gray-500">Click "Add Package" to create Standard, Premium, or custom packages</p>
        </div>
      ) : (
        <div className="space-y-3">
          {formData.packages.map((pkg: TourPackage, pkgIndex: number) => {
            const isExpanded = expandedPackageIndex === pkgIndex;
            
            return (
              <div key={pkgIndex} className={`border-2 rounded-lg bg-white transition-all ${
                isExpanded ? 'border-orange-500 shadow-lg' : 'border-gray-300 hover:border-gray-400'
              }`}>
              {/* Collapsible Header */}
              <div className="flex items-center gap-3 p-4">
                <button
                  type="button"
                  onClick={() => setExpandedPackageIndex(isExpanded ? -1 : pkgIndex)}
                  className="flex-1 flex items-center gap-3 text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-sm">
                    {pkgIndex + 1}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">
                      {pkg.name || `Package ${pkgIndex + 1}`}
                    </h3>
                    {pkg.ribbon_label && (
                      <span className="text-xs text-orange-600 font-semibold">
                        🏷️ {pkg.ribbon_label}
                      </span>
                    )}
                  </div>
                  <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${
                    isExpanded ? 'rotate-180' : ''
                  }`} />
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => clonePackage(pkgIndex)}
                    className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                    title="Duplicate package"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removePackage(pkgIndex)}
                    className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                    title="Remove package"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-gray-200 p-6 animate-fadeIn">
                  <div className="mb-6">
                <input
                  type="text"
                  value={pkg.name}
                  onChange={(e) => updatePackage(pkgIndex, 'name', e.target.value)}
                  placeholder="Package Name (e.g., Standard Package, Premium Package)"
                  className="w-full px-4 py-3 mb-3 border-2 border-orange-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent font-bold text-lg"
                />
                <textarea
                  value={pkg.description}
                  onChange={(e) => updatePackage(pkgIndex, 'description', e.target.value)}
                  placeholder="Package description"
                  rows={2}
                  className="w-full px-4 py-3 mb-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                <input
                  type="text"
                  value={pkg.ribbon_label || ''}
                  onChange={(e) => updatePackage(pkgIndex, 'ribbon_label', e.target.value)}
                  placeholder="Ribbon Label (optional - e.g., Best Seller, Best Value, Promotion)"
                  className="w-full px-4 py-3 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm bg-orange-50"
                />
              </div>

              <div className="space-y-4 mb-6">
                {/* Adult Pricing */}
                <div className="bg-white p-4 rounded-lg border border-gray-300">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-bold text-gray-900 flex items-center gap-2">
                      👤 Adult Pricing
                    </h4>
                    <button
                      type="button"
                      onClick={() => addPricingTier(pkgIndex, 'adult')}
                      className="text-sm flex items-center gap-1 px-3 py-1 text-orange-600 hover:bg-orange-50 rounded-lg"
                    >
                      <Plus className="w-3 h-3" />
                      Add Tier
                    </button>
                  </div>
                  <div className="space-y-2">
                    {pkg.pricing.adult.map((tier: PricingTier, tierIndex: number) => (
                      <div key={tierIndex} className="flex items-center gap-2">
                        <input
                          type="number"
                          value={tier.min}
                          onChange={(e) => updatePricingTier(pkgIndex, 'adult', tierIndex, 'min', parseInt(e.target.value) || 1)}
                          placeholder="Min"
                          className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-center"
                        />
                        <span className="text-gray-500">to</span>
                        <input
                          type="number"
                          value={tier.max || ''}
                          onChange={(e) => updatePricingTier(pkgIndex, 'adult', tierIndex, 'max', e.target.value ? parseInt(e.target.value) : null)}
                          placeholder="Max (∞)"
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-center"
                        />
                        <span className="text-gray-500 font-medium">=</span>
                        <span className="text-lg font-medium">$</span>
                        <input
                          type="number"
                          step="0.01"
                          value={tier.price}
                          onChange={(e) => updatePricingTier(pkgIndex, 'adult', tierIndex, 'price', parseFloat(e.target.value) || 0)}
                          placeholder="Price"
                          className="w-28 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-center font-medium"
                        />
                        <span className="text-gray-500">/person</span>
                        <button
                          type="button"
                          onClick={() => removePricingTier(pkgIndex, 'adult', tierIndex)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Children Pricing */}
                <div className="bg-white p-4 rounded-lg border border-gray-300">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-bold text-gray-900 flex items-center gap-2">
                      👶 Children Pricing
                    </h4>
                    <button
                      type="button"
                      onClick={() => addPricingTier(pkgIndex, 'children')}
                      className="text-sm flex items-center gap-1 px-3 py-1 text-orange-600 hover:bg-orange-50 rounded-lg"
                    >
                      <Plus className="w-3 h-3" />
                      Add Tier
                    </button>
                  </div>
                  <div className="space-y-2">
                    {pkg.pricing.children.map((tier: PricingTier, tierIndex: number) => (
                      <div key={tierIndex} className="flex items-center gap-2">
                        <input
                          type="number"
                          value={tier.min}
                          onChange={(e) => updatePricingTier(pkgIndex, 'children', tierIndex, 'min', parseInt(e.target.value) || 1)}
                          placeholder="Min"
                          className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-center"
                        />
                        <span className="text-gray-500">to</span>
                        <input
                          type="number"
                          value={tier.max || ''}
                          onChange={(e) => updatePricingTier(pkgIndex, 'children', tierIndex, 'max', e.target.value ? parseInt(e.target.value) : null)}
                          placeholder="Max (∞)"
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-center"
                        />
                        <span className="text-gray-500 font-medium">=</span>
                        <span className="text-lg font-medium">$</span>
                        <input
                          type="number"
                          step="0.01"
                          value={tier.price}
                          onChange={(e) => updatePricingTier(pkgIndex, 'children', tierIndex, 'price', parseFloat(e.target.value) || 0)}
                          placeholder="Price"
                          className="w-28 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-center font-medium"
                        />
                        <span className="text-gray-500">/person</span>
                        <button
                          type="button"
                          onClick={() => removePricingTier(pkgIndex, 'children', tierIndex)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-lg border border-gray-300">
                  <TextareaListInput
                    value={pkg.included}
                    onChange={(items) => updatePackage(pkgIndex, 'included', items)}
                    label="✅ Included in this package"
                    placeholder="Priority booking&#10;Extra activities&#10;Premium guide"
                    helpText="Each line is one included item for this package."
                    rows={5}
                  />
                </div>

                <div className="bg-white p-4 rounded-lg border border-gray-300">
                  <TextareaListInput
                    value={pkg.excluded}
                    onChange={(items) => updatePackage(pkgIndex, 'excluded', items)}
                    label="❌ Not included"
                    placeholder="Premium meals&#10;Private transport"
                    helpText="Each line is one excluded item for this package."
                    rows={5}
                  />
                </div>
              </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    )}

    <div className="mt-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="space-y-2">
            <p className="text-sm font-semibold text-blue-900">
              💡 Smart Tier Pricing
            </p>
            <p className="text-sm text-blue-800">
              <strong>Auto-increment:</strong> When you add a new pricing tier, it automatically starts after the previous tier's max value.
            </p>
            <p className="text-xs text-blue-700 mt-2">
              <strong>Example:</strong> Tier 1: 1-1 person ($100) → Click "Add Tier" → Tier 2 auto-starts at 2-? persons
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdditionalDetailsTab({ formData, handleInputChange, handleArrayChange, addArrayItem, removeArrayItem, addImportantInfo, removeImportantInfo, updateImportantInfo, addFAQ, removeFAQ, updateFAQ }: any) {
  return (
    <div className="space-y-8">
      {/* Important Information */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Important Information</h2>
            <p className="text-sm text-gray-600 mt-1">Key details guests should know before booking</p>
          </div>
          <button
            type="button"
            onClick={addImportantInfo}
            className="flex items-center gap-2 px-4 py-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Info
          </button>
        </div>
        {formData.important_info.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-gray-600 text-sm">No important information added yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {formData.important_info.map((info: ImportantInfo, index: number) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-start justify-between mb-3">
                  <input
                    type="text"
                    value={info.title}
                    onChange={(e) => updateImportantInfo(index, 'title', e.target.value)}
                    placeholder="Title (e.g., Health Requirements)"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => removeImportantInfo(index)}
                    className="ml-3 p-2 text-red-600 hover:bg-red-100 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  value={info.description}
                  onChange={(e) => updateImportantInfo(index, 'description', e.target.value)}
                  placeholder="Description..."
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* What We Do */}
      <div className="border-t border-gray-200 pt-8">
        <h3 className="text-lg font-bold text-gray-900 mb-6">What We Do</h3>
        <p className="text-sm text-gray-600 mb-4">Activities and experiences included in this tour</p>
        {formData.what_we_do.map((item: string, index: number) => (
          <div key={index} className="flex gap-3 mb-3">
            <input
              type="text"
              value={item}
              onChange={(e) => handleArrayChange('what_we_do', index, e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="e.g., Visit ancient temples with local guide"
            />
            <button
              type="button"
              onClick={() => removeArrayItem('what_we_do', index)}
              className="px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayItem('what_we_do')}
          className="flex items-center gap-2 px-4 py-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Activity
        </button>
      </div>

      {/* Languages Offered */}
      <div className="border-t border-gray-200 pt-8">
        <h3 className="text-lg font-bold text-gray-900 mb-6">
          <Globe className="w-5 h-5 inline mr-2" />
          Languages Offered
        </h3>
        {formData.languages.map((language: string, index: number) => (
          <div key={index} className="flex gap-3 mb-3">
            <input
              type="text"
              value={language}
              onChange={(e) => handleArrayChange('languages', index, e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="e.g., English, Indonesian, Mandarin"
            />
            <button
              type="button"
              onClick={() => removeArrayItem('languages', index)}
              className="px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayItem('languages')}
          className="flex items-center gap-2 px-4 py-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Language
        </button>
      </div>

      {/* Location & Meeting Point */}
      <div className="border-t border-gray-200 pt-8">
        <h3 className="text-lg font-bold text-gray-900 mb-6">
          <MapPin className="w-5 h-5 inline mr-2" />
          Location & Meeting Point
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Meeting Point
            </label>
            <input
              type="text"
              value={formData.location_details.meeting_point}
              onChange={(e) => handleInputChange('location_details', {
                ...formData.location_details,
                meeting_point: e.target.value,
              })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="e.g., Hotel Lobby, Ubud Center"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Meeting Point Details
            </label>
            <textarea
              rows={3}
              value={formData.location_details.meeting_point_details}
              onChange={(e) => handleInputChange('location_details', {
                ...formData.location_details,
                meeting_point_details: e.target.value,
              })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Additional instructions for finding the meeting point..."
            />
          </div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="pickup_available"
              checked={formData.location_details.pickup_available}
              onChange={(e) => handleInputChange('location_details', {
                ...formData.location_details,
                pickup_available: e.target.checked,
              })}
              className="w-5 h-5 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
            />
            <label htmlFor="pickup_available" className="text-sm font-medium text-gray-900">
              Hotel pickup available
            </label>
          </div>
          {formData.location_details.pickup_available && (
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Pickup Details
              </label>
              <textarea
                rows={2}
                value={formData.location_details.pickup_details}
                onChange={(e) => handleInputChange('location_details', {
                  ...formData.location_details,
                  pickup_details: e.target.value,
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Pickup areas, timing, additional charges..."
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Map URL (Google Maps Embed Link)
            </label>
            <input
              type="url"
              value={formData.location_details.map_url}
              onChange={(e) => handleInputChange('location_details', {
                ...formData.location_details,
                map_url: e.target.value,
              })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="https://www.google.com/maps/embed?pb=..."
            />
          </div>
        </div>
      </div>

      {/* FAQs */}
      <div className="border-t border-gray-200 pt-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              <MessageCircle className="w-5 h-5 inline mr-2" />
              Frequently Asked Questions
            </h3>
            <p className="text-sm text-gray-600 mt-1">Answer common questions about this tour</p>
          </div>
          <button
            type="button"
            onClick={addFAQ}
            className="flex items-center gap-2 px-4 py-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            Add FAQ
          </button>
        </div>
        {formData.faqs.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-gray-600 text-sm">No FAQs added yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {formData.faqs.map((faq: FAQ, index: number) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-start justify-between mb-3">
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => updateFAQ(index, 'question', e.target.value)}
                    placeholder="Question?"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => removeFAQ(index)}
                    className="ml-3 p-2 text-red-600 hover:bg-red-100 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  value={faq.answer}
                  onChange={(e) => updateFAQ(index, 'answer', e.target.value)}
                  placeholder="Answer..."
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ReviewsTab({ formData, addReview, removeReview, updateReview }: any) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Manage Reviews</h2>
          <p className="text-sm text-gray-600 mt-1">Add and manage reviews for this tour</p>
        </div>
        <button
          type="button"
          onClick={addReview}
          className="flex items-center gap-2 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
        >
          <Plus className="w-5 h-5" />
          Add Review
        </button>
      </div>

      {formData.reviews.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <Star className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">No reviews added yet</p>
          <p className="text-sm text-gray-500">Click "Add Review" to create a new review</p>
        </div>
      ) : (
        <div className="space-y-6">
          {formData.reviews.map((review: TourReview, index: number) => (
            <div key={index} className="p-6 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-start justify-between mb-4">
                <h4 className="font-bold text-gray-900">Review #{index + 1}</h4>
                <button
                  type="button"
                  onClick={() => removeReview(index)}
                  className="p-2 text-red-600 hover:bg-red-100 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Reviewer Name
                  </label>
                  <input
                    type="text"
                    value={review.name}
                    onChange={(e) => updateReview(index, 'name', e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Country
                  </label>
                  <input
                    type="text"
                    value={review.country}
                    onChange={(e) => updateReview(index, 'country', e.target.value)}
                    placeholder="United States"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Rating
                  </label>
                  <select
                    value={review.rating}
                    onChange={(e) => updateReview(index, 'rating', parseInt(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Date
                  </label>
                  <input
                    type="date"
                    value={review.date}
                    onChange={(e) => updateReview(index, 'date', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={review.verified}
                      onChange={(e) => updateReview(index, 'verified', e.target.checked)}
                      className="w-5 h-5 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                    />
                    <span className="text-sm font-medium text-gray-900">Verified Purchase</span>
                  </label>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Review Title
                </label>
                <input
                  type="text"
                  value={review.title}
                  onChange={(e) => updateReview(index, 'title', e.target.value)}
                  placeholder="Amazing experience!"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Review Comment
                </label>
                <textarea
                  value={review.comment}
                  onChange={(e) => updateReview(index, 'comment', e.target.value)}
                  placeholder="Write the review..."
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ContactTab({ formData, handleInputChange }: any) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          <Phone className="w-5 h-5 inline mr-2" />
          Contact Information
        </h2>
        <p className="text-sm text-gray-600 mb-6">
          Contact details shown in the "Still have questions?" section
        </p>

        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={formData.contact_info.email}
                onChange={(e) => handleInputChange('contact_info', {
                  ...formData.contact_info,
                  email: e.target.value,
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="info@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={formData.contact_info.phone}
                onChange={(e) => handleInputChange('contact_info', {
                  ...formData.contact_info,
                  phone: e.target.value,
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="+1 234 567 8900"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                WhatsApp Number
              </label>
              <input
                type="tel"
                value={formData.contact_info.whatsapp}
                onChange={(e) => handleInputChange('contact_info', {
                  ...formData.contact_info,
                  whatsapp: e.target.value,
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="+1 234 567 8900"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Support Hours
              </label>
              <input
                type="text"
                value={formData.contact_info.support_hours}
                onChange={(e) => handleInputChange('contact_info', {
                  ...formData.contact_info,
                  support_hours: e.target.value,
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Mon-Fri: 9am-6pm (UTC+8)"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-900">
          <strong>💡 Note:</strong> These contact details will be displayed in the "Still have questions?" section on the tour detail page. Leave blank to hide specific contact methods.
        </p>
      </div>
    </div>
  );
}
