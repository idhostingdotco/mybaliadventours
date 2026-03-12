import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { TourCard } from "../components/TourCard";
import { TourCompareDrawer } from "../components/TourCompareDrawer";
import { DatabaseReviews } from "../components/DatabaseReviews";
import { useParams, Link } from "react-router";
import { useState, useEffect } from "react";
import { 
  Star, 
  Clock, 
  MapPin, 
  Users, 
  Calendar,
  Check,
  X,
  Share2,
  Heart,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Info,
  AlertCircle,
  MapPinned,
  ShieldCheck,
  Smartphone,
  Printer,
  Languages,
  Wheelchair,
  CircleAlert,
  Globe,
  CreditCard,
  RefreshCw,
  Navigation,
  Phone,
  Mail,
  FileText,
  HelpCircle,
  Accessibility,
  GitCompare
} from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { OptimizedImage } from "../components/OptimizedImage";
import { PackageCardSidebar } from "../components/PackageCardSidebar";
import { DatabasePackageCard } from "../components/DatabasePackageCard";
import { MobilePackageDrawer } from "../components/MobilePackageDrawer";
import { ModernCalendar } from "../components/ModernCalendar";
import { TourImportantInfo } from "../components/TourImportantInfo";
import { TourWhatWeDo } from "../components/TourWhatWeDo";
import { TourLanguages } from "../components/TourLanguages";
import { TourLocationMeeting } from "../components/TourLocationMeeting";
import { TourContactInfo } from "../components/TourContactInfo";
import { fetchTourBySlug, fetchTours } from "../../lib/supabase-helper";
import { adaptStaticTours } from "../../lib/tour-adapter";
import { tours as staticTours } from "../data/tours";
import type { Tour } from "../../lib/supabase";
import { useCompare } from "../../contexts/CompareContext";
import { projectId, publicAnonKey } from '../../../utils/supabase/info';

const SERVER_URL = `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5`;

export default function TourDetailPage() {
  const { tourId } = useParams();
  const { addToCompare, removeFromCompare, isInCompare, isFull } = useCompare();
  const [tour, setTour] = useState<Tour | null>(null);
  const [allTours, setAllTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [approvedReviews, setApprovedReviews] = useState<any[]>([]);
  const [calculatedRating, setCalculatedRating] = useState<number | null>(null);
  const [ratingsMap, setRatingsMap] = useState<Record<string, { avg: number; count: number }>>({});
  const [selectedDate, setSelectedDate] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string>('standard');
  const [adultCount, setAdultCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [selectedDateTab, setSelectedDateTab] = useState("tomorrow");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewName, setReviewName] = useState("");
  const [reviewEmail, setReviewEmail] = useState("");
  const [reviewCountry, setReviewCountry] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSubmitSuccess, setReviewSubmitSuccess] = useState(false);
  const [reviewSubmitError, setReviewSubmitError] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [customDate, setCustomDate] = useState<Date | null>(null);

  // Calculate dynamic dates for quick selection
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfterTomorrow = new Date(today);
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
  const threeDaysLater = new Date(today);
  threeDaysLater.setDate(threeDaysLater.getDate() + 3);

  // Format dates for display
  const formatDateTab = (date: Date) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayName = days[date.getDay()];
    const dayNum = date.getDate();
    return `${dayName} ${dayNum}`;
  };

  // ── Lowest package price (used for the "From $X" display) ─────────────────
  const getLowestPackagePrice = (): number => {
    if (tour && tour.packages && tour.packages.length > 0) {
      let lowest = Infinity;
      tour.packages.forEach((pkg: any) => {
        if (pkg.pricing?.adult?.length > 0) {
          pkg.pricing.adult.forEach((tier: any) => {
            const p = Number(tier.price);
            if (p > 0 && p < lowest) lowest = p;
          });
        } else {
          const p = Number(pkg.adult_price || pkg.price || 0);
          if (p > 0 && p < lowest) lowest = p;
        }
      });
      if (lowest !== Infinity) return lowest;
    }
    return Number(tour?.price || 0);
  };

  // Fetch tour and all tours on mount
  useEffect(() => {
    loadTour();
  }, [tourId]);

  const loadTour = async () => {
    if (!tourId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Try to fetch from Supabase first
      const [dbTour, dbTours] = await Promise.all([
        fetchTourBySlug(tourId),
        fetchTours()
      ]);
      
      if (dbTour) {
        console.log('📦 Tour loaded from database:', dbTour);
        console.log('📦 Tour packages:', dbTour.packages);
        console.log('🖼️ Tour images:', dbTour.images);
        console.log('📝 Short description:', dbTour.short_description);
        console.log('📄 Long description:', dbTour.long_description);
        console.log('ℹ️ Important Info:', dbTour.important_info);
        console.log('🎯 What We Do:', dbTour.what_we_do);
        console.log('🌐 Languages:', dbTour.languages);
        console.log('📍 Location Details:', dbTour.location_details);
        console.log('❓ FAQs:', dbTour.faqs);
        console.log('📞 Contact Info:', dbTour.contact_info);
        console.log('🕒 Time Slots:', dbTour.time_slots);
        setTour(dbTour);
        setAllTours(dbTours);

        // Fetch approved reviews from database + merge with embedded reviews
        await fetchApprovedReviews(dbTour.id, dbTour.reviews || []);

        // Fetch live ratings for related/suggested cards (non-blocking)
        fetch(`${SERVER_URL}/tours/ratings`, {
          headers: { Authorization: `Bearer ${publicAnonKey}` },
        })
          .then(r => r.json())
          .then(({ data }) => { if (data) setRatingsMap(data); })
          .catch(err => console.error('Failed to load live ratings:', err));
      } else {
        // Fall back to static tours
        const adaptedTours = adaptStaticTours(staticTours);
        const staticTour = adaptedTours.find(t => t.id === tourId || t.slug === tourId);
        setTour(staticTour || null);
        setAllTours(adaptedTours);
      }
    } catch (error) {
      console.error('Error loading tour:', error);
      // On error, try static tours
      const adaptedTours = adaptStaticTours(staticTours);
      const staticTour = adaptedTours.find(t => t.id === tourId || t.slug === tourId);
      setTour(staticTour || null);
      setAllTours(adaptedTours);
    } finally {
      setLoading(false);
    }
  };

  const fetchApprovedReviews = async (tourId: string, tourEmbeddedReviews: any[] = []) => {
    try {
      // Fetch via the server endpoint (service role key → bypasses RLS)
      const res = await fetch(`${SERVER_URL}/tours/${tourId}/reviews`, {
        headers: { Authorization: `Bearer ${publicAnonKey}` },
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Server responded ${res.status}`);
      }

      const { data } = await res.json();

      // Format database reviews
      const formattedDbReviews = (data || []).map((review: any) => ({
        ...review,
        date: new Date(review.created_at).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
      }));

      // Format tour embedded reviews (admin-created)
      const formattedEmbeddedReviews = (tourEmbeddedReviews || []).map((review: any, index: number) => ({
        ...review,
        id: `embedded-${index}`,
        verified: review.verified !== false,
        status: 'approved',
        created_at: review.date || new Date().toISOString(),
        date: review.date || new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
      }));

      const allReviews = [...formattedDbReviews, ...formattedEmbeddedReviews];
      console.log(`📊 Loaded ${formattedDbReviews.length} DB reviews + ${formattedEmbeddedReviews.length} embedded = ${allReviews.length} total`);

      setApprovedReviews(allReviews);

      if (allReviews.length > 0) {
        const avgRating = allReviews.reduce((sum: number, r: any) => sum + r.rating, 0) / allReviews.length;
        const roundedRating = Math.round(avgRating * 10) / 10;
        setCalculatedRating(roundedRating);
        console.log(`⭐ Calculated rating: ${roundedRating} from ${allReviews.length} reviews`);
      }
    } catch (error) {
      console.error('Error fetching reviews from server:', error);
      // Fallback: show only embedded reviews
      const formattedEmbeddedReviews = (tourEmbeddedReviews || []).map((review: any, index: number) => ({
        ...review,
        id: `embedded-${index}`,
        verified: review.verified !== false,
        status: 'approved',
        created_at: review.date || new Date().toISOString(),
        date: review.date || new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
      }));
      setApprovedReviews(formattedEmbeddedReviews);
      if (formattedEmbeddedReviews.length > 0) {
        const avgRating = formattedEmbeddedReviews.reduce((sum: number, r: any) => sum + r.rating, 0) / formattedEmbeddedReviews.length;
        setCalculatedRating(Math.round(avgRating * 10) / 10);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="flex flex-col items-center justify-center">
            <div className="w-16 h-16 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-600">Loading tour details...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Tour Not Found</h1>
          <p className="text-gray-600 mb-8">The tour you're looking for doesn't exist.</p>
          <Link to="/tour" className="inline-block bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition">
            Browse All Tours
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const relatedTours = allTours
    .filter(t => t.category === tour.category && t.id !== tour.id)
    .slice(0, 4);

  // "You might also like" — different category, similar price range
  const suggestedTours = allTours
    .filter(t => t.id !== tour.id && !relatedTours.find(r => r.id === t.id))
    .filter(t => Math.abs((t.price || 0) - (tour.price || 0)) <= 60)
    .slice(0, 4);

  const totalPrice = tour.price * guestCount;

  // Multiple images for gallery - use database images if available
  const galleryImages = tour.images && tour.images.length > 0 
    ? [tour.image, ...tour.images.filter(img => img !== tour.image)] // Main image first, then other unique images
    : [
        tour.image,
        "https://images.unsplash.com/photo-1720728659932-0233fb9b6616?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwdWx1d2F0dSUyMHRlbXBsZSUyMHN1bnNldHxlbnwxfHx8fDE3NzI3NzY2NjF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
        "https://images.unsplash.com/photo-1731168120894-63c8007ad4a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwa2VjYWslMjBkYW5jZSUyMGZpcmV8ZW58MXx8fHwxNzcyNzc2NjYxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
        "https://images.unsplash.com/photo-1606445095804-9a481fc612bf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwY2xpZmYlMjBvY2VhbiUyMHZpZXd8ZW58MXx8fHwxNzcyNzc2NjYxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
        "https://images.unsplash.com/photo-1615804608072-29d3d68d6fa1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwdGVtcGxlJTIwY2VyZW1vbnl8ZW58MXx8fHwxNzcyNzc2NjYxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
        "https://images.unsplash.com/photo-1537996194471-e657df975ab4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHw2fHxiYWxpJTIwdGVtcGxlfGVufDB8fHx8MTczNjE3NzIwNHww&ixlib=rb-4.1.0&q=80&w=1080",
      ];

  const nextImage = () => {
    setSelectedImageIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const prevImage = () => {
    setSelectedImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  // FAQ Data
  const faqs = [
    {
      question: "What should I bring?",
      answer: "Please bring comfortable walking shoes, sunscreen, hat, sunglasses, camera, and a light jacket for air-conditioned vehicles. We provide water and refreshments throughout the tour."
    },
    {
      question: "Is this tour suitable for children?",
      answer: "Yes, this tour is family-friendly and suitable for children of all ages. Child rates apply for ages 3-12. Children under 3 are free but must be supervised by parents at all times."
    },
    {
      question: "What happens if it rains?",
      answer: "Tours run rain or shine. In case of severe weather that makes the tour unsafe, we will contact you to reschedule or provide a full refund."
    },
    {
      question: "Can I customize the itinerary?",
      answer: "Yes! For private tours, we can customize the itinerary to match your interests. Please contact us in advance to discuss your preferences."
    },
    {
      question: "Do you provide hotel pickup?",
      answer: "Yes, hotel pickup and drop-off are included for all areas in Ubud, Seminyak, Sanur, Nusa Dua, Jimbaran, Canggu, and Kuta. Additional charges may apply for remote areas."
    },
    {
      question: "What's your cancellation policy?",
      answer: "Free cancellation up to 24 hours before the tour starts. Cancellations within 24 hours are subject to a 50% charge. No-shows are non-refundable."
    }
  ];

  // Reviews are now pulled from database via tour.reviews

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('🔍 Review submission started');
    console.log('Tour ID:', tour?.id);
    console.log('Form data:', { reviewName, reviewEmail, reviewCountry, reviewRating, reviewTitle, reviewComment });
    
    if (!tour?.id) {
      console.error('❌ No tour ID found');
      setReviewSubmitError("Tour not found. Please try again.");
      return;
    }

    if (reviewRating === 0) {
      console.error('❌ No rating selected');
      setReviewSubmitError("Please select a rating.");
      return;
    }

    if (reviewComment.length < 50) {
      console.error('❌ Comment too short:', reviewComment.length);
      setReviewSubmitError("Review must be at least 50 characters.");
      return;
    }

    console.log('✅ Validation passed');
    setIsSubmittingReview(true);
    setReviewSubmitError(null);
    setReviewSubmitSuccess(false);

    try {
      console.log('📤 Sending review via server endpoint...');

      const res = await fetch(`${SERVER_URL}/tours/${tour.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({
          name: reviewName,
          email: reviewEmail,
          country: reviewCountry || null,
          rating: reviewRating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });

      const json = await res.json();
      console.log('Server response:', json);

      if (!res.ok) {
        throw new Error(json.error || `Server responded ${res.status}`);
      }

      console.log('✅ Review submitted successfully!');

      setReviewSubmitSuccess(true);
      setReviewRating(0);
      setReviewTitle("");
      setReviewComment("");
      setReviewName("");
      setReviewEmail("");
      setReviewCountry("");

      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      setTimeout(() => setReviewSubmitSuccess(false), 5000);
    } catch (error) {
      console.error("❌ Error submitting review:", error);
      setReviewSubmitError(`Failed to submit review. Please try again. ${error instanceof Error ? error.message : ''}`);
    } finally {
      setIsSubmittingReview(false);
      console.log('🏁 Submission complete');
    }
  };

  // Use calculated rating from reviews, fall back to database rating
  const displayRating = calculatedRating !== null ? calculatedRating : tour.rating;

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Link to="/" className="hover:text-orange-600 transition">Home</Link>
            <span>/</span>
            <Link to="/tour" className="hover:text-orange-600 transition">Tours</Link>
            <span>/</span>
            <span className="text-gray-900 truncate">{tour.title}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">{tour.title}</h1>
              <div className="flex flex-wrap items-center gap-4 mb-3">
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold text-gray-900">{displayRating}</span>
                  <span className="text-gray-600">({approvedReviews.length} reviews)</span>
                </div>
                <div className="flex items-center gap-1 text-gray-600">
                  <MapPin className="w-5 h-5" />
                  <span>{tour.location}</span>
                </div>
                <div className="flex items-center gap-1 text-gray-600">
                  <Clock className="w-5 h-5" />
                  <span>{tour.duration}</span>
                </div>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition" title="Share">
                <Share2 className="w-5 h-5 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition" title="Save">
                <Heart className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Modern Image Gallery - Desktop */}
          <div className="hidden md:grid md:grid-cols-4 gap-2 h-[480px]">
            {/* Main image or video */}
            <div className="md:col-span-2 md:row-span-2 relative group cursor-pointer rounded-xl overflow-hidden shadow-md">
              {tour.video ? (
                // If video exists, show video in first slot
                <div className="relative w-full h-full bg-black">
                  <iframe
                    src={tour.video}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={`${tour.title} - Tour Video`}
                  />
                </div>
              ) : (
                // Otherwise show first image - priority loading for above-fold
                <OptimizedImage
                  src={galleryImages[0]}
                  alt={tour.title}
                  className="w-full h-full object-cover transition group-hover:scale-105 duration-500"
                  priority={true}
                  blur={true}
                />
              )}
              <button
                onClick={() => setShowAllPhotos(true)}
                className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm px-4 py-2.5 rounded-lg shadow-lg hover:bg-white transition text-sm font-semibold flex items-center gap-2 border border-gray-200"
              >
                <MessageCircle className="w-4 h-4" />
                Show all photos
              </button>
            </div>

            {/* Grid of 4 additional images - show different images if video exists */}
            {(tour.video ? galleryImages.slice(0, 4) : galleryImages.slice(1, 5)).map((img, idx) => (
              <div key={idx} className="relative group cursor-pointer rounded-lg overflow-hidden shadow-md">
                <OptimizedImage
                  src={img}
                  alt={`${tour.title} ${idx + 2}`}
                  className="w-full h-full object-cover transition group-hover:scale-110 group-hover:brightness-110 duration-500"
                  lazy={true}
                  blur={true}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition duration-300" />
              </div>
            ))}
          </div>

          {/* Modern Mobile Gallery - Single Image or Video */}
          <div className="md:hidden relative rounded-xl overflow-hidden h-96 shadow-lg">
            {tour.video ? (
              // Show video on mobile if exists
              <div className="relative w-full h-full bg-black">
                <iframe
                  src={tour.video}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={`${tour.title} - Tour Video`}
                />
              </div>
            ) : (
              // Otherwise show first image - priority loading for mobile
              <OptimizedImage
                src={galleryImages[0]}
                alt={tour.title}
                className="w-full h-full object-cover"
                priority={true}
                blur={true}
              />
            )}
            <button
              onClick={() => setShowAllPhotos(true)}
              className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm px-4 py-2.5 rounded-lg shadow-lg hover:bg-white transition text-sm font-semibold flex items-center gap-2 border border-gray-200"
            >
              <MessageCircle className="w-4 h-4" />
              Show all photos
            </button>
          </div>
        </div>

        {/* Main Content - No Tabs, All in One Page */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* About */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About this activity</h2>
              {tour.short_description && (
                <p className="text-gray-700 leading-relaxed mb-4">{tour.short_description}</p>
              )}
              {tour.long_description && (
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {tour.long_description}
                </p>
              )}
              {!tour.short_description && !tour.long_description && (
                <p className="text-gray-700 leading-relaxed">{tour.description}</p>
              )}
            </div>

            {/* Highlights */}
            {tour.highlights && tour.highlights.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Highlights</h2>
                <div className="grid gap-4">
                  {tour.highlights.map((highlight, idx) => (
                    <div key={idx} className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-2 h-2 rounded-full bg-orange-600 mt-2.5"></div>
                      <span className="text-gray-900 text-base font-semibold leading-relaxed">{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Inclusion/Exclusion */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">What's included</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {tour.included && tour.included.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-2">Included</h3>
                    <div className="space-y-2">
                      {tour.included.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3 rounded-lg hover:bg-gray-50 transition-colors">
                          <div className="flex-shrink-0 mt-0.5">
                            <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                              <Check className="w-3 h-3 text-green-700" />
                            </div>
                          </div>
                          <span className="text-gray-900 text-sm leading-relaxed">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tour.excluded && tour.excluded.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-2">Not included</h3>
                    <div className="space-y-2">
                      {tour.excluded.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-3 rounded-lg hover:bg-gray-50 transition-colors">
                          <div className="flex-shrink-0 mt-0.5">
                            <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center">
                              <X className="w-3 h-3 text-red-700" />
                            </div>
                          </div>
                          <span className="text-gray-600 text-sm leading-relaxed">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Itinerary */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Detailed Itinerary</h2>
              {tour.itinerary && tour.itinerary.length > 0 ? (
                <div className="space-y-6">
                  {tour.itinerary.map((item, idx) => {
                    // Debug logging
                    if (idx === 0) {
                      console.log('🔍 First itinerary item structure:', JSON.stringify(item, null, 2));
                      console.log('🔍 Has image field?', 'image' in item);
                      console.log('🔍 Image value:', item.image);
                    }
                    
                    return (
                    <div key={idx} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-base">
                          {idx + 1}
                        </div>
                        {idx < tour.itinerary!.length - 1 && (
                          <div className="w-0.5 flex-1 bg-orange-200 mt-2 min-h-[60px]" />
                        )}
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="font-semibold text-orange-600 mb-1 text-sm">{item.time}</div>
                        <h3 className="text-gray-900 font-bold text-lg mb-3">{(item as any).activity || item.title}</h3>
                        
                        {/* Featured Image (if exists) */}
                        {(item as any).image && (
                          <div className="mb-4 rounded-xl overflow-hidden">
                            <img
                              src={(item as any).image}
                              alt={item.title}
                              className="w-full h-[512px] object-cover hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          </div>
                        )}
                        
                        <p className="text-gray-700 text-base leading-relaxed">
                          {item.description || 'Experience the beauty and culture of this location with our expert guide who will share fascinating stories and ensure you get the perfect photos.'}
                        </p>
                        {item.activities && item.activities.length > 0 && (
                          <ul className="mt-4 space-y-2">
                            {item.activities.map((activity, actIdx) => (
                              <li key={actIdx} className="text-sm text-gray-600 flex items-start gap-2">
                                <Check className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                                <span className="leading-relaxed">{activity}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">1</div>
                      <div className="w-0.5 flex-1 bg-orange-200 mt-2 min-h-[60px]" />
                    </div>
                    <div className="flex-1 pb-6">
                      <div className="font-semibold text-orange-600 mb-1">8:00 AM - Hotel Pickup</div>
                      <p className="text-gray-900 font-medium mb-3">Pick up from your hotel</p>
                      <div className="rounded-xl overflow-hidden mb-3 shadow-md">
                        <ImageWithFallback
                          src="https://images.unsplash.com/photo-1669545192473-f4d88714fe2f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwaG90ZWwlMjBzdW5zZXQlMjByZXR1cm58ZW58MXx8fHwxNzcyNzkzOTQ3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                          alt="Hotel Pickup"
                          className="w-full h-96 object-cover"
                        />
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        Our friendly driver will pick you up from your hotel lobby. Please be ready 10 minutes before scheduled time.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">2</div>
                      <div className="w-0.5 flex-1 bg-orange-200 mt-2 min-h-[60px]" />
                    </div>
                    <div className="flex-1 pb-6">
                      <div className="font-semibold text-orange-600 mb-1">9:00 AM - First Stop</div>
                      <p className="text-gray-900 font-medium mb-3">Visit the main attraction</p>
                      <div className="rounded-xl overflow-hidden mb-3 shadow-md">
                        <ImageWithFallback
                          src="https://images.unsplash.com/photo-1693649113183-283327208912?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwdGVtcGxlJTIwZW50cmFuY2UlMjBtb3JuaW5nfGVufDF8fHx8MTc3Mjc5Mzk0NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                          alt="Temple Visit"
                          className="w-full h-96 object-cover"
                        />
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        Explore the stunning landscapes and learn about the rich history from your knowledgeable guide.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">3</div>
                      <div className="w-0.5 flex-1 bg-orange-200 mt-2 min-h-[60px]" />
                    </div>
                    <div className="flex-1 pb-6">
                      <div className="font-semibold text-orange-600 mb-1">12:00 PM - Lunch Break</div>
                      <p className="text-gray-900 font-medium mb-3">Enjoy traditional Indonesian cuisine</p>
                      <div className="rounded-xl overflow-hidden mb-3 shadow-md">
                        <ImageWithFallback
                          src="https://images.unsplash.com/photo-1682139710677-cb02f6bc4211?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRvbmVzaWFuJTIwZm9vZCUyMGJ1ZmZldCUyMHJlc3RhdXJhbnR8ZW58MXx8fHwxNzcyNzkzOTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                          alt="Indonesian Lunch"
                          className="w-full h-96 object-cover"
                        />
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        Savor authentic local dishes at a carefully selected restaurant with stunning views.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">4</div>
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-orange-600 mb-1">6:00 PM - Return</div>
                      <p className="text-gray-900 font-medium mb-3">Drop off at your hotel</p>
                      <div className="rounded-xl overflow-hidden mb-3 shadow-md">
                        <ImageWithFallback
                          src="https://images.unsplash.com/photo-1669545192473-f4d88714fe2f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYWxpJTIwaG90ZWwlMjBzdW5zZXQlMjByZXR1cm58ZW58MXx8fHwxNzcyNzkzOTQ3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                          alt="Hotel Return"
                          className="w-full h-96 object-cover"
                        />
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        Relax on the journey back to your hotel, reflecting on an amazing day of adventure.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Important Information */}
            <TourImportantInfo importantInfo={tour.important_info} />

            {/* Fallback hardcoded Important Information - only if no data exists */}
            {(!tour.important_info || tour.important_info.length === 0) && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Important Information</h2>
                
                <div className="space-y-4">
                  {/* Before you book */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3 mb-4">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                          <AlertCircle className="w-5 h-5 text-orange-600" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 text-lg mb-3">Before you book</h3>
                      <div className="space-y-2.5">
                        <div className="flex items-start gap-2.5">
                          <div className="flex-shrink-0 w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                          <span className="text-gray-700 text-sm leading-relaxed">
                            Check weather conditions and dress appropriately for outdoor activities
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <div className="flex-shrink-0 w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                          <span className="text-gray-700 text-sm leading-relaxed">
                            Wheelchair accessible with advance notice
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <div className="flex-shrink-0 w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                          <span className="text-gray-700 text-sm leading-relaxed">
                            Not recommended for pregnant travelers or those with back problems
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <div className="flex-shrink-0 w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                          <span className="text-gray-700 text-sm leading-relaxed">
                            Minimum 2 participants required for group tours
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Before you go */}
                <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5 text-orange-600" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 text-lg mb-3">Before you go</h3>
                      <div className="space-y-2.5">
                        <div className="flex items-start gap-2.5">
                          <div className="flex-shrink-0 w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                          <span className="text-gray-700 text-sm leading-relaxed">
                            Bring sunscreen, hat, and comfortable walking shoes
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <div className="flex-shrink-0 w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                          <span className="text-gray-700 text-sm leading-relaxed">
                            Camera and phone for capturing memories
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <div className="flex-shrink-0 w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                          <span className="text-gray-700 text-sm leading-relaxed">
                            Cash for personal expenses and optional gratuities
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <div className="flex-shrink-0 w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                          <span className="text-gray-700 text-sm leading-relaxed">
                            Arrive at pickup location 10 minutes before scheduled time
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Other things you have to know */}
                <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                        <HelpCircle className="w-5 h-5 text-purple-600" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 text-lg mb-3">Other things you have to know</h3>
                      <div className="space-y-2.5">
                        <div className="flex items-start gap-2.5">
                          <div className="flex-shrink-0 w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                          <span className="text-gray-700 text-sm leading-relaxed">
                            Free cancellation up to 24 hours before the tour starts
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <div className="flex-shrink-0 w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                          <span className="text-gray-700 text-sm leading-relaxed">
                            Tour may be canceled due to extreme weather conditions with full refund
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <div className="flex-shrink-0 w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                          <span className="text-gray-700 text-sm leading-relaxed">
                            Professional photography services available at additional cost
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <div className="flex-shrink-0 w-1 h-1 rounded-full bg-gray-400 mt-2"></div>
                          <span className="text-gray-700 text-sm leading-relaxed">
                            Travel insurance is highly recommended for all participants
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              </div>
            )}

            {/* What We Do Section */}
            <TourWhatWeDo whatWeDo={tour.what_we_do} />

            {/* Languages Offered */}
            <TourLanguages languages={tour.languages} />

            {/* Location & Meeting Point */}
            <TourLocationMeeting locationDetails={tour.location_details} />

            {/* FAQ */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
              <div className="space-y-4">
                {((tour.faqs && tour.faqs.length > 0) ? tour.faqs : faqs).map((faq, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                      className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
                    >
                      <span className="font-semibold text-gray-900 text-left">{faq.question}</span>
                      {expandedFaq === idx ? (
                        <ChevronUp className="w-5 h-5 text-gray-600 flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-600 flex-shrink-0" />
                      )}
                    </button>
                    {expandedFaq === idx && (
                      <div className="px-6 pb-4 text-gray-700 text-sm leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Contact Info */}
              <div className="mt-8">
                <TourContactInfo contactInfo={tour.contact_info} />
              </div>
            </div>

            {/* Reviews */}
            <div>
              <DatabaseReviews 
                reviews={approvedReviews}
                tourRating={displayRating}
                reviewCount={approvedReviews.length}
              />

              {/* Write a Review Form - Modern Minimalist */}
              <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm">
                <h3 className="text-2xl font-semibold text-gray-900 mb-6">Share your experience</h3>
                
                {/* Success Message */}
                {reviewSubmitSuccess && (
                  <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-green-900">Review submitted successfully!</p>
                      <p className="text-xs text-green-700 mt-1">Your review is pending approval and will be published once verified by our team.</p>
                    </div>
                  </div>
                )}

                {/* Error Message */}
                {reviewSubmitError && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                    <X className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-red-900">{reviewSubmitError}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleReviewSubmit} className="space-y-6">
                  {/* Rating */}
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-3">
                      Rate your experience <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="transition hover:scale-110 focus:outline-none"
                          disabled={isSubmittingReview}
                        >
                          <Star 
                            className={`w-10 h-10 ${
                              star <= reviewRating 
                                ? 'fill-gray-900 text-gray-900' 
                                : 'text-gray-300 hover:text-gray-400'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Name, Email, and Country - Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">
                        Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={reviewName}
                        onChange={(e) => setReviewName(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition"
                        placeholder="Your name"
                        required
                        disabled={isSubmittingReview}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        value={reviewEmail}
                        onChange={(e) => setReviewEmail(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition"
                        placeholder="you@example.com"
                        required
                        disabled={isSubmittingReview}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">
                        Country
                      </label>
                      <input
                        type="text"
                        value={reviewCountry}
                        onChange={(e) => setReviewCountry(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition"
                        placeholder="Your country"
                        disabled={isSubmittingReview}
                      />
                    </div>
                  </div>

                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Review title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition"
                      placeholder="Summarize your experience"
                      required
                      disabled={isSubmittingReview}
                    />
                  </div>

                  {/* Comment */}
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Your review <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={6}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition resize-none"
                      placeholder="Share details of your own experience at this place"
                      required
                      disabled={isSubmittingReview}
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Minimum 50 characters (currently: {reviewComment.length})
                    </p>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="w-full bg-gray-900 text-white py-3.5 px-6 rounded-lg hover:bg-gray-800 transition font-medium shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmittingReview ? "Submitting..." : "Submit review"}
                  </button>

                  <p className="text-xs text-gray-500 text-center">
                    Your review will be reviewed by our team before being published
                  </p>
                </form>
              </div>
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            {/* Desktop Sidebar - Airbnb-style Booking Card */}
            <div className="hidden lg:block sticky top-24">
              <div className="border border-gray-300 rounded-xl shadow-xl p-6 bg-white relative overflow-hidden">
                {/* Ribbon Label - Shows selected package's ribbon */}
                {tour.packages && tour.packages.length > 0 && (() => {
                  const currentPackage = tour.packages.find((pkg: any) => pkg.name === selectedPackage);
                  if (currentPackage?.ribbon_label) {
                    return (
                      <div className="absolute top-0 right-0 z-10">
                        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white px-4 py-1.5 text-xs font-bold shadow-lg"
                             style={{
                               clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%, 8px 50%)',
                               paddingLeft: '1.25rem'
                             }}>
                          {currentPackage.ribbon_label}
                        </div>
                        {/* Triangle shadow effect */}
                        <div className="absolute top-0 right-0 w-0 h-0 border-t-[1.75rem] border-t-orange-800 border-l-[8px] border-l-transparent opacity-40"></div>
                      </div>
                    );
                  }
                  return null;
                })()}
                
                {/* Price Header */}
                <div className="mb-6 pb-6 border-b border-gray-200">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs text-gray-500 font-medium">From</span>
                    <span className="text-2xl font-semibold text-gray-900">${getLowestPackagePrice()}</span>
                    <span className="text-gray-600">/ person</span>
                  </div>
                  <div className="flex items-center gap-1 mt-2">
                    <Star className="w-4 h-4 fill-gray-900 text-gray-900" />
                    <span className="font-semibold text-sm">{displayRating}</span>
                    <span className="text-gray-600 text-sm">({approvedReviews.length} reviews)</span>
                  </div>
                </div>

                {/* Date Picker */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-900 mb-3">Select Date</label>
                  <div className="grid grid-cols-4 gap-2">
                    <button
                      onClick={() => {
                        setSelectedDateTab("tomorrow");
                        setShowCalendar(false);
                      }}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium transition ${
                        selectedDateTab === "tomorrow"
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-gray-900'
                      }`}
                    >
                      {formatDateTab(tomorrow)}
                    </button>
                    <button
                      onClick={() => {
                        setSelectedDateTab("day2");
                        setShowCalendar(false);
                      }}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium transition ${
                        selectedDateTab === "day2"
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-gray-900'
                      }`}
                    >
                      {formatDateTab(dayAfterTomorrow)}
                    </button>
                    <button
                      onClick={() => {
                        setSelectedDateTab("day3");
                        setShowCalendar(false);
                      }}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium transition ${
                        selectedDateTab === "day3"
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-gray-900'
                      }`}
                    >
                      {formatDateTab(threeDaysLater)}
                    </button>
                    <button
                      onClick={() => setShowCalendar(!showCalendar)}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium transition flex items-center justify-center gap-1 ${
                        showCalendar
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-gray-900'
                      }`}
                    >
                      <Calendar className="w-3 h-3" />
                      More
                    </button>
                  </div>
                  
                  {/* Calendar Dropdown */}
                  {showCalendar && (
                    <div className="mt-3">
                      <ModernCalendar
                        selectedDate={customDate}
                        onDateSelect={(date) => {
                          setCustomDate(date);
                          setSelectedDateTab("custom");
                          setShowCalendar(false);
                        }}
                        minDate={new Date()}
                      />
                    </div>
                  )}
                </div>

                {/* Package Selection */}
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">Choose Package</h4>
                  <div className="space-y-3">
                    {tour.packages && tour.packages.length > 0 ? (
                      // Use database packages if available
                      tour.packages.map((pkg: any, index: number) => (
                        <DatabasePackageCard
                          key={index}
                          tour={tour}
                          tourPackage={pkg}
                          packageIndex={index}
                          selectedDateTab={selectedDateTab}
                          customDate={customDate}
                          isActive={selectedPackage === pkg.name}
                          onSelect={() => setSelectedPackage(pkg.name)}
                        />
                      ))
                    ) : (
                      // Fall back to hardcoded packages
                      <>
                        <PackageCardSidebar 
                          tour={tour} 
                          packageType="economy" 
                          selectedDateTab={selectedDateTab} 
                          isActive={selectedPackage === 'economy'} 
                          onSelect={() => setSelectedPackage('economy')} 
                        />
                        <PackageCardSidebar 
                          tour={tour} 
                          packageType="standard" 
                          selectedDateTab={selectedDateTab} 
                          isActive={selectedPackage === 'standard'} 
                          onSelect={() => setSelectedPackage('standard')} 
                        />
                        <PackageCardSidebar 
                          tour={tour} 
                          packageType="premium" 
                          selectedDateTab={selectedDateTab} 
                          isActive={selectedPackage === 'premium'} 
                          onSelect={() => setSelectedPackage('premium')} 
                        />
                        <PackageCardSidebar 
                          tour={tour} 
                          packageType="vip" 
                          selectedDateTab={selectedDateTab} 
                          isActive={selectedPackage === 'vip'} 
                          onSelect={() => setSelectedPackage('vip')} 
                        />
                      </>
                    )}
                  </div>
                </div>

                {/* Important Information Section */}
                <div className="pt-6 border-t border-gray-200">
                  <h4 className="text-sm font-semibold text-gray-900 mb-4">Important Information</h4>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-xs text-gray-900">Free cancellation</div>
                        <p className="text-xs text-gray-600">Cancel up to 24 hours in advance for a full refund</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CreditCard className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-xs text-gray-900">Reserve now & pay later</div>
                        <p className="text-xs text-gray-600">Keep your travel plans flexible — book your spot and pay nothing today</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <ShieldCheck className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-xs text-gray-900">Health precautions</div>
                        <p className="text-xs text-gray-600">Special health and safety measures apply</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Smartphone className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-xs text-gray-900">Mobile ticketing</div>
                        <p className="text-xs text-gray-600">Use your phone or print your voucher</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Experiences - Full Width */}
      <div className="bg-gray-50 py-16 mt-16">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header + Compare this tour button */}
          <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Similar experiences</h2>
            <button
              onClick={() => {
                if (isInCompare(tour.id)) removeFromCompare(tour.id);
                else if (!isFull) addToCompare(tour);
              }}
              disabled={!isInCompare(tour.id) && isFull}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                isInCompare(tour.id)
                  ? 'bg-orange-600 text-white border-orange-600'
                  : isFull
                  ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                  : 'border-gray-300 text-gray-600 hover:border-orange-400 hover:text-orange-600'
              }`}
            >
              <GitCompare className="w-4 h-4" />
              {isInCompare(tour.id) ? 'In comparison ✓' : 'Compare this tour'}
            </button>
          </div>

          {relatedTours.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedTours.map((relatedTour) => (
                <TourCard
                  key={relatedTour.id}
                  tour={relatedTour}
                  showCompare
                  liveRating={ratingsMap[relatedTour.id]?.avg ?? null}
                  liveReviewCount={ratingsMap[relatedTour.id]?.count ?? null}
                />
              ))}
            </div>
          ) : (
            <p className="text-gray-600">No similar experiences available at the moment.</p>
          )}

          {/* You might also like */}
          {suggestedTours.length > 0 && (
            <div className="mt-14">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">You might also like</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {suggestedTours.map((t) => (
                  <TourCard
                    key={t.id}
                    tour={t}
                    showCompare
                    liveRating={ratingsMap[t.id]?.avg ?? null}
                    liveReviewCount={ratingsMap[t.id]?.count ?? null}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating compare drawer */}
      <TourCompareDrawer />

      {/* Mobile Sticky Footer */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-200 px-4 py-3 z-50 shadow-2xl overflow-hidden">
        {/* Ribbon Label for Mobile - Shows selected package's ribbon */}
        {tour.packages && tour.packages.length > 0 && (() => {
          const currentPackage = tour.packages.find((pkg: any) => pkg.name === selectedPackage);
          if (currentPackage?.ribbon_label) {
            return (
              <div className="absolute top-0 right-0 z-10">
                <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white px-3 py-1 text-[10px] font-bold shadow-lg"
                     style={{
                       clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%, 6px 50%)',
                       paddingLeft: '1rem'
                     }}>
                  {currentPackage.ribbon_label}
                </div>
                {/* Triangle shadow effect */}
                <div className="absolute top-0 right-0 w-0 h-0 border-t-[1.25rem] border-t-orange-800 border-l-[6px] border-l-transparent opacity-40"></div>
              </div>
            );
          }
          return null;
        })()}
        
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="text-xs text-gray-600">From</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">${getLowestPackagePrice()}</span>
            </div>
            <p className="text-xs text-gray-600">per person</p>
          </div>
          <button 
            onClick={() => setIsDrawerOpen(true)}
            className="bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition font-bold shadow-lg relative"
          >
            Check Availability
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
              4
            </span>
          </button>
        </div>
      </div>

      {/* Full Photo Gallery Modal */}
      {showAllPhotos && (
        <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
          <button
            onClick={() => setShowAllPhotos(false)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition z-10"
          >
            <X className="w-8 h-8" />
          </button>
          
          <button
            onClick={prevImage}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition z-10"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <button
            onClick={nextImage}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white p-3 rounded-full transition z-10"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="w-full h-full flex items-center justify-center p-8">
            <OptimizedImage
              src={galleryImages[selectedImageIndex]}
              alt={`${tour.title} ${selectedImageIndex + 1}`}
              className="max-w-full max-h-full object-contain"
              lazy={false}
              blur={true}
            />
          </div>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-full text-sm">
            {selectedImageIndex + 1} / {galleryImages.length}
          </div>
        </div>
      )}

      <Footer />
      
      {/* Mobile Package Drawer */}
      <MobilePackageDrawer 
        tour={tour}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </div>
  );
}