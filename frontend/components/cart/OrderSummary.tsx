"use client";

import { Body1, Button, Spinner } from "@fluentui/react-components";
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
      <div aria-live="polite" aria-atomic="true">
        <Body1 as="p">Subtotal {formatUsd(subtotal)}</Body1>
        <Body1 as="p">Shipping {formatUsd(shipping)}</Body1>
        <Body1 as="p">Total {formatUsd(total)}</Body1>
      </div>
      <Button
        type="button"
        appearance="primary"
        className="place-order"
        disabled={submitting}
        icon={submitting ? <Spinner size="tiny" /> : undefined}
        onClick={onSubmit}
      >
        {submitting ? "Placing order…" : "Place order"}
      </Button>
    </section>
  );
}
