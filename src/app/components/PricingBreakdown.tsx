import { Settings2 } from "lucide-react";

export interface AddonLine {
  id?: string;
  name: string;
  quantity: number;
  lineTotal: number;
}

interface PricingBreakdownProps {
  packageName: string;
  packagePrice: number;
  addonLines?: AddonLine[];
  /** Fallback: total add-ons amount from booking record (used when addonLines is empty but addons_total > 0) */
  addonsTotal?: number;
  totalPrice: number;
  /** Show as compact rows without a card wrapper — default true */
  compact?: boolean;
  /** Optional payment info rows rendered below the total */
  paymentMethod?: string;
  paymentStatus?: string;
}

export function PricingBreakdown({
  packageName,
  packagePrice,
  addonLines = [],
  addonsTotal = 0,
  totalPrice,
  compact = true,
  paymentMethod,
  paymentStatus,
}: PricingBreakdownProps) {
  // Use the max of computed vs supplied total (handles the fallback case)
  const computedAddonsTotal = addonLines.reduce((s, a) => s + a.lineTotal, 0);
  const displayAddonsTotal = computedAddonsTotal > 0 ? computedAddonsTotal : addonsTotal;

  // Show the add-ons block when we have either line items OR a non-zero fallback total
  const hasAddons = addonLines.length > 0 || displayAddonsTotal > 0;

  return (
    <div className={compact ? "space-y-1.5" : "bg-gray-50 rounded-xl p-4 space-y-1.5"}>
      {/* Package row */}
      <div className="flex justify-between text-sm">
        <span className="text-gray-600">
          Package Price ({packageName || "Standard"}):
        </span>
        <span className="font-medium text-gray-900">
          ${packagePrice.toFixed(2)}
        </span>
      </div>

      {/* Add-ons block */}
      {hasAddons && (
        <>
          {/* ADD-ONS header */}
          <div className="flex items-center gap-1 pt-1">
            <Settings2 className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Add-ons
            </span>
          </div>

          {addonLines.length > 0 ? (
            <>
              {/* Individual addon lines */}
              {addonLines.map((addon, i) => (
                <div
                  key={addon.id ?? i}
                  className="flex justify-between text-sm pl-4"
                >
                  <span className="text-gray-700">
                    {addon.name}{" "}
                    <span className="text-gray-400">×{addon.quantity}</span>
                  </span>
                  <span className="font-medium text-gray-900">
                    ${addon.lineTotal.toFixed(2)}
                  </span>
                </div>
              ))}

              {/* Add-ons subtotal (only when multiple lines, for clarity) */}
              {addonLines.length > 0 && (
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Add-ons Subtotal:</span>
                  <span className="font-medium text-gray-900">
                    ${displayAddonsTotal.toFixed(2)}
                  </span>
                </div>
              )}
            </>
          ) : (
            /* Fallback: we know add-ons exist (addons_total > 0) but no DB records */
            <div className="flex justify-between text-sm pl-4">
              <span className="text-gray-500 italic">Add-ons included</span>
              <span className="font-medium text-gray-900">
                ${displayAddonsTotal.toFixed(2)}
              </span>
            </div>
          )}
        </>
      )}

      {/* Divider + Total */}
      <div className="flex justify-between items-baseline pt-2 border-t border-gray-200">
        <span className="text-base font-bold text-gray-900">Total:</span>
        <span className="text-xl font-bold text-orange-600">
          ${totalPrice.toFixed(2)}
        </span>
      </div>

      {/* Optional payment info rows */}
      {(paymentMethod || paymentStatus) && (
        <div className="pt-2 border-t border-gray-100 space-y-1.5 mt-1">
          {paymentMethod && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Payment Method</span>
              <span className="font-medium text-gray-900 capitalize">
                {paymentMethod.replace(/_/g, " ")}
              </span>
            </div>
          )}
          {paymentStatus && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Payment Status</span>
              <span
                className={`font-semibold capitalize ${
                  paymentStatus === "paid"
                    ? "text-green-600"
                    : paymentStatus === "pending"
                    ? "text-yellow-600"
                    : "text-gray-600"
                }`}
              >
                {paymentStatus}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
