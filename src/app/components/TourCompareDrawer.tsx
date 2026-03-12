import { Link } from 'react-router';
import { X, GitCompare, ArrowRight } from 'lucide-react';
import { useCompare } from '../../contexts/CompareContext';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function TourCompareDrawer() {
  const { compareList, removeFromCompare, clearCompare } = useCompare();

  if (compareList.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-2xl animate-in slide-in-from-bottom duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center gap-4">
          {/* Icon + label */}
          <div className="hidden sm:flex items-center gap-2 flex-shrink-0 text-gray-600">
            <GitCompare className="w-5 h-5 text-orange-600" />
            <span className="text-sm font-semibold text-gray-900">
              Compare ({compareList.length}/3)
            </span>
          </div>

          {/* Tour thumbnails */}
          <div className="flex-1 flex items-center gap-3 overflow-x-auto">
            {compareList.map(tour => (
              <div key={tour.id} className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2 flex-shrink-0 min-w-0 max-w-[220px]">
                <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                  <ImageWithFallback
                    src={tour.image}
                    alt={tour.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900 truncate">{tour.title}</p>
                  <p className="text-xs text-orange-600 font-medium">
                    from ${tour.price}
                  </p>
                </div>
                <button
                  onClick={() => removeFromCompare(tour.id)}
                  className="p-1 text-gray-400 hover:text-gray-600 flex-shrink-0 rounded-full hover:bg-gray-200 transition-colors"
                  aria-label={`Remove ${tour.title} from comparison`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {/* Empty slots */}
            {Array.from({ length: 3 - compareList.length }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="flex items-center justify-center w-[130px] h-[56px] border-2 border-dashed border-gray-300 rounded-xl flex-shrink-0"
              >
                <p className="text-xs text-gray-400">Add a tour</p>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={clearCompare}
              className="text-xs text-gray-500 hover:text-gray-700 underline transition-colors hidden sm:block"
            >
              Clear all
            </button>
            <Link
              to="/compare"
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                compareList.length >= 2
                  ? 'bg-orange-600 text-white hover:bg-orange-700'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed pointer-events-none'
              }`}
            >
              Compare
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
