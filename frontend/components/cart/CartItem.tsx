"use client";

import { Button } from "@fluentui/react-components";
import { formatUsd } from "@/lib/pricing";

export type PricedCartLine = {
  key: string;
  productName: string;
  colorName: string;
  sizeName: string;
  designName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

type CartItemProps = {
  line: PricedCartLine;
  min: number;
  max: number;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
};

export function CartItem({ line, min, max, onQuantityChange, onRemove }: CartItemProps) {
  const configuration = `${line.colorName}, ${line.sizeName}, ${line.designName}`;

  function update(next: number) {
    if (!Number.isInteger(next)) {
      return;
    }

    onQuantityChange(Math.min(max, Math.max(min, next)));
  }

  return (
    <li className="cart-line">
      <div>
        <p className="cart-line-name">{line.productName}</p>
        <p>{configuration}</p>
        <p>
          {formatUsd(line.unitPrice)} each, line total {formatUsd(line.lineTotal)}
        </p>
      </div>
      <div className="quantity-control">
        <button
          type="button"
          aria-label={`Decrease quantity for ${configuration}`}
          disabled={line.quantity <= min}
          onClick={() => update(line.quantity - 1)}
        >
          Decrease
        </button>
        <input
          aria-label={`Quantity for ${configuration}`}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={line.quantity}
          onChange={(event) => update(Number(event.target.value))}
        />
        <button
          type="button"
          aria-label={`Increase quantity for ${configuration}`}
          disabled={line.quantity >= max}
          onClick={() => update(line.quantity + 1)}
        >
          Increase
        </button>
      </div>
      <Button type="button" id={`remove-${line.key}`} className="remove-line" onClick={onRemove}>
        Remove {configuration}
      </Button>
    </li>
  );
}
