"use client";

import { formatUsd } from "@/lib/pricing";

type OrderSummaryProps = {
  subtotal: number;
  shipping: number;
  total: number;
};

export function OrderSummary({ subtotal, shipping, total }: OrderSummaryProps) {
  return (
    <section className="order-summary" aria-label="Order summary">
      <p>Subtotal {formatUsd(subtotal)}</p>
      <p>Shipping {formatUsd(shipping)}</p>
      <p>Total {formatUsd(total)}</p>
    </section>
  );
}
