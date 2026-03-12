import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { PricingBreakdown } from "../components/PricingBreakdown";
import { Check, ArrowLeft, CreditCard, Lock, Building2, AlertCircle } from "lucide-react";
import { fetchTourBySlug } from "../../lib/supabase-helper";
import { projectId, publicAnonKey } from "../../../utils/supabase/info";
import { supabase } from "../../lib/supabase";
import { PayPalCheckout } from "../components/PayPalCheckout";
import { getEnabledPaymentMethods, getBankTransferDetails } from "../../lib/paymentSettings";

// ─── Abandoned booking helpers ────────────────────────────────────────────────
function getBookingSessionId(): string {
  let id = sessionStorage.getItem('booking_session_id');
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem('booking_session_id', id);
  }
  return id;
}

async function saveAbandonedIntent(payload: Record<string, any>) {
  try {
    await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/comms/track-abandoned`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${publicAnonKey}` },
        body: JSON.stringify(payload),
      }
    );
  } catch (e) { /* fire-and-forget */ }
}

async function clearAbandonedIntent(sessionId: string) {
  try {
    await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/comms/clear-abandoned/${sessionId}`,
      { method: 'DELETE', headers: { Authorization: `Bearer ${publicAnonKey}` } }
    );
  } catch (e) { /* fire-and-forget */ }
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface SelectedAddon {
  id: string;
  addon_id: string;
  name: string;
  description: string;
  price: number;
  price_type: string;
  quantity: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function readAddonsFromStorage(): SelectedAddon[] {
  try {
    const raw = sessionStorage.getItem("booking_selected_addons");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

type PaymentMethodType = "paypal" | "bank_transfer";

export default function BookingPaymentPage() {
  const { tourId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tour, setTour] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  // Payment method state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("paypal");
  const [bankDetails, setBankDetails] = useState<any>(null);
  const [enabledMethods, setEnabledMethods] = useState({ paypal: true, bank_transfer: false });

  // ── Read add-ons from sessionStorage immediately (synchronous, no race) ──────
  const [selectedAddons] = useState<SelectedAddon[]>(() => readAddonsFromStorage());

  // Get booking details from URL params
  const packageName = searchParams.get("package");
  const date = searchParams.get("date");
  const adults = parseInt(searchParams.get("adults") || "2");
  const children = parseInt(searchParams.get("children") || "0");
  const timeSlot = searchParams.get("time");
  const firstName = searchParams.get("firstName");
  const lastName = searchParams.get("lastName");
  const email = searchParams.get("email");
  const phone = searchParams.get("phone");
  const country = searchParams.get("country");
  const specialRequests = searchParams.get("specialRequests");

  useEffect(() => {
    loadTour();
    loadPaymentSettings();
  }, [tourId]);

  const loadTour = async () => {
    if (!tourId) return;
    try {
      setLoading(true);
      const tourData = await fetchTourBySlug(tourId);
      if (tourData) setTour(tourData);
    } catch (error) {
      console.error("Error loading tour:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadPaymentSettings = async () => {
    try {
      const enabled = await getEnabledPaymentMethods();
      const bank = await getBankTransferDetails();
      const methods = {
        paypal: enabled.paypal,
        bank_transfer: enabled.bank_transfer,
      };
      setEnabledMethods(methods);
      setBankDetails(bank);
      // Default to first enabled method
      if (enabled.paypal) {
        setPaymentMethod("paypal");
      } else if (enabled.bank_transfer) {
        setPaymentMethod("bank_transfer");
      }
    } catch (error) {
      console.error("Error loading payment settings:", error);
    }
  };

  // ── Abandoned booking tracking ─────────────────────────────────────────────
  useEffect(() => {
    if (!tour || !email) return;
    const sessionId = getBookingSessionId();
    const packagePrice = calculatePackagePrice();
    const addonsTotal = calculateAddonsTotal();
    saveAbandonedIntent({
      sessionId,
      email,
      name: `${firstName || ''} ${lastName || ''}`.trim(),
      tourTitle: tour.title,
      tourId: tour.id,
      packageName: packageName || 'standard',
      totalPrice: packagePrice + addonsTotal,
    });
  }, [tour, email]);

  // ── Price calculations ─────────���──────────────────────────────────────────
  const calculatePackagePrice = () => {
    if (!tour) return 0;

    if (!tour.packages || tour.packages.length === 0) {
      return (tour.price || 0) * (adults + children);
    }

    const pkg = tour.packages.find(
      (p: any) => p.name.toLowerCase() === packageName?.toLowerCase()
    );

    const activePkg = pkg || tour.packages[0];
    if (!activePkg) return (tour.price || 0) * (adults + children);

    if (activePkg.pricing?.adult) {
      const adultTier = activePkg.pricing.adult.find(
        (t: any) => adults >= t.min && (t.max === null || adults <= t.max)
      );
      const adultPPP =
        adultTier?.price ??
        activePkg.pricing.adult[activePkg.pricing.adult.length - 1]?.price ??
        0;
      const adultTotal = adultPPP * adults;

      let childTotal = 0;
      if (children > 0) {
        if (activePkg.pricing.children?.length > 0) {
          const childTier = activePkg.pricing.children.find(
            (t: any) => children >= t.min && (t.max === null || children <= t.max)
          );
          const childPPP =
            childTier?.price ??
            activePkg.pricing.children[activePkg.pricing.children.length - 1]?.price ??
            0;
          childTotal = childPPP * children;
        } else {
          childTotal = adultPPP * 0.7 * children;
        }
      }

      return adultTotal + childTotal;
    }

    const adultPrice = activePkg.adult_price || activePkg.price || tour.price || 0;
    const childPrice = activePkg.child_price || adultPrice * 0.7;
    return adultPrice * adults + childPrice * children;
  };

  const calculateAddonLinePrice = (addon: SelectedAddon) => {
    // Returns the TOTAL price for this addon line (unit price may be per_person)
    let unitPrice = Number(addon.price) || 0;
    if (addon.price_type === "per_person") {
      unitPrice = unitPrice * (adults + children);
    }
    return unitPrice * addon.quantity;
  };

  const calculateAddonsTotal = () =>
    selectedAddons.reduce((sum, a) => sum + calculateAddonLinePrice(a), 0);

  // ─── Payment ─────────────────────────────────────────────────────────────
  const processBooking = async (transactionId: string, method: PaymentMethodType) => {
    setProcessing(true);
    try {
      const packagePrice = calculatePackagePrice();
      const addonsTotal = calculateAddonsTotal();
      const totalPrice = packagePrice + addonsTotal;

      const addonsForServer = selectedAddons.map((addon) => ({
        addon_id: addon.addon_id || addon.id,
        name: addon.name || "Add-on",
        description: addon.description || "",
        quantity: addon.quantity,
        price_at_booking: Number(addon.price) || 0,
      }));

      console.log("💳 Creating booking:", {
        packageName, adults, children,
        packagePrice: packagePrice.toFixed(2),
        addonsTotal: addonsTotal.toFixed(2),
        totalPrice: totalPrice.toFixed(2),
        addons: addonsForServer,
        method,
        transactionId: transactionId || "(bank transfer - pending)",
      });

      let userId: string | null = null;
      try {
        const { data: { session } } = await supabase.auth.getSession();
        userId = session?.user?.id ?? null;
      } catch {}

      const bookingData = {
        tour_id: tour.id,
        tour_title: tour.title,
        customer_name: `${firstName} ${lastName}`,
        customer_email: email,
        customer_phone: phone || "",
        customer_country: country || null,
        booking_date: date,
        number_of_adults: adults,
        number_of_children: children,
        total_price: totalPrice,
        status: method === "paypal" ? "confirmed" : "pending",
        payment_status: method === "paypal" ? "paid" : "pending",
        payment_method: method,
        paypal_transaction_id: transactionId || null,
        package_name: packageName,
        time_slot: timeSlot || null,
        addons_total: addonsTotal,
        special_requests: specialRequests || null,
        user_id: userId,
        addons: addonsForServer,
      };

      console.log("📤 Sending booking data to server:", bookingData);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5/bookings`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify(bookingData),
        }
      );

      const result = await response.json();
      console.log("📥 Server response:", result);

      if (!response.ok) {
        throw new Error(result.error || result.message || "Failed to create booking");
      }

      sessionStorage.removeItem("booking_selected_addons");
      // Clear abandoned booking intent on successful completion
      clearAbandonedIntent(getBookingSessionId());
      sessionStorage.removeItem('booking_session_id');
      console.log("✅ Booking created successfully! Addons saved:", addonsForServer.length);
      navigate(`/booking-success/${result.booking.id}`);
    } catch (error: any) {
      console.error("❌ Error processing booking:", error);
      alert(`Failed to process booking: ${error.message || "Please try again."}`);
    } finally {
      setProcessing(false);
    }
  };

  // Wrappers for each method
  const handlePayPalSuccess = async (transactionId: string) => {
    await processBooking(transactionId, "paypal");
  };

  const handleBankTransfer = async () => {
    await processBooking("", "bank_transfer");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <p className="text-gray-600">Tour not found</p>
        </div>
        <Footer />
      </div>
    );
  }

  const packagePrice = calculatePackagePrice();
  const addonsTotal = calculateAddonsTotal();
  const totalPrice = packagePrice + addonsTotal;

  // Build addon lines for PricingBreakdown
  const addonLines = selectedAddons.map((addon) => ({
    id: addon.id,
    name: addon.name,
    quantity: addon.quantity,
    lineTotal: calculateAddonLinePrice(addon),
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Progress Steps */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            {[
              { label: "Tour Selected", done: true },
              { label: "Add-ons", done: true },
              { label: "Customer Info", done: true },
              { label: "Payment", done: false, active: true },
            ].map((step, i, arr) => (
              <div key={step.label} className="flex items-center gap-1">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                      step.done || step.active
                        ? "bg-orange-600 text-white"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {step.done ? <Check className="w-5 h-5" /> : i + 1}
                  </div>
                  <span
                    className={`text-sm font-medium hidden sm:inline ${
                      step.active ? "text-orange-600" : step.done ? "text-gray-900" : "text-gray-500"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {i < arr.length - 1 && (
                  <div
                    className={`h-0.5 w-8 sm:w-16 mx-2 ${step.done ? "bg-orange-600" : "bg-gray-200"}`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Booking Summary */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Booking Summary</h2>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tour:</span>
              <span className="font-medium text-gray-900">{tour.title}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Package:</span>
              <span className="font-medium text-gray-900 capitalize">{packageName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Date:</span>
              <span className="font-medium text-gray-900">{date}</span>
            </div>
            {timeSlot && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Time:</span>
                <span className="font-medium text-gray-900">{timeSlot}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Participants:</span>
              <span className="font-medium text-gray-900">
                {adults} {adults === 1 ? "Adult" : "Adults"}
                {children > 0 && `, ${children} ${children === 1 ? "Child" : "Children"}`}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Customer:</span>
              <span className="font-medium text-gray-900">
                {firstName} {lastName}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Email:</span>
              <span className="font-medium text-gray-900">{email}</span>
            </div>

            {/* Price breakdown */}
            <div className="border-t border-gray-200 pt-4 mt-2">
              <PricingBreakdown
                packageName={packageName || "Standard"}
                packagePrice={packagePrice}
                addonLines={addonLines}
                addonsTotal={addonsTotal}
                totalPrice={totalPrice}
                compact
              />
            </div>
          </div>
        </div>

        {/* Payment Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <CreditCard className="w-6 h-6 text-orange-600" />
            <h2 className="text-xl font-bold text-gray-900">Payment</h2>
          </div>

          {/* Secure badge */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-orange-900 mb-1">Secure Payment</div>
                <p className="text-sm text-orange-800">
                  Your payment information is encrypted and secure. Choose your preferred payment method below.
                </p>
              </div>
            </div>
          </div>

          {/* Payment method selector */}
          {(enabledMethods.paypal || enabledMethods.bank_transfer) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {enabledMethods.paypal && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod("paypal")}
                  disabled={processing}
                  className={`flex items-center gap-3 p-4 border-2 rounded-xl transition-all text-left ${
                    paymentMethod === "paypal"
                      ? "border-orange-600 bg-orange-50"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  } disabled:opacity-50`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    paymentMethod === "paypal" ? "bg-orange-600" : "bg-blue-100"
                  }`}>
                    <CreditCard className={`w-5 h-5 ${paymentMethod === "paypal" ? "text-white" : "text-blue-600"}`} />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 text-sm">PayPal</div>
                    <div className="text-xs text-gray-500">Pay via PayPal or card</div>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    paymentMethod === "paypal" ? "border-orange-600 bg-orange-600" : "border-gray-300"
                  }`}>
                    {paymentMethod === "paypal" && <Check className="w-3 h-3 text-white" />}
                  </div>
                </button>
              )}

              {enabledMethods.bank_transfer && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod("bank_transfer")}
                  disabled={processing}
                  className={`flex items-center gap-3 p-4 border-2 rounded-xl transition-all text-left ${
                    paymentMethod === "bank_transfer"
                      ? "border-orange-600 bg-orange-50"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  } disabled:opacity-50`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    paymentMethod === "bank_transfer" ? "bg-orange-600" : "bg-green-100"
                  }`}>
                    <Building2 className={`w-5 h-5 ${paymentMethod === "bank_transfer" ? "text-white" : "text-green-600"}`} />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 text-sm">Bank Transfer</div>
                    <div className="text-xs text-gray-500">Manual transfer · pending verification</div>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    paymentMethod === "bank_transfer" ? "border-orange-600 bg-orange-600" : "border-gray-300"
                  }`}>
                    {paymentMethod === "bank_transfer" && <Check className="w-3 h-3 text-white" />}
                  </div>
                </button>
              )}
            </div>
          )}

          {/* Processing spinner (shared) */}
          {processing ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-600 mx-auto mb-3"></div>
              <p className="text-gray-600 font-medium">Processing your booking…</p>
              <p className="text-sm text-gray-500 mt-1">Please do not close this page.</p>
            </div>
          ) : (
            <>
              {/* PayPal */}
              {paymentMethod === "paypal" && (
                <PayPalCheckout
                  amount={totalPrice}
                  description={`${tour.title} — ${packageName} (${adults} adult${adults !== 1 ? "s" : ""}${children > 0 ? `, ${children} child${children !== 1 ? "ren" : ""}` : ""})`}
                  onSuccess={handlePayPalSuccess}
                  onError={(err) => {
                    console.error("PayPal error:", err);
                    alert(`Payment failed: ${err?.message || "Please try again or contact support."}`);
                  }}
                  disabled={processing}
                />
              )}

              {/* Bank Transfer */}
              {paymentMethod === "bank_transfer" && (
                <div className="space-y-4">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-yellow-800">
                        <p className="font-semibold mb-3">Bank Transfer Instructions</p>
                        {bankDetails ? (
                          <div className="space-y-1.5">
                            {bankDetails.bank_name && (
                              <div className="flex gap-2">
                                <span className="font-medium w-32 flex-shrink-0">Bank:</span>
                                <span>{bankDetails.bank_name}</span>
                              </div>
                            )}
                            {bankDetails.account_name && (
                              <div className="flex gap-2">
                                <span className="font-medium w-32 flex-shrink-0">Account Name:</span>
                                <span>{bankDetails.account_name}</span>
                              </div>
                            )}
                            {bankDetails.account_number && (
                              <div className="flex gap-2">
                                <span className="font-medium w-32 flex-shrink-0">Account No.:</span>
                                <span className="font-mono">{bankDetails.account_number}</span>
                              </div>
                            )}
                            {bankDetails.swift_code && (
                              <div className="flex gap-2">
                                <span className="font-medium w-32 flex-shrink-0">SWIFT / BIC:</span>
                                <span className="font-mono">{bankDetails.swift_code}</span>
                              </div>
                            )}
                            {bankDetails.branch && (
                              <div className="flex gap-2">
                                <span className="font-medium w-32 flex-shrink-0">Branch:</span>
                                <span>{bankDetails.branch}</span>
                              </div>
                            )}
                            {bankDetails.country && (
                              <div className="flex gap-2">
                                <span className="font-medium w-32 flex-shrink-0">Country:</span>
                                <span>{bankDetails.country}</span>
                              </div>
                            )}
                            {bankDetails.instructions && (
                              <p className="mt-3 pt-3 border-t border-yellow-300 text-yellow-900">
                                {bankDetails.instructions}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-yellow-700">Bank details will be provided in your confirmation email.</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                    <strong>Important:</strong> Your booking will be held as <span className="font-semibold">Pending</span> until we confirm receipt of your transfer. Please use your name and booking reference as the payment reference.
                  </div>

                  <button
                    onClick={handleBankTransfer}
                    disabled={processing}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Building2 className="w-5 h-5" />
                    Confirm Booking — ${totalPrice.toFixed(2)}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-4">
          <Link
            to={`/booking/${tourId}/customer?${searchParams.toString()}`}
            className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </Link>
          <div className="flex-1 text-right text-sm text-gray-500">
            <Lock className="w-4 h-4 inline mr-1 text-gray-400" />
            {paymentMethod === "paypal" ? "Payments secured by PayPal" : "256-bit SSL encrypted"}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}