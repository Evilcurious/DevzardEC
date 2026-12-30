"use client";

import { discountPercent } from "@/lib/currency";
import { useStore } from "@/context/store";

export function Price({
  pricePkr,
  compareAtPkr,
  large = false,
}: {
  pricePkr: number;
  compareAtPkr: number | null;
  large?: boolean;
}) {
  const { formatPrice } = useStore();
  const off = discountPercent(pricePkr, compareAtPkr);

  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 ${large ? "text-2xl" : ""}`}>
      {compareAtPkr && off ? (
        <del className={`text-stone ${large ? "text-lg" : "text-sm"}`}>{formatPrice(compareAtPkr)}</del>
      ) : null}
      <span className="font-bold">{formatPrice(pricePkr)}</span>
      {off ? <span className="text-sm font-bold text-bronze">-{off}%</span> : null}
    </span>
  );
}
