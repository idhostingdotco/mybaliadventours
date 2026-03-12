import { useState, useEffect } from "react";
import { X, Calendar } from "lucide-react";
import { PackageCardSidebar } from "./PackageCardSidebar";
import { DatabasePackageCard } from "./DatabasePackageCard";
import { ModernCalendar } from "./ModernCalendar";

interface MobilePackageDrawerProps {
  tour: any;
  isOpen: boolean;
  onClose: () => void;
}

// Compute the next N days from today (same logic as desktop sidebar)
function getDynamicDates() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const day2 = new Date(today);
  day2.setDate(today.getDate() + 2);
  const day3 = new Date(today);
  day3.setDate(today.getDate() + 3);
  return { tomorrow, day2, day3 };
}

function formatDateTab(date: Date): string {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return `${days[date.getDay()]} ${date.getDate()}`;
}

export function MobilePackageDrawer({ tour, isOpen, onClose }: MobilePackageDrawerProps) {
  const [selectedDateTab, setSelectedDateTab] = useState("tomorrow");
  const [showCalendar, setShowCalendar] = useState(false);
  const [customDate, setCustomDate] = useState<Date | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(
    tour?.packages?.[0]?.name ?? null
  );

  // Recompute on every render so labels stay fresh (no stale closure)
  const { tomorrow, day2, day3 } = getDynamicDates();

  // Prevent body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Reset to first package when tour changes
  useEffect(() => {
    if (tour?.packages?.length > 0) {
      setSelectedPackage(tour.packages[0].name);
    }
  }, [tour]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-50 transform transition-transform duration-300 max-h-[90vh] overflow-y-auto lg:hidden ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {/* Drawer Handle */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
          <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-4" />
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Select Package</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Date Picker Section */}
        <div className="px-4 pt-4 pb-2">
          <label className="block text-sm font-semibold text-gray-900 mb-3">Select Date</label>
          <div className="grid grid-cols-4 gap-2">
            {/* Tomorrow */}
            <button
              onClick={() => {
                setSelectedDateTab("tomorrow");
                setShowCalendar(false);
              }}
              className={`px-3 py-2 rounded-lg border text-xs font-medium transition ${
                selectedDateTab === "tomorrow"
                  ? "bg-gray-900 text-white border-gray-900"
                  : "bg-white text-gray-700 border-gray-300 hover:border-gray-900"
              }`}
            >
              {formatDateTab(tomorrow)}
            </button>

            {/* Day +2 */}
            <button
              onClick={() => {
                setSelectedDateTab("day2");
                setShowCalendar(false);
              }}
              className={`px-3 py-2 rounded-lg border text-xs font-medium transition ${
                selectedDateTab === "day2"
                  ? "bg-gray-900 text-white border-gray-900"
                  : "bg-white text-gray-700 border-gray-300 hover:border-gray-900"
              }`}
            >
              {formatDateTab(day2)}
            </button>

            {/* Day +3 */}
            <button
              onClick={() => {
                setSelectedDateTab("day3");
                setShowCalendar(false);
              }}
              className={`px-3 py-2 rounded-lg border text-xs font-medium transition ${
                selectedDateTab === "day3"
                  ? "bg-gray-900 text-white border-gray-900"
                  : "bg-white text-gray-700 border-gray-300 hover:border-gray-900"
              }`}
            >
              {formatDateTab(day3)}
            </button>

            {/* More (full calendar) */}
            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className={`px-3 py-2 rounded-lg border text-xs font-medium transition flex items-center justify-center gap-1 ${
                showCalendar || selectedDateTab === "custom"
                  ? "bg-gray-900 text-white border-gray-900"
                  : "bg-white text-gray-700 border-gray-300 hover:border-gray-900"
              }`}
            >
              <Calendar className="w-3 h-3" />
              {selectedDateTab === "custom" && customDate
                ? formatDateTab(customDate)
                : "More"}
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

          {/* Selected custom date display */}
          {selectedDateTab === "custom" && customDate && (
            <div className="mt-2 text-xs text-gray-600">
              Selected:{" "}
              <span className="font-semibold text-gray-900">
                {customDate.toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          )}
        </div>

        {/* Package Cards */}
        <div className="px-4 py-5 space-y-4">
          {tour.packages && tour.packages.length > 0 ? (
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
            <>
              <PackageCardSidebar tour={tour} packageType="economy" selectedDateTab={selectedDateTab} />
              <PackageCardSidebar tour={tour} packageType="standard" selectedDateTab={selectedDateTab} />
              <PackageCardSidebar tour={tour} packageType="premium" selectedDateTab={selectedDateTab} />
              <PackageCardSidebar tour={tour} packageType="vip" selectedDateTab={selectedDateTab} />
            </>
          )}
        </div>
      </div>
    </>
  );
}
