"use client";

import { useStore } from "@/context/store";
import { SITE } from "@/lib/site";

/** Progress towards free delivery, shown in the cart drawer and cart page. */
export function FreeDeliveryHint() {
  const { cartSubtotalPkr, formatPrice } = useStore();
  const threshold = SITE.freeDeliveryAbovePkr;
  const unlocked = cartSubtotalPkr > threshold;
  const pct = Math.min(100, Math.round((cartSubtotalPkr / (threshold + 1)) * 100));

  return (
    <div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-edge"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label="Progress towards free home delivery"
      >
        <div className="h-full rounded-full bg-gold transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-xs text-stone" aria-live="polite">
        {unlocked
          ? "You've unlocked free home delivery."
          : `Add ${formatPrice(threshold + 1 - cartSubtotalPkr)} more for free home delivery.`}
      </p>
    </div>
  );
}
