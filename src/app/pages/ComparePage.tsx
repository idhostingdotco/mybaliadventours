import { Link } from 'react-router';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { useCompare } from '../../contexts/CompareContext';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import {
  Star, Clock, Users, MapPin, Check, X as XIcon,
  GitCompare, ArrowLeft, ExternalLink
} from 'lucide-react';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getLowestPrice(tour: any): number {
  if (tour.packages?.length > 0) {
    let lowest = Infinity;
    tour.packages.forEach((pkg: any) => {
      if (pkg.pricing?.adult?.length > 0) {
        pkg.pricing.adult.forEach((tier: any) => {
          if (tier.price < lowest) lowest = tier.price;
        });
      } else {
        const p = pkg.adult_price || pkg.price || 0;
        if (p && p < lowest) lowest = p;
      }
    });
    if (lowest !== Infinity) return lowest;
  }
  return tour.price || 0;
}

function CheckIcon({ ok }: { ok: boolean }) {
  return ok ? (
    <Check className="w-5 h-5 text-green-600 mx-auto" />
  ) : (
    <XIcon className="w-5 h-5 text-gray-300 mx-auto" />
  );
}

// ─── Row components ───────────────────────────────────────────────────────────

function HeaderRow({ tours, onRemove }: { tours: any[]; onRemove: (id: string) => void }) {
  return (
    <div className="grid gap-px" style={{ gridTemplateColumns: `200px repeat(${tours.length}, 1fr)` }}>
      {/* Label col */}
      <div className="bg-gray-50 p-4" />
      {tours.map(tour => (
        <div key={tour.id} className="bg-white p-4 text-center relative group">
          <button
            onClick={() => onRemove(tour.id)}
            className="absolute top-2 right-2 p-1 rounded-full bg-gray-100 text-gray-400 hover:bg-red-100 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
          >
            <XIcon className="w-3.5 h-3.5" />
          </button>
          <div className="w-full aspect-video rounded-xl overflow-hidden mb-3">
            <ImageWithFallback
              src={tour.image}
              alt={tour.title}
              className="w-full h-full object-cover"
            />
          </div>
          <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-1">{tour.title}</h3>
          <p className="text-xs text-gray-500 flex items-center justify-center gap-1 mb-3">
            <MapPin className="w-3 h-3" />{tour.location}
          </p>
          <Link
            to={`/tour/${tour.slug || tour.id}`}
            className="inline-block w-full bg-orange-600 text-white text-xs font-semibold py-2 px-3 rounded-lg hover:bg-orange-700 transition-colors"
          >
            Book Now
          </Link>
        </div>
      ))}
    </div>
  );
}

interface SectionRowProps {
  label: string;
  tours: any[];
  render: (tour: any) => React.ReactNode;
  isAlt?: boolean;
}
function SectionRow({ label, tours, render, isAlt }: SectionRowProps) {
  return (
    <div
      className="grid gap-px"
      style={{ gridTemplateColumns: `200px repeat(${tours.length}, 1fr)` }}
    >
      <div className={`${isAlt ? 'bg-gray-50' : 'bg-white'} p-4 flex items-center`}>
        <span className="text-sm font-semibold text-gray-700">{label}</span>
      </div>
      {tours.map(tour => (
        <div
          key={tour.id}
          className={`${isAlt ? 'bg-gray-50' : 'bg-white'} p-4 text-center text-sm text-gray-700`}
        >
          {render(tour)}
        </div>
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ComparePage() {
  const { compareList, removeFromCompare, clearCompare } = useCompare();

  if (compareList.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-3xl mx-auto px-4 py-24 text-center">
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <GitCompare className="w-10 h-10 text-orange-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">No tours to compare</h1>
          <p className="text-gray-500 mb-8 text-lg">
            Browse tours and click <strong>Compare</strong> on any tour card to add it here. You can compare up to 3 tours side-by-side.
          </p>
          <Link
            to="/tour"
            className="inline-flex items-center gap-2 bg-orange-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-orange-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Browse Tours
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  // ── Comparison data ────────────────────────────────────────────────────────

  const tours = compareList;

  const difficultyEmoji: Record<string, string> = {
    easy: '🟢 Easy',
    moderate: '🟡 Moderate',
    challenging: '🔴 Challenging',
    hard: '🔴 Hard',
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                <Link to="/tour" className="hover:text-orange-600 transition-colors">Tours</Link>
                <span>/</span>
                <span>Compare</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <GitCompare className="w-6 h-6 text-orange-600" />
                Tour Comparison
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/tour"
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Add more tours
              </Link>
              <button
                onClick={clearCompare}
                className="text-sm text-red-500 hover:text-red-700 underline transition-colors"
              >
                Clear all
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Comparison table ─────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden overflow-x-auto">
          <div className="min-w-[600px]">

            {/* Tour cards header */}
            <HeaderRow tours={tours} onRemove={removeFromCompare} />

            {/* Divider */}
            <div className="h-2 bg-gray-100" />

            {/* ── Pricing ─────────────────────────────────────────────── */}
            <div className="px-4 py-2 bg-orange-600">
              <p className="text-xs font-bold text-white uppercase tracking-wider">Pricing</p>
            </div>

            <SectionRow
              label="Starting From"
              tours={tours}
              render={t => (
                <div>
                  <span className="text-xl font-bold text-gray-900">${getLowestPrice(t)}</span>
                  <span className="text-gray-500 text-xs">/person</span>
                </div>
              )}
            />
            <SectionRow
              isAlt
              label="Packages Available"
              tours={tours}
              render={t => t.packages?.length > 0
                ? <span className="text-green-700 font-medium">{t.packages.length} package{t.packages.length > 1 ? 's' : ''}</span>
                : <span className="text-gray-400">—</span>
              }
            />

            {/* ── Key info ─────────────────────────────────────────────── */}
            <div className="h-2 bg-gray-100" />
            <div className="px-4 py-2 bg-orange-600">
              <p className="text-xs font-bold text-white uppercase tracking-wider">Key Info</p>
            </div>

            <SectionRow
              label="Duration"
              tours={tours}
              render={t => (
                <div className="flex items-center justify-center gap-1">
                  <Clock className="w-4 h-4 text-gray-400" />
                  {t.duration || '—'}
                </div>
              )}
            />
            <SectionRow
              isAlt
              label="Rating"
              tours={tours}
              render={t => {
                const r = t.rating || 0;
                return (
                  <div className="flex items-center justify-center gap-1">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="font-semibold">{r.toFixed(1)}</span>
                    <span className="text-gray-400 text-xs">({t.review_count || 0})</span>
                  </div>
                );
              }}
            />
            <SectionRow
              label="Group Size"
              tours={tours}
              render={t => (
                <div className="flex items-center justify-center gap-1">
                  <Users className="w-4 h-4 text-gray-400" />
                  {t.group_size || (t.max_participants ? `Up to ${t.max_participants}` : '—')}
                </div>
              )}
            />
            <SectionRow
              isAlt
              label="Difficulty"
              tours={tours}
              render={t => t.difficulty_level
                ? difficultyEmoji[t.difficulty_level.toLowerCase()] || t.difficulty_level
                : '—'
              }
            />
            <SectionRow
              label="Category"
              tours={tours}
              render={t => (
                <span className="inline-block bg-orange-100 text-orange-700 text-xs font-medium px-2 py-1 rounded-full">
                  {t.category}
                </span>
              )}
            />

            {/* ── Highlights ───────────────────────────────────────────── */}
            <div className="h-2 bg-gray-100" />
            <div className="px-4 py-2 bg-orange-600">
              <p className="text-xs font-bold text-white uppercase tracking-wider">Highlights</p>
            </div>

            <div
              className="grid gap-px"
              style={{ gridTemplateColumns: `200px repeat(${tours.length}, 1fr)` }}
            >
              <div className="bg-white p-4 flex items-start">
                <span className="text-sm font-semibold text-gray-700">What's included</span>
              </div>
              {tours.map(tour => (
                <div key={tour.id} className="bg-white p-4">
                  {tour.highlights && tour.highlights.length > 0 ? (
                    <ul className="space-y-1.5">
                      {tour.highlights.slice(0, 5).map((h: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                          <Check className="w-3.5 h-3.5 text-green-600 mt-0.5 flex-shrink-0" />
                          {h}
                        </li>
                      ))}
                      {tour.highlights.length > 5 && (
                        <li className="text-xs text-orange-600 font-medium">+{tour.highlights.length - 5} more</li>
                      )}
                    </ul>
                  ) : (
                    <span className="text-gray-400 text-xs">—</span>
                  )}
                </div>
              ))}
            </div>

            {/* ── Included / Excluded ──────────────────────────────────── */}
            <div className="h-2 bg-gray-100" />
            <div className="px-4 py-2 bg-orange-600">
              <p className="text-xs font-bold text-white uppercase tracking-wider">Included & Excluded</p>
            </div>

            <div
              className="grid gap-px"
              style={{ gridTemplateColumns: `200px repeat(${tours.length}, 1fr)` }}
            >
              <div className="bg-gray-50 p-4 flex items-start">
                <span className="text-sm font-semibold text-gray-700">Included</span>
              </div>
              {tours.map(tour => (
                <div key={tour.id} className="bg-gray-50 p-4">
                  {tour.included && tour.included.length > 0 ? (
                    <ul className="space-y-1.5">
                      {tour.included.slice(0, 5).map((item: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                          <Check className="w-3.5 h-3.5 text-green-600 mt-0.5 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-gray-400 text-xs">—</span>
                  )}
                </div>
              ))}
            </div>

            <div
              className="grid gap-px"
              style={{ gridTemplateColumns: `200px repeat(${tours.length}, 1fr)` }}
            >
              <div className="bg-white p-4 flex items-start">
                <span className="text-sm font-semibold text-gray-700">Not included</span>
              </div>
              {tours.map(tour => (
                <div key={tour.id} className="bg-white p-4">
                  {tour.excluded && tour.excluded.length > 0 ? (
                    <ul className="space-y-1.5">
                      {tour.excluded.slice(0, 4).map((item: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                          <XIcon className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-gray-400 text-xs">—</span>
                  )}
                </div>
              ))}
            </div>

            {/* ── Features ─────────────────────────────────────────────── */}
            <div className="h-2 bg-gray-100" />
            <div className="px-4 py-2 bg-orange-600">
              <p className="text-xs font-bold text-white uppercase tracking-wider">Features</p>
            </div>

            {[
              { label: 'Hotel Pickup', check: (t: any) => t.location_details?.pickup_available },
              { label: 'Private Available', check: (t: any) => t.packages?.some((p: any) => p.name?.toLowerCase().includes('private')) },
              { label: 'Family Friendly', check: (t: any) => !['hard', 'challenging'].includes(t.difficulty_level?.toLowerCase()) },
              { label: 'Multi-language', check: (t: any) => t.languages?.length > 1 },
            ].map((feat, i) => (
              <div
                key={feat.label}
                className="grid gap-px"
                style={{ gridTemplateColumns: `200px repeat(${tours.length}, 1fr)` }}
              >
                <div className={`${i % 2 === 0 ? 'bg-gray-50' : 'bg-white'} p-4 flex items-center`}>
                  <span className="text-sm font-semibold text-gray-700">{feat.label}</span>
                </div>
                {tours.map(tour => (
                  <div key={tour.id} className={`${i % 2 === 0 ? 'bg-gray-50' : 'bg-white'} p-4 flex items-center justify-center`}>
                    <CheckIcon ok={!!feat.check(tour)} />
                  </div>
                ))}
              </div>
            ))}

            {/* ── CTA Row ──────────────────────────────────────────────── */}
            <div className="h-2 bg-gray-100" />
            <div
              className="grid gap-px"
              style={{ gridTemplateColumns: `200px repeat(${tours.length}, 1fr)` }}
            >
              <div className="bg-gray-50 p-4 flex items-center">
                <span className="text-sm font-semibold text-gray-700">Book This Tour</span>
              </div>
              {tours.map(tour => (
                <div key={tour.id} className="bg-gray-50 p-4 text-center space-y-2">
                  <div className="text-lg font-bold text-gray-900">
                    from ${getLowestPrice(tour)}<span className="text-sm text-gray-500 font-normal">/person</span>
                  </div>
                  <Link
                    to={`/tour/${tour.slug || tour.id}`}
                    className="flex items-center justify-center gap-1 w-full border border-gray-300 text-gray-700 text-sm py-2 rounded-lg hover:bg-gray-100 transition-colors mb-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    View Tour
                  </Link>
                  <Link
                    to={`/tour/${tour.slug || tour.id}`}
                    className="block w-full bg-orange-600 text-white text-sm font-semibold py-2 rounded-lg hover:bg-orange-700 transition-colors"
                  >
                    Book Now
                  </Link>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* "Also liked" recommendation */}
        <div className="mt-8 text-center">
          <Link
            to="/tour"
            className="inline-flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Browse more tours
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}