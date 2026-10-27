"use client";

import { formatUsd } from "@/lib/pricing";

type OrderSummaryProps = {
  subtotal: number;
  shipping: number;
  total: number;
  submitting: boolean;
  onSubmit: () => void;
};

export function OrderSummary({
  subtotal,
  shipping,
  total,
  submitting,
  onSubmit,
}: OrderSummaryProps) {
  return (
    <section className="order-summary" aria-label="Order summary">
      <p>Subtotal {formatUsd(subtotal)}</p>
      <p>Shipping {formatUsd(shipping)}</p>
      <p>Total {formatUsd(total)}</p>
      <button type="button" className="place-order" onClick={onSubmit} disabled={submitting}>
        {submitting ? "Placing order…" : "Place order"}
      </button>
    </section>
  );
}
