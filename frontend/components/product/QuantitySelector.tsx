"use client";

type QuantitySelectorProps = {
  quantity: number;
  min: number;
  max: number;
  onChange: (quantity: number) => void;
};

export function QuantitySelector({ quantity, min, max, onChange }: QuantitySelectorProps) {
  function update(next: number) {
    if (!Number.isInteger(next)) {
      return;
    }

    onChange(Math.min(max, Math.max(min, next)));
  }

  return (
    <fieldset className="option-group">
      <legend>Quantity</legend>
      <div className="quantity-control">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={quantity <= min}
          onClick={() => update(quantity - 1)}
        >
          Decrease
        </button>
        <input
          id="quantity"
          aria-label="Quantity"
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={quantity}
          onChange={(event) => update(Number(event.target.value))}
        />
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={quantity >= max}
          onClick={() => update(quantity + 1)}
        >
          Increase
        </button>
      </div>
    </fieldset>
  );
}
