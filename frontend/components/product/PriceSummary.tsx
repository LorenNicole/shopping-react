"use client";

import { formatUsd } from "@/lib/pricing";

type PriceSummaryProps = {
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export function PriceSummary({ unitPrice, quantity, lineTotal }: PriceSummaryProps) {
  return (
    <div className="price-summary" aria-live="polite" aria-atomic="true">
      <p>Unit price {formatUsd(unitPrice)}</p>
      <p>Quantity {quantity}</p>
      <p>Line total {formatUsd(lineTotal)}</p>
    </div>
  );
}
