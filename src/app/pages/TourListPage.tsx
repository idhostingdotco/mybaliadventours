import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { TourCard } from "../components/TourCard";
import { TourCompareDrawer } from "../components/TourCompareDrawer";
import { useState, useEffect, useMemo } from "react";
import {
  SlidersHorizontal, Search, X, ChevronDown,
  GitCompare, ArrowUpDown
} from "lucide-react";
import { fetchTours } from "../../lib/supabase-helper";
import { adaptStaticTours } from "../../lib/tour-adapter";
import { tours as staticTours } from "../data/tours";
import type { Tour } from "../../lib/supabase";
import { projectId, publicAnonKey } from '../../../utils/supabase/info';

const SERVER_URL = `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5`;

// Live ratings map: tourId → { avg, count }
type RatingsMap = Record<string, { avg: number; count: number }>;

// ─── Filter chip ─────────────────────────────────────────────────────────────

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <div className="inline-flex items-center gap-1.5 bg-orange-50 border border-orange-200 text-orange-700 text-xs font-medium px-3 py-1.5 rounded-full">
      {label}
      <button onClick={onRemove} className="hover:text-orange-900 transition-colors">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

// ─── Dropdown ────────────────────────────────────────────────────────────────

function FilterDropdown({
  label, value, options, onChange
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const isActive = value !== options[0];
  return (
    <div className="relative">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
        className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl hover:border-gray-400 transition-colors text-sm font-medium ${
          isActive ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-300 text-gray-700'
        }`}
      >
        {value === options[0] ? label : value}
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full mt-2 left-0 min-w-[180px] bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
          {options.map(opt => (
            <button
              key={opt}
              onClick={(e) => { e.stopPropagation(); onChange(opt); setOpen(false); }}
              className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors ${
                value === opt ? 'font-semibold text-gray-900' : 'text-gray-700'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function TourListPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [ratingsMap, setRatingsMap] = useState<RatingsMap>({});

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");
  const [selectedDuration, setSelectedDuration] = useState("Any Duration");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Any Difficulty");
  const [selectedSort, setSelectedSort] = useState("Recommended");
  const [priceMax, setPriceMax] = useState(1000);
  const [showFilters, setShowFilters] = useState(false);

  const types = ["All Types", "Adventure", "Cultural", "Beach & Water Sports", "Nature & Wildlife", "Wellness & Spa", "Culinary", "Island Hopping"];
  const durations = ["Any Duration", "Half Day (< 5 hrs)", "Full Day (5–10 hrs)", "Multi-Day (> 10 hrs)"];
  const difficulties = ["Any Difficulty", "Easy", "Moderate", "Challenging"];
  const sortOptions = ["Recommended", "Price: Low to High", "Price: High to Low", "Highest Rated", "Most Popular"];

  // ── Data loading ────────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const dbTours = await fetchTours();
        setTours(dbTours.length > 0 ? dbTours : adaptStaticTours(staticTours));
      } catch {
        setTours(adaptStaticTours(staticTours));
      } finally {
        setLoading(false);
      }
    })();

    // Fetch live ratings in parallel (does not block tour rendering)
    fetch(`${SERVER_URL}/tours/ratings`, {
      headers: { Authorization: `Bearer ${publicAnonKey}` },
    })
      .then(r => r.json())
      .then(({ data }) => { if (data) setRatingsMap(data); })
      .catch(err => console.error('Failed to load live ratings:', err));
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const close = () => {};
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  // ── Filtering + sorting ─────────────────────────────────────────────────────
  const getLowestPrice = (tour: Tour): number => {
    if (tour.packages?.length) {
      let lowest = Infinity;
      tour.packages.forEach((pkg: any) => {
        if (pkg.pricing?.adult?.length) {
          pkg.pricing.adult.forEach((tier: any) => { if (tier.price < lowest) lowest = tier.price; });
        } else {
          const p = pkg.adult_price || pkg.price || 0;
          if (p && p < lowest) lowest = p;
        }
      });
      if (lowest !== Infinity) return lowest;
    }
    return tour.price || 0;
  };

  const getDurationHours = (duration: string): number => {
    const lower = duration?.toLowerCase() || '';
    if (lower.includes('day') && (lower.includes('multi') || lower.includes('2') || lower.includes('3'))) return 99;
    const hMatch = lower.match(/(\d+)\s*h/);
    if (hMatch) return parseInt(hMatch[1]);
    if (lower.includes('full') || lower.includes('8') || lower.includes('9') || lower.includes('10')) return 8;
    if (lower.includes('half') || lower.includes('4') || lower.includes('3')) return 4;
    return 6;
  };

  const filteredAndSortedTours = useMemo(() => {
    let result = [...tours];

    // Keyword search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.location?.toLowerCase().includes(q) ||
        t.category?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q)
      );
    }

    // Category
    if (selectedType !== "All Types") {
      result = result.filter(t => {
        const cat = t.category?.toLowerCase() || '';
        const sel = selectedType.toLowerCase();
        if (sel === 'adventure') return cat.includes('adventure') || cat.includes('water');
        if (sel === 'cultural') return cat.includes('cultur');
        if (sel === 'beach & water sports') return cat.includes('beach') || cat.includes('water');
        if (sel === 'nature & wildlife') return cat.includes('nature') || cat.includes('wildlife') || cat.includes('island');
        if (sel === 'wellness & spa') return cat.includes('wellness') || cat.includes('spa');
        if (sel === 'culinary') return cat.includes('culinary') || cat.includes('food');
        if (sel === 'island hopping') return cat.includes('island');
        return cat.includes(sel);
      });
    }

    // Duration
    if (selectedDuration !== "Any Duration") {
      result = result.filter(t => {
        const h = getDurationHours(t.duration || '');
        if (selectedDuration.startsWith("Half")) return h < 5;
        if (selectedDuration.startsWith("Full")) return h >= 5 && h <= 10;
        if (selectedDuration.startsWith("Multi")) return h > 10;
        return true;
      });
    }

    // Difficulty
    if (selectedDifficulty !== "Any Difficulty") {
      result = result.filter(t =>
        t.difficulty_level?.toLowerCase() === selectedDifficulty.toLowerCase()
      );
    }

    // Price
    result = result.filter(t => getLowestPrice(t) <= priceMax);

    // Sort
    switch (selectedSort) {
      case "Price: Low to High":
        result.sort((a, b) => getLowestPrice(a) - getLowestPrice(b));
        break;
      case "Price: High to Low":
        result.sort((a, b) => getLowestPrice(b) - getLowestPrice(a));
        break;
      case "Highest Rated":
        result.sort((a, b) => {
          const ra = ratingsMap[a.id]?.avg || a.rating || 0;
          const rb = ratingsMap[b.id]?.avg || b.rating || 0;
          return rb - ra;
        });
        break;
      case "Most Popular":
        result.sort((a, b) => (b.review_count || 0) - (a.review_count || 0));
        break;
      default:
        // Recommended: featured first, then by rating
        result.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          const ra = ratingsMap[a.id]?.avg || a.rating || 0;
          const rb = ratingsMap[b.id]?.avg || b.rating || 0;
          return rb - ra;
        });
    }

    return result;
  }, [tours, searchQuery, selectedType, selectedDuration, selectedDifficulty, selectedSort, priceMax, ratingsMap]);

  // ── Grouped display (when no filters active) ──────────────────────────────
  const isFiltering =
    searchQuery.trim() !== '' ||
    selectedType !== 'All Types' ||
    selectedDuration !== 'Any Duration' ||
    selectedDifficulty !== 'Any Difficulty' ||
    priceMax < 1000;

  const groupedTours = useMemo(() => {
    if (isFiltering) return null;
    return {
      adventure: tours.filter(t => ['Adventure', 'Water Sports'].some(c => t.category?.includes(c))),
      cultural: tours.filter(t => ['Cultural', 'Culinary'].some(c => t.category?.includes(c))),
      nature: tours.filter(t => ['Nature', 'Beach', 'Island Hopping'].some(c => t.category?.includes(c))),
      wellness: tours.filter(t => t.category?.includes('Wellness') || t.category?.includes('Spa')),
    };
  }, [tours, isFiltering]);

  // Active filter chips
  const activeFilters: { label: string; clear: () => void }[] = [];
  if (searchQuery.trim()) activeFilters.push({ label: `"${searchQuery}"`, clear: () => setSearchQuery('') });
  if (selectedType !== 'All Types') activeFilters.push({ label: selectedType, clear: () => setSelectedType('All Types') });
  if (selectedDuration !== 'Any Duration') activeFilters.push({ label: selectedDuration.split(' (')[0], clear: () => setSelectedDuration('Any Duration') });
  if (selectedDifficulty !== 'Any Difficulty') activeFilters.push({ label: selectedDifficulty, clear: () => setSelectedDifficulty('Any Difficulty') });
  if (priceMax < 1000) activeFilters.push({ label: `Under $${priceMax}`, clear: () => setPriceMax(1000) });

  const clearAll = () => {
    setSearchQuery('');
    setSelectedType('All Types');
    setSelectedDuration('Any Duration');
    setSelectedDifficulty('Any Difficulty');
    setSelectedSort('Recommended');
    setPriceMax(1000);
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* ── Sticky filter bar ──────────────────────────────────────────────── */}
      <div className="border-b border-gray-200 sticky top-20 bg-white z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3 flex-wrap">

            {/* Search */}
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search tours, locations…"
                className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Dropdowns */}
            <FilterDropdown label="Type" value={selectedType} options={types} onChange={setSelectedType} />
            <FilterDropdown label="Duration" value={selectedDuration} options={durations} onChange={setSelectedDuration} />
            <FilterDropdown label="Difficulty" value={selectedDifficulty} options={difficulties} onChange={setSelectedDifficulty} />

            {/* Sort */}
            <FilterDropdown label="Sort" value={selectedSort} options={sortOptions} onChange={setSelectedSort} />

            {/* More Filters */}
            <button
              onClick={() => setShowFilters(f => !f)}
              className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm font-medium transition-colors ${
                showFilters || priceMax < 1000
                  ? 'border-orange-500 bg-orange-50 text-orange-700'
                  : 'border-gray-300 text-gray-700 hover:border-gray-400'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Price</span>
            </button>

            {/* Result count */}
            {isFiltering && (
              <span className="text-sm text-gray-500 ml-auto">
                {filteredAndSortedTours.length} result{filteredAndSortedTours.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* Price slider panel */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Max Price: <span className="text-orange-600 font-bold">${priceMax}</span>
              </label>
              <input
                type="range"
                min={50}
                max={1000}
                step={25}
                value={priceMax}
                onChange={e => setPriceMax(parseInt(e.target.value))}
                className="w-full max-w-xs accent-orange-600"
              />
              <div className="flex items-center justify-between text-xs text-gray-500 max-w-xs mt-1">
                <span>$50</span><span>$1,000+</span>
              </div>
            </div>
          )}

          {/* Active filter chips */}
          {activeFilters.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap mt-3">
              {activeFilters.map((f, i) => (
                <FilterChip key={i} label={f.label} onRemove={f.clear} />
              ))}
              <button
                onClick={clearAll}
                className="text-xs text-gray-500 hover:text-gray-700 underline transition-colors ml-1"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Content ─────────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex flex-col items-center">
          <div className="w-14 h-14 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-gray-500">Loading tours…</p>
        </div>
      ) : isFiltering ? (
        // ── Flat filtered results ────────────────────────────────────────────
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {filteredAndSortedTours.length === 0 ? (
            <div className="text-center py-24">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No tours found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your filters or search terms</p>
              <button
                onClick={clearAll}
                className="px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition font-medium"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  {filteredAndSortedTours.length} tour{filteredAndSortedTours.length !== 1 ? 's' : ''} found
                </h2>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <ArrowUpDown className="w-4 h-4" />
                  <span>{selectedSort}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredAndSortedTours.map(tour => (
                  <TourCard
                    key={tour.id}
                    tour={tour}
                    showCompare
                    liveRating={ratingsMap[tour.id]?.avg ?? null}
                    liveReviewCount={ratingsMap[tour.id]?.count ?? null}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        // ── Grouped default view ─────────────────────────────────────────────
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
          {groupedTours!.adventure.length > 0 && (
            <Section title="Get outside" tours={groupedTours!.adventure} ratingsMap={ratingsMap} />
          )}
          {groupedTours!.cultural.length > 0 && (
            <Section title="Local culture and history" tours={groupedTours!.cultural} ratingsMap={ratingsMap} />
          )}
          {groupedTours!.nature.length > 0 && (
            <Section title="Nature and wildlife" tours={groupedTours!.nature} ratingsMap={ratingsMap} />
          )}
          {groupedTours!.wellness.length > 0 && (
            <Section title="Wellness and relaxation" tours={groupedTours!.wellness} ratingsMap={ratingsMap} />
          )}
          {/* Catch-all for tours not in any group */}
          {(() => {
            const grouped = [
              ...groupedTours!.adventure,
              ...groupedTours!.cultural,
              ...groupedTours!.nature,
              ...groupedTours!.wellness,
            ].map(t => t.id);
            const ungrouped = tours.filter(t => !grouped.includes(t.id));
            return ungrouped.length > 0
              ? <Section title="All tours" tours={ungrouped} ratingsMap={ratingsMap} />
              : null;
          })()}

          {tours.length === 0 && (
            <div className="text-center py-24">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No tours available yet</h3>
              <p className="text-gray-500">Check back soon for exciting Bali adventures!</p>
            </div>
          )}
        </div>
      )}

      {/* Compare tip when tours are loaded */}
      {!loading && tours.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
          <div className="flex items-center gap-2 text-xs text-gray-400 justify-center">
            <GitCompare className="w-3.5 h-3.5" />
            <span>Tip: Click <strong>Compare</strong> on any tour card to compare up to 3 tours side-by-side</span>
          </div>
        </div>
      )}

      {/* Compare drawer floats above footer */}
      <TourCompareDrawer />

      <Footer />
    </div>
  );
}

// ─── Section subcomponent ─────────────────────────────────────────────────────

function Section({ title, tours, ratingsMap }: { title: string; tours: Tour[]; ratingsMap: RatingsMap }) {
  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-900 mb-6">{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {tours.slice(0, 8).map(tour => (
          <TourCard
            key={tour.id}
            tour={tour}
            showCompare
            liveRating={ratingsMap[tour.id]?.avg ?? null}
            liveReviewCount={ratingsMap[tour.id]?.count ?? null}
          />
        ))}
      </div>
    </div>
  );
}