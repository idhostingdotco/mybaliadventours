import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { TourCard } from "../components/TourCard";
import { useState, useEffect, useRef, useCallback } from "react";
import { Search, MapPin, Calendar, CheckCircle, Shield, Headphones, Award, Star, ChevronLeft, ChevronRight, Clock, ArrowRight, Flame, TrendingUp, BookOpen, Users } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { fetchTours } from "../../lib/supabase-helper";
import { adaptStaticTours } from "../../lib/tour-adapter";
import { tours as staticTours } from "../data/tours";
import type { Tour } from "../../lib/supabase";
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { useSiteSettings } from "../../contexts/SiteSettingsContext";
import { supabase } from "../../lib/supabase";
import { Link, useNavigate } from "react-router";

const SERVER_URL = `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5`;

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featured_image: string;
  published_at: string;
  blog_category_junction?: Array<{ blog_categories: { name: string } }>;
}

// ─── Blog Slider ─────────────────────────────────────────────────────────────
function BlogSlider({ posts }: { posts: BlogPost[] }) {
  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const total = posts.length;
  const visibleCount = Math.min(3, total);

  const go = useCallback((dir: 1 | -1) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrent(c => (c + dir + total) % total);
    setTimeout(() => setIsAnimating(false), 400);
  }, [isAnimating, total]);

  useEffect(() => {
    if (total < 2) return;
    timerRef.current = setTimeout(() => go(1), 5000);
    return () => clearTimeout(timerRef.current);
  }, [current, go, total]);

  if (!posts.length) return null;

  const getVisible = () => {
    const items = [];
    for (let i = 0; i < visibleCount; i++) items.push(posts[(current + i) % total]);
    return items;
  };

  return (
    <div className="relative">
      {/* Slide grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        style={{ transition: "opacity 0.4s", opacity: isAnimating ? 0.5 : 1 }}>
        {getVisible().map((post) => {
          const category = post.blog_category_junction?.[0]?.blog_categories?.name;
          const dateStr = post.published_at ? new Date(post.published_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";
          return (
            <Link key={post.id} to={`/blog/${post.slug}`}
              className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="relative h-52 overflow-hidden bg-gray-100">
                {post.featured_image && (
                  <ImageWithFallback src={post.featured_image} alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                )}
                {category && (
                  <span className="absolute top-3 left-3 bg-orange-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    {category}
                  </span>
                )}
              </div>
              <div className="p-5">
                {dateStr && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
                    <Clock className="w-3.5 h-3.5" />{dateStr}
                  </div>
                )}
                <h3 className="font-bold text-gray-900 text-lg leading-snug mb-2 line-clamp-2 group-hover:text-orange-600 transition-colors">{post.title}</h3>
                {post.excerpt && <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">{post.excerpt}</p>}
                <div className="mt-4 flex items-center gap-1 text-orange-600 text-sm font-semibold">
                  Read More <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Controls */}
      {total > visibleCount && (
        <div className="flex items-center justify-center gap-4 mt-8">
          <button onClick={() => go(-1)}
            className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:border-orange-500 hover:text-orange-600 transition-colors bg-white shadow-sm">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-2">
            {Array.from({ length: total }).map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)}
                className={`h-2 rounded-full transition-all duration-300 ${i === current ? "w-6 bg-orange-600" : "w-2 bg-gray-300"}`} />
            ))}
          </div>
          <button onClick={() => go(1)}
            className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:border-orange-500 hover:text-orange-600 transition-colors bg-white shadow-sm">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [ratingsMap, setRatingsMap] = useState<Record<string, { avg: number; count: number }>>({});
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocation, setSearchLocation] = useState("all");
  const [searchDate, setSearchDate] = useState("");
  const { settings } = useSiteSettings();
  const navigate = useNavigate();

  useEffect(() => {
    loadTours();
    loadBlogs();
    fetch(`${SERVER_URL}/tours/ratings`, { headers: { Authorization: `Bearer ${publicAnonKey}` } })
      .then(r => r.json())
      .then(({ data }) => { if (data) setRatingsMap(data); })
      .catch(err => console.error("Failed to load live ratings:", err));
  }, []);

  const loadTours = async () => {
    try {
      const dbTours = await fetchTours();
      if (dbTours.length > 0) { setTours(dbTours); }
      else { setTours(adaptStaticTours(staticTours)); }
    } catch { setTours(adaptStaticTours(staticTours)); }
    finally { setLoading(false); }
  };

  const loadBlogs = async () => {
    try {
      const { data } = await supabase
        .from("blogs")
        .select("id, title, slug, excerpt, featured_image, published_at, blog_category_junction(blog_categories(name))")
        .eq("status", "published")
        .lte("published_at", new Date().toISOString())
        .order("published_at", { ascending: false })
        .limit(5);
      if (data) setBlogs(data as BlogPost[]);
    } catch (err) { console.error("Failed to load blogs:", err); }
  };

  const featuredTours = settings.featuredTourIds?.length > 0
    ? tours.filter(t => settings.featuredTourIds.includes(t.id))
    : tours.filter(t => t.featured);
  const topRatedTours = [...tours].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 8);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (searchLocation !== "all") params.set("location", searchLocation);
    if (searchDate) params.set("date", searchDate);
    navigate(`/tour${params.toString() ? "?" + params.toString() : ""}`);
  };

  const heroImage = settings.heroImageUrl || "https://images.unsplash.com/photo-1673898203437-59dd1a88bbe1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920";
  const heroTitle = settings.heroTitle || "Discover Bali's Best Experiences";
  const heroSubtitle = settings.heroSubtitle || "Book authentic tours and activities with expert local guides";
  const siteName = settings.siteName || "Bali Adventours";

  const whyFeatures = [
    { icon: CheckCircle, title: "Best Price Guarantee", desc: "We match or beat any comparable tour price. No hidden fees, ever.", color: "bg-orange-50 text-orange-600" },
    { icon: Shield, title: "Safe & Secure", desc: "All guides are licensed, insured, and safety-trained professionals.", color: "bg-orange-50 text-orange-600" },
    { icon: Headphones, title: "24/7 Support", desc: "Our team is always on hand to help you before, during, and after.", color: "bg-orange-50 text-orange-600" },
    { icon: Award, title: "Expert Local Guides", desc: "Authentic experiences led by passionate Balinese locals.", color: "bg-orange-50 text-orange-600" },
    { icon: Star, title: "Top-Rated Platform", desc: "Over 50,000 happy travelers and 4.9★ average review score.", color: "bg-orange-50 text-orange-600" },
    { icon: Users, title: "Small Group Tours", desc: "Intimate groups ensure personal attention and better experiences.", color: "bg-orange-50 text-orange-600" },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* ════════════════════════════════════════
          HERO SECTION
      ════════════════════════════════════════ */}
      <section className="relative h-[680px] lg:h-[760px] flex flex-col items-center justify-center overflow-hidden">
        {/* BG image */}
        <div className="absolute inset-0">
          <ImageWithFallback src={heroImage} alt="Bali" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/45 to-black/65" />
        </div>

        <div className="relative z-10 w-full max-w-5xl mx-auto px-4 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/30 text-white px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Flame className="w-4 h-4 text-orange-400" />
            Over 500 tours across Bali
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-5 leading-tight tracking-tight drop-shadow-md">
            {heroTitle.includes("\n")
              ? heroTitle.split("\n").map((line, i) => <span key={i}>{line}{i < heroTitle.split("\n").length - 1 && <br />}</span>)
              : heroTitle}
          </h1>
          <p className="text-lg md:text-xl text-white/85 mb-10 max-w-2xl mx-auto font-light">
            {heroSubtitle}
          </p>

          {/* ── SEARCH FORM ── */}
          <form onSubmit={handleSearch} className="max-w-4xl mx-auto">

            {/* ── MOBILE: stacked card ── */}
            <div className="md:hidden bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl shadow-black/40 overflow-hidden">
              {/* Search input */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
                <Search className="w-5 h-5 text-orange-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Explore</p>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Tours, activities..."
                    className="w-full outline-none bg-transparent text-gray-900 text-sm placeholder:text-gray-400 font-medium"
                  />
                </div>
              </div>
              {/* Location + Date side by side */}
              <div className="grid grid-cols-2 border-b border-gray-100">
                <div className="flex items-center gap-2.5 px-5 py-4 border-r border-gray-100">
                  <MapPin className="w-4 h-4 text-orange-500 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Location</p>
                    <select
                      value={searchLocation}
                      onChange={e => setSearchLocation(e.target.value)}
                      className="w-full outline-none bg-transparent text-gray-900 text-sm font-medium cursor-pointer"
                    >
                      <option value="all">All Bali</option>
                      <option value="ubud">Ubud</option>
                      <option value="seminyak">Seminyak</option>
                      <option value="nusa-penida">Nusa Penida</option>
                      <option value="tanah-lot">Tanah Lot</option>
                      <option value="kuta">Kuta</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 px-5 py-4">
                  <Calendar className="w-4 h-4 text-orange-500 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Date</p>
                    <input
                      type="date"
                      value={searchDate}
                      onChange={e => setSearchDate(e.target.value)}
                      className="w-full outline-none bg-transparent text-gray-900 text-sm font-medium cursor-pointer"
                    />
                  </div>
                </div>
              </div>
              {/* Search button */}
              <div className="p-3">
                <button type="submit"
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-orange-600/30 transition-all active:scale-[0.98]">
                  <Search className="w-5 h-5" />
                  Search Tours
                </button>
              </div>
            </div>

            {/* ── DESKTOP: pill ── */}
            <div className="hidden md:flex items-center bg-white/95 backdrop-blur-md rounded-full shadow-2xl shadow-black/40 p-2">
              {/* Keyword */}
              <div className="flex-1 flex items-center gap-3 px-5 py-3 rounded-full hover:bg-gray-100/80 transition-colors cursor-text">
                <Search className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <div className="min-w-0 text-left">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Explore</p>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Tours, activities..."
                    className="w-full outline-none bg-transparent text-gray-900 text-sm placeholder:text-gray-400 font-medium leading-none"
                  />
                </div>
              </div>
              <div className="w-px h-8 bg-gray-200 flex-shrink-0" />
              {/* Location */}
              <div className="flex-1 flex items-center gap-3 px-5 py-3 rounded-full hover:bg-gray-100/80 transition-colors">
                <MapPin className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <div className="min-w-0 text-left">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Location</p>
                  <select
                    value={searchLocation}
                    onChange={e => setSearchLocation(e.target.value)}
                    className="w-full outline-none bg-transparent text-gray-900 text-sm font-medium cursor-pointer leading-none"
                  >
                    <option value="all">All Bali</option>
                    <option value="ubud">Ubud</option>
                    <option value="seminyak">Seminyak</option>
                    <option value="nusa-penida">Nusa Penida</option>
                    <option value="tanah-lot">Tanah Lot</option>
                    <option value="kuta">Kuta</option>
                  </select>
                </div>
              </div>
              <div className="w-px h-8 bg-gray-200 flex-shrink-0" />
              {/* Date */}
              <div className="flex-1 flex items-center gap-3 px-5 py-3 rounded-full hover:bg-gray-100/80 transition-colors">
                <Calendar className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <div className="min-w-0 text-left">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Date</p>
                  <input
                    type="date"
                    value={searchDate}
                    onChange={e => setSearchDate(e.target.value)}
                    className="w-full outline-none bg-transparent text-gray-900 text-sm font-medium cursor-pointer leading-none"
                  />
                </div>
              </div>
              {/* Circle search button */}
              <button type="submit"
                className="flex-shrink-0 w-14 h-14 rounded-full bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center shadow-lg shadow-orange-600/40 hover:shadow-orange-600/60 hover:scale-105 transition-all duration-200 ml-1">
                <Search className="w-5 h-5" />
              </button>
            </div>

            {/* Quick tags */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              <span className="text-white/60 text-xs">Popular:</span>
              {["Cultural Tour", "Adventure", "Beach & Water", "Temple Visit", "Cooking Class"].map(tag => (
                <button key={tag} type="button"
                  onClick={() => setSearchQuery(tag)}
                  className="text-xs text-white/80 hover:text-white bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 backdrop-blur-sm px-3 py-1 rounded-full transition-all">
                  {tag}
                </button>
              ))}
            </div>
          </form>
        </div>

        {/* Stats bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-black/40 backdrop-blur-sm border-t border-white/10">
          <div className="max-w-4xl mx-auto px-4 py-3 grid grid-cols-3 gap-4">
            {[["50K+", "Happy Travelers"], ["500+", "Tour Options"], ["4.9★", "Avg. Rating"]].map(([num, label]) => (
              <div key={label} className="text-center">
                <p className="text-white font-bold text-lg leading-tight">{num}</p>
                <p className="text-white/70 text-xs">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          FEATURED TOURS — keep existing design
      ════════════════════════════════════════ */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Flame className="w-5 h-5 text-orange-600" />
                <span className="text-sm font-semibold text-orange-600 uppercase tracking-wide">Handpicked for You</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Featured Tours</h2>
              <p className="text-gray-500 mt-1">Curated experiences our guests love most</p>
            </div>
            <Link to="/tour" className="hidden sm:flex items-center gap-1.5 text-orange-600 hover:text-orange-700 font-semibold text-sm">
              View All Tours <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1,2,3,4].map(i => <div key={i} className="h-72 bg-gray-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {(featuredTours.length > 0 ? featuredTours : tours).slice(0, 4).map(tour => (
                <TourCard key={tour.id} tour={tour}
                  liveRating={ratingsMap[tour.id]?.avg ?? null}
                  liveReviewCount={ratingsMap[tour.id]?.count ?? null} />
              ))}
            </div>
          )}
          <div className="sm:hidden text-center mt-6">
            <Link to="/tour" className="inline-flex items-center gap-1.5 text-orange-600 font-semibold">View All Tours <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          TOP RATED TOURS — keep existing design
      ════════════════════════════════════════ */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <div className="flex items-center justify-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-orange-600" />
              <span className="text-sm font-semibold text-orange-600 uppercase tracking-wide">Most Popular</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Top Rated Tours</h2>
            <p className="text-gray-500 mt-1">Ranked by traveler reviews and booking popularity</p>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1,2,3,4].map(i => <div key={i} className="h-72 bg-gray-200 rounded-2xl animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {topRatedTours.map(tour => (
                <TourCard key={tour.id} tour={tour}
                  liveRating={ratingsMap[tour.id]?.avg ?? null}
                  liveReviewCount={ratingsMap[tour.id]?.count ?? null} />
              ))}
            </div>
          )}
          <div className="text-center mt-10">
            <Link to="/tour" className="inline-flex items-center gap-2 bg-orange-600 text-white px-8 py-3.5 rounded-xl hover:bg-orange-700 transition-all font-semibold shadow-lg shadow-orange-600/20 hover:shadow-orange-600/30">
              Discover All Tours <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          BLOG SECTION — slider
      ════════════════════════════════════════ */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-5 h-5 text-orange-600" />
                <span className="text-sm font-semibold text-orange-600 uppercase tracking-wide">Travel Inspiration</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Latest Articles</h2>
              <p className="text-gray-500 mt-1">Stories, tips, and guides from our Bali experts</p>
            </div>
            <Link to="/blog" className="hidden sm:flex items-center gap-1.5 text-orange-600 hover:text-orange-700 font-semibold text-sm">
              All Articles <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {blogs.length > 0 ? (
            <BlogSlider posts={blogs} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { title: "Top 10 Temples to Visit in Bali", cat: "Culture", excerpt: "From the iconic Tanah Lot to the serene Pura Besakih, discover Bali's most sacred temples.", img: "https://images.unsplash.com/photo-1615804608072-29d3d68d6fa1?w=600&h=400&fit=crop" },
                { title: "Bali on a Budget: Complete Travel Guide", cat: "Tips", excerpt: "Everything you need to know to enjoy Bali without breaking the bank.", img: "https://images.unsplash.com/photo-1608335715837-1994a535d5c3?w=600&h=400&fit=crop" },
                { title: "Best Surf Spots for Beginners", cat: "Adventure", excerpt: "Catch your first wave at one of these beginner-friendly beaches across Bali.", img: "https://images.unsplash.com/photo-1749055489301-32bcc3eecdda?w=600&h=400&fit=crop" },
              ].map((post, i) => (
                <Link key={i} to="/blog" className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                  <div className="relative h-52 overflow-hidden bg-gray-100">
                    <ImageWithFallback src={post.img} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <span className="absolute top-3 left-3 bg-orange-600 text-white text-xs font-semibold px-3 py-1 rounded-full">{post.cat}</span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-gray-900 text-lg leading-snug mb-2 group-hover:text-orange-600 transition-colors">{post.title}</h3>
                    <p className="text-sm text-gray-500 line-clamp-2">{post.excerpt}</p>
                    <div className="mt-4 flex items-center gap-1 text-orange-600 text-sm font-semibold">Read More <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <div className="sm:hidden text-center mt-6">
            <Link to="/blog" className="inline-flex items-center gap-1.5 text-orange-600 font-semibold">All Articles <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          WHY CHOOSE BALI ADVENTOURS
      ════════════════════════════════════════ */}
      <section className="py-20 px-4 relative overflow-hidden bg-gray-950">
        {/* BG pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-600/5 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-orange-600/20 border border-orange-500/30 text-orange-400 px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
              <Award className="w-4 h-4" />
              Why We're Different
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
              Why Choose <span className="text-orange-500">{siteName}</span>?
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              We've spent 15 years perfecting the art of Bali travel — so every detail of your trip is exceptional.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {whyFeatures.map(({ icon: Icon, title, desc, color }, i) => (
              <div key={i} className="group bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-orange-500/30 transition-all duration-300">
                <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          CTA — READY TO START YOUR ADVENTURE
      ═══════════════════════════════════════ */}
      <section className="py-0 relative overflow-hidden">
        <div className="relative h-[420px] flex items-center">
          {/* Background */}
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1749055489301-32bcc3eecdda?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920"
            alt="Bali adventure"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-orange-900/90 via-orange-800/80 to-orange-700/60" />

          <div className="relative z-10 max-w-3xl mx-auto px-4 text-center w-full">
            <div className="inline-flex items-center gap-2 bg-white/20 border border-white/30 text-white px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
              <Flame className="w-4 h-4" />
              Start Planning Today
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
              Ready to Start Your<br />Bali Adventure?
            </h2>
            <p className="text-lg text-orange-100 mb-8 max-w-xl mx-auto">
              Join over 50,000 happy travelers. Book your perfect tour today and create memories that last a lifetime.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/tour"
                className="bg-white text-orange-700 px-8 py-4 rounded-xl font-bold text-base hover:bg-orange-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5">
                Browse All Tours
              </Link>
              <Link to="/contact"
                className="bg-transparent border-2 border-white/60 text-white px-8 py-4 rounded-xl font-bold text-base hover:bg-white/15 hover:border-white transition-all backdrop-blur-sm">
                Talk to an Expert
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}